"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { GeoJSONSource, Map as MLMap } from "maplibre-gl";
import { ArrowUpRight, Box, LocateFixed, Map as MapIcon, Minus, Plus, RotateCcw, RotateCw, Search } from "lucide-react";
import type { LocalMapa } from "@/lib/mapa";
import { cn } from "@/lib/utils";
import { estiloPlano } from "./estilo";

const CENTRO: [number, number] = [-60.1075, -34.0675];
const VISTA_3D = { zoom: 15.7, pitch: 58, bearing: -28 };
const KIND_LABEL: Record<LocalMapa["kind"], string> = { real: "Tienda en ArreShop", demo: "Tienda de muestra" };
const etiqueta = (l: LocalMapa) => (/^https?:/.test(l.href) ? "Sitio propio" : KIND_LABEL[l.kind]);

/** Alto del prisma de cada local (m). Exagerado a propósito: es un rótulo, no una maqueta. */
const ALTO = { real: 95, demo: 70 } as const;
const LADO = 34; // m
const SUBIDA_MS = 1100;
const ESCALON_MS = 140;
const VUELTA_MS = 14000; // una vuelta completa del prisma

const expoOut = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Prisma cuadrado girado `ang` radianes alrededor del local. */
function prisma(l: LocalMapa, alto: number, ang: number): GeoJSON.Feature {
  const kLat = 1 / 111320;
  const kLng = 1 / (111320 * Math.cos((l.lat * Math.PI) / 180));
  const r = LADO / Math.SQRT2;
  const ring = [0, 1, 2, 3, 0].map((i) => {
    const a = ang + Math.PI / 4 + (i * Math.PI) / 2;
    return [l.lng + r * Math.cos(a) * kLng, l.lat + r * Math.sin(a) * kLat];
  });
  return { type: "Feature", properties: { id: l.id, href: l.href, color: l.color, alto }, geometry: { type: "Polygon", coordinates: [ring] } };
}

export function Mapa3D({ locales, modo = "completo" }: { locales: LocalMapa[]; modo?: "completo" | "vitrina" }) {
  const router = useRouter();
  const navegar = (href: string) => (/^https?:/.test(href) ? window.location.assign(href) : router.push(href));
  const ir = useRef(navegar);
  ir.current = navegar;
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const hover = useRef<string | null>(null);
  const marcadores = useRef(new Map<string, HTMLAnchorElement>());
  const [listo, setListo] = useState(false);
  const [error, setError] = useState(false);
  const [es3D, setEs3D] = useState(true);
  const [rubro, setRubro] = useState("Todos");
  const [q, setQ] = useState("");
  const vitrina = modo === "vitrina";

  const rubros = useMemo(() => ["Todos", ...Array.from(new Set(locales.map((l) => l.rubro)))], [locales]);
  const visibles = useMemo(
    () => locales.filter((l) => (rubro === "Todos" || l.rubro === rubro) && (!q || `${l.name} ${l.rubro}`.toLowerCase().includes(q.toLowerCase()))),
    [locales, rubro, q],
  );
  const visiblesRef = useRef(new Set(locales.map((l) => l.id)));

  useEffect(() => {
    let cancel = false;
    let raf = 0;
    let orbita = true;
    (async () => {
      try {
        const ml = await import("maplibre-gl");
        if (cancel || !box.current) return;
        ml.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        const m = new ml.Map({
          container: box.current,
          style: estiloPlano,
          center: CENTRO,
          ...VISTA_3D,
          zoom: vitrina ? 15.3 : VISTA_3D.zoom,
          maxPitch: 70,
          minZoom: 12,
          maxBounds: [[-60.25, -34.16], [-59.97, -33.97]],
          attributionControl: { compact: true },
          scrollZoom: !vitrina,
          canvasContextAttributes: { antialias: true },
        });
        map.current = m;
        m.on("error", (e) => console.error("[mapa]", e.error ?? e));
        m.on("load", () => {
          if (cancel) return;
          const quieto = reduceMotion();
          const dibujar = (ahora: number, t0: number) => {
            const ang = quieto ? 0 : ((ahora - t0) / VUELTA_MS) * Math.PI * 2;
            const features = locales
              .filter((l) => visiblesRef.current.has(l.id))
              .map((l, i) => {
                const p = quieto ? 1 : expoOut(Math.max(0, ahora - t0 - i * ESCALON_MS) / SUBIDA_MS);
                const extra = hover.current === l.id ? 1.25 : 1;
                return prisma(l, ALTO[l.kind] * p * extra, ang);
              });
            (m.getSource("locales") as GeoJSONSource | undefined)?.setData({ type: "FeatureCollection", features });
            // Pulso en el piso: una onda que sale de cada local cada 2,4 s.
            const fase = quieto ? 0.35 : ((ahora - t0) % 2400) / 2400;
            m.setPaintProperty("pulso", "circle-radius", 10 + fase * 46);
            m.setPaintProperty("pulso", "circle-opacity", quieto ? 0.25 : 0.45 * (1 - fase));
          };

          m.addSource("locales", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          m.addSource("puntos", {
            type: "geojson",
            data: { type: "FeatureCollection", features: locales.map((l) => ({ type: "Feature", properties: { id: l.id, color: l.color }, geometry: { type: "Point", coordinates: [l.lng, l.lat] } })) },
          });
          m.addLayer({
            id: "pulso",
            type: "circle",
            source: "puntos",
            paint: { "circle-color": ["get", "color"], "circle-radius": 10, "circle-opacity": 0.3, "circle-pitch-alignment": "map", "circle-blur": 0.15 },
          });
          m.addLayer({
            id: "locales-3d",
            type: "fill-extrusion",
            source: "locales",
            paint: { "fill-extrusion-color": ["get", "color"], "fill-extrusion-height": ["get", "alto"], "fill-extrusion-opacity": 0.97, "fill-extrusion-vertical-gradient": true },
          });

          // Encuadre inicial: todos los locales a la vista, dejando lugar al panel.
          if (locales.length > 1) {
            const lngs = locales.map((l) => l.lng);
            const lats = locales.map((l) => l.lat);
            const chico = window.innerWidth < 640;
            const padding = vitrina
              ? 60
              : chico
                ? { top: 60, right: 60, bottom: Math.round(window.innerHeight * 0.45), left: 30 }
                : { top: 90, right: 110, bottom: 90, left: 390 };
            m.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]], { padding, pitch: VISTA_3D.pitch, bearing: VISTA_3D.bearing, maxZoom: 16.2, duration: 0 });
          }

          const t0 = performance.now();
          const tick = (ahora: number) => {
            dibujar(ahora, t0);
            if (orbita && vitrina) m.setBearing(m.getBearing() + 0.05);
            raf = requestAnimationFrame(tick);
          };
          if (quieto) dibujar(t0, t0);
          else raf = requestAnimationFrame(tick);

          const parar = () => (orbita = false);
          m.on("mousedown", parar);
          m.on("touchstart", parar);

          // Tocar el prisma lleva a la tienda.
          m.on("click", "locales-3d", (e) => {
            const href = e.features?.[0]?.properties?.href;
            if (typeof href === "string") ir.current(href);
          });
          m.on("mousemove", "locales-3d", (e) => {
            m.getCanvas().style.cursor = "pointer";
            const id = e.features?.[0]?.properties?.id;
            hover.current = typeof id === "string" ? id : null;
            if (quieto) dibujar(performance.now(), t0);
          });
          m.on("mouseleave", "locales-3d", () => {
            m.getCanvas().style.cursor = "";
            hover.current = null;
            if (quieto) dibujar(performance.now(), t0);
          });

          // Rótulo con el nombre, al costado del prisma; también es un link a la tienda.
          for (const l of locales) {
            const el = document.createElement("a");
            el.href = l.href;
            el.className = "mapa-marcador";
            el.dataset.kind = l.kind;
            el.textContent = l.name;
            el.setAttribute("aria-label", `${l.name}, ${etiqueta(l)}: entrar a la tienda`);
            el.addEventListener("click", (e) => {
              e.preventDefault();
              ir.current(l.href);
            });
            el.addEventListener("mouseenter", () => (hover.current = l.id));
            el.addEventListener("mouseleave", () => (hover.current = null));
            new ml.Marker({ element: el, anchor: "left", offset: [18, 0] }).setLngLat([l.lng, l.lat]).addTo(m);
            marcadores.current.set(l.id, el);
          }
          setListo(true);
        });
      } catch {
        if (!cancel) setError(true);
      }
    })();
    const mk = marcadores.current;
    return () => {
      cancel = true;
      cancelAnimationFrame(raf);
      mk.clear();
      map.current?.remove();
      map.current = null;
    };
    // El mapa se crea una vez; los locales no cambian sin recargar la página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filtro: oculta prismas y rótulos fuera del rubro o la búsqueda.
  useEffect(() => {
    visiblesRef.current = new Set(visibles.map((l) => l.id));
    for (const [id, el] of marcadores.current) el.hidden = !visiblesRef.current.has(id);
    const m = map.current;
    if (m && listo) m.setFilter("pulso", ["in", ["get", "id"], ["literal", [...visiblesRef.current]]]);
  }, [visibles, listo]);

  const camara = (cambio: Partial<{ zoom: number; pitch: number; bearing: number; center: [number, number] }>) => {
    const m = map.current;
    if (!m) return;
    if (reduceMotion()) m.jumpTo(cambio);
    else m.easeTo({ ...cambio, duration: 700 });
  };
  const toggle3D = () => {
    const nuevo = !es3D;
    setEs3D(nuevo);
    camara({ pitch: nuevo ? VISTA_3D.pitch : 0, bearing: nuevo ? VISTA_3D.bearing : 0 });
  };
  const verEnMapa = (l: LocalMapa) => {
    hover.current = l.id;
    camara({ center: [l.lng, l.lat], zoom: Math.max(map.current?.getZoom() ?? 16, 16) });
  };

  const ctrl = "grid h-10 w-10 place-items-center text-tinta hover:bg-zona disabled:opacity-40";

  return (
    <div className={cn("relative isolate overflow-hidden bg-manzana", vitrina ? "h-full w-full" : "h-[calc(100dvh-64px)] w-full")}>
      {/* Posición inline: el CSS de MapLibre (.maplibregl-map { position: relative }) pisa las clases. */}
      <div ref={box} style={{ position: "absolute", inset: 0 }} aria-label="Mapa de Arrecifes con los locales de ArreShop en 3D" role="region" />

      {!listo && !error ? (
        <div className="plano-surface absolute inset-0 grid place-items-center" aria-live="polite">
          <span className="marcador text-[14px]">Cargando el plano de Arrecifes…</span>
        </div>
      ) : null}
      {error ? (
        <div className="plano-surface absolute inset-0 grid place-items-center p-6">
          <div className="recuadro max-w-sm p-5 text-[15px]">
            <p className="font-bold">No pudimos dibujar el mapa en este navegador.</p>
            <p className="mt-1 text-tinta-2">El mapa 3D necesita WebGL. Probá desde Chrome, Edge o Safari actualizados.</p>
          </div>
        </div>
      ) : null}

      {!vitrina ? (
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-2 sm:right-5 sm:top-5">
          <div className="recuadro flex flex-col divide-y divide-filete shadow-[var(--shadow-lift)]">
            <button type="button" onClick={toggle3D} className={cn(ctrl, "w-auto gap-1.5 px-3 text-[13px] font-bold")} aria-pressed={!es3D} title={es3D ? "Ver desde arriba" : "Ver inclinado"}>
              {es3D ? <MapIcon className="h-4 w-4" /> : <Box className="h-4 w-4" />}
              {es3D ? "2D" : "3D"}
            </button>
            <button type="button" onClick={() => camara({ bearing: (map.current?.getBearing() ?? 0) - 45 })} className={ctrl} aria-label="Girar a la izquierda" disabled={!es3D}><RotateCcw className="h-4 w-4" /></button>
            <button type="button" onClick={() => camara({ bearing: (map.current?.getBearing() ?? 0) + 45 })} className={ctrl} aria-label="Girar a la derecha" disabled={!es3D}><RotateCw className="h-4 w-4" /></button>
          </div>
          <div className="recuadro flex flex-col divide-y divide-filete shadow-[var(--shadow-lift)]">
            <button type="button" onClick={() => camara({ zoom: (map.current?.getZoom() ?? 15) + 1 })} className={ctrl} aria-label="Acercar"><Plus className="h-4 w-4" /></button>
            <button type="button" onClick={() => camara({ zoom: (map.current?.getZoom() ?? 15) - 1 })} className={ctrl} aria-label="Alejar"><Minus className="h-4 w-4" /></button>
            <button type="button" onClick={() => camara({ center: CENTRO, zoom: VISTA_3D.zoom, pitch: es3D ? VISTA_3D.pitch : 0, bearing: es3D ? VISTA_3D.bearing : 0 })} className={ctrl} aria-label="Volver al centro de Arrecifes"><LocateFixed className="h-4 w-4" /></button>
          </div>
        </div>
      ) : null}

      {!vitrina ? (
        <aside className="absolute inset-x-3 bottom-3 z-10 flex max-h-[42dvh] flex-col sm:inset-x-auto sm:bottom-auto sm:left-5 sm:top-5 sm:max-h-[calc(100%-40px)] sm:w-[330px]">
          <div className="recuadro flex min-h-0 flex-col shadow-[var(--shadow-lift)]">
            <div className="border-b border-filete p-4">
              <h1 className="font-display text-[26px] leading-none">Locales de Arrecifes</h1>
              <p className="mt-1.5 text-[14px] text-tinta-2">Los locales en 3D venden en ArreShop. Tocá uno para entrar a su tienda.</p>
              <label className="relative mt-3 block">
                <span className="sr-only">Buscar local</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-2" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o rubro" className="h-10 w-full rounded-[4px] border border-filete-fuerte bg-white pl-9 pr-3 text-[15px] outline-none focus:border-verde" />
              </label>
              {rubros.length > 2 ? (
                <div className="-mx-1 mt-2.5 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
                  {rubros.map((r) => (
                    <button key={r} type="button" onClick={() => setRubro(r)} aria-pressed={rubro === r} className={cn("h-8 shrink-0 rounded-[3px] border px-2.5 text-[13px] font-semibold", rubro === r ? "border-tinta bg-tinta text-papel" : "border-filete bg-papel hover:border-tinta")}>
                      {r}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <ul className="min-h-0 flex-1 divide-y divide-filete overflow-y-auto">
              {visibles.map((l) => (
                <li key={l.id}>
                  <Link
                    href={l.href}
                    onMouseEnter={() => verEnMapa(l)}
                    onFocus={() => verEnMapa(l)}
                    onMouseLeave={() => (hover.current = null)}
                    className="group flex items-center gap-3 px-4 py-3 hover:bg-zona focus-visible:bg-zona"
                  >
                    <span className="h-4 w-4 shrink-0 border-[1.5px] border-tinta" style={{ background: l.color }} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-bold">{l.name}</span>
                      <span className="block truncate text-[13px] text-tinta-2">{l.rubro} · {etiqueta(l)}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-tinta-2 group-hover:text-tinta" aria-hidden />
                  </Link>
                </li>
              ))}
              {visibles.length === 0 ? <li className="px-4 py-6 text-[14px] text-tinta-2">Ningún local coincide con la búsqueda.</li> : null}
            </ul>
            <Link href="/registro" className="border-t border-tinta px-4 py-3 text-[14px] font-semibold text-verde hover:bg-zona">
              ¿Tenés un local en Arrecifes? Sumalo al mapa →
            </Link>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
