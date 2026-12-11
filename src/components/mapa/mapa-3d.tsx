"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import * as maplibregl from "maplibre-gl";
import type { ExpressionSpecification, Map as MLMap } from "maplibre-gl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Box, LocateFixed, Map as MapIcon, Minus, Plus, RotateCcw, RotateCw, Search } from "lucide-react";
import type { LocalMapa } from "@/lib/mapa";
import { contrastText } from "@/lib/color";
import { cn } from "@/lib/utils";
import { estiloPlano, type Teselas } from "./estilo";
import { piezasDelMapa } from "./modelos";

const CENTRO: [number, number] = [-60.1075, -34.0675];
const VISTA_3D = { zoom: 15.7, pitch: 58, bearing: -28 };
const KIND_LABEL: Record<LocalMapa["kind"], string> = { real: "Tienda en ArreShop", demo: "Tienda de muestra" };
const etiqueta = (l: LocalMapa) => (/^https?:/.test(l.href) ? "Sitio propio" : KIND_LABEL[l.kind]);

const SUBIDA_S = 1.1; // cada maqueta sube en 1,1 s
const ESCALON_S = 0.14; // y arranca 140 ms después de la anterior
const ENTRADA_MS = 1500; // vuelo de cámara al tocar un local

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Factor de alto por pieza: sube con expo-out escalonado por local, y el resaltado la estira un 15%. */
function factor(t: number, resaltado: string | null): ExpressionSpecification {
  const p: ExpressionSpecification = ["min", 1, ["max", 0, ["/", ["-", t, ["*", ["get", "orden"], ESCALON_S]], SUBIDA_S]]];
  const sube: ExpressionSpecification = ["-", 1, ["^", 2, ["*", -10, p]]];
  return ["*", sube, ["case", ["==", ["get", "id"], resaltado ?? ""], 1.15, 1]];
}

export function Mapa3D({ locales, modo = "completo", teselas = null }: { locales: LocalMapa[]; modo?: "completo" | "vitrina"; teselas?: Teselas }) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<MLMap | null>(null);
  const resaltado = useRef<string | null>(null);
  const subida = useRef(true); // mientras sube, el bucle repinta los altos
  const repintar = useRef<() => void>(() => undefined);
  const marcadores = useRef(new Map<string, HTMLAnchorElement>());
  const entrarRef = useRef<(l: LocalMapa, punto?: { x: number; y: number }) => void>(() => undefined);
  const [listo, setListo] = useState(false);
  const [error, setError] = useState(false);
  const [es3D, setEs3D] = useState(true);
  const [rubro, setRubro] = useState("Todos");
  const [q, setQ] = useState("");
  const [entrando, setEntrando] = useState<{ l: LocalMapa; x: number; y: number; abierto: boolean } | null>(null);
  const [actual, setActual] = useState(0); // tarjeta visible del carrusel en celular
  const [buscar, setBuscar] = useState(false);
  const vitrina = modo === "vitrina";

  const rubros = useMemo(() => ["Todos", ...Array.from(new Set(locales.map((l) => l.rubro)))], [locales]);
  const visibles = useMemo(
    () => locales.filter((l) => (rubro === "Todos" || l.rubro === rubro) && (!q || `${l.name} ${l.rubro}`.toLowerCase().includes(q.toLowerCase()))),
    [locales, rubro, q],
  );

  /** Entrar al local: la cámara se zambulle hacia él y su color cubre la pantalla antes de abrir la página. */
  entrarRef.current = (l, punto) => {
    if (entrando) return;
    const externo = /^https?:/.test(l.href);
    const navegar = () => (externo ? window.location.assign(l.href) : router.push(l.href));
    if (!externo) router.prefetch(l.href);
    const m = map.current;
    if (!m || !box.current || reduceMotion()) return navegar();
    const rect = box.current.getBoundingClientRect();
    const p = punto ?? m.project([l.lng, l.lat]);
    resaltado.current = l.id;
    repintar.current();
    setEntrando({ l, x: rect.left + p.x, y: rect.top + p.y, abierto: false });
    m.flyTo({ center: [l.lng, l.lat], zoom: 18.8, pitch: 70, bearing: m.getBearing() + 35, duration: ENTRADA_MS, curve: 1.25, essential: true });
    // El velo se abre desde el centro del local cuando la cámara ya está llegando.
    window.setTimeout(() => setEntrando((e) => (e ? { ...e, x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, abierto: true } : e)), ENTRADA_MS - 620);
    window.setTimeout(navegar, ENTRADA_MS + 120);
  };

  useEffect(() => {
    let raf = 0;
    let orbita = vitrina && !reduceMotion();
    if (!box.current) return;
    let m: MLMap;
    try {
      maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      m = new maplibregl.Map({
        container: box.current,
        style: estiloPlano(teselas),
        center: CENTRO,
        ...VISTA_3D,
        zoom: vitrina ? 15.3 : VISTA_3D.zoom,
        maxPitch: 72,
        minZoom: 12,
        maxBounds: [[-60.25, -34.16], [-59.97, -33.97]],
        attributionControl: { compact: true },
        scrollZoom: !vitrina,
        fadeDuration: 0,
        canvasContextAttributes: { antialias: true },
      });
    } catch {
      setError(true);
      return;
    }
    map.current = m;
    m.on("error", (e) => console.error("[mapa]", e.error ?? e));

    // Encuadre. En celular (pantalla completa) arranca cerca del primer local y el carrusel recorre el resto;
    // en compu, todos los locales a la vista dejando lugar al panel.
    const movil = !vitrina && window.innerWidth < 640;
    if (movil && locales[0]) {
      m.setPadding({ top: 0, right: 0, bottom: 190, left: 0 });
      m.jumpTo({ center: [locales[0].lng, locales[0].lat], zoom: 16.3, pitch: VISTA_3D.pitch, bearing: VISTA_3D.bearing });
    } else if (locales.length > 1) {
      const lngs = locales.map((l) => l.lng);
      const lats = locales.map((l) => l.lat);
      const padding = vitrina ? 60 : { top: 90, right: 110, bottom: 90, left: 390 };
      m.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]], { padding, pitch: VISTA_3D.pitch, bearing: VISTA_3D.bearing, maxZoom: 16.2, duration: 0 });
    }

    // Rótulos (HTML): no dependen del estilo, se ponen ya.
    for (const l of locales) {
      const el = document.createElement("a");
      el.href = l.href;
      el.className = "mapa-marcador";
      el.dataset.kind = l.kind;
      el.textContent = l.name;
      el.setAttribute("aria-label", `${l.name}, ${etiqueta(l)}: entrar`);
      el.addEventListener("click", (e) => {
        e.preventDefault();
        entrarRef.current(l);
      });
      el.addEventListener("mouseenter", () => {
        resaltado.current = l.id;
        repintar.current();
      });
      el.addEventListener("mouseleave", () => {
        resaltado.current = null;
        repintar.current();
      });
      new maplibregl.Marker({ element: el, anchor: "left", offset: [30, -6] }).setLngLat([l.lng, l.lat]).addTo(m);
      marcadores.current.set(l.id, el);
    }

    m.on("load", () => {
      const quieto = reduceMotion();
      m.addSource("modelos", { type: "geojson", data: piezasDelMapa(locales) });
      m.addSource("puntos", {
        type: "geojson",
        data: { type: "FeatureCollection", features: locales.map((l) => ({ type: "Feature", properties: { id: l.id, color: l.color }, geometry: { type: "Point", coordinates: [l.lng, l.lat] } })) },
      });
      m.addLayer({ id: "pulso", type: "circle", source: "puntos", paint: { "circle-color": ["get", "color"], "circle-radius": 10, "circle-opacity": 0.3, "circle-pitch-alignment": "map", "circle-blur": 0.2 } });
      m.addLayer({
        id: "modelos-3d",
        type: "fill-extrusion",
        source: "modelos",
        paint: { "fill-extrusion-color": ["get", "color"], "fill-extrusion-height": 0, "fill-extrusion-base": 0, "fill-extrusion-opacity": 1, "fill-extrusion-vertical-gradient": true },
      });

      const t0 = performance.now();
      const altos = (t: number) => {
        const k = factor(t, resaltado.current);
        m.setPaintProperty("modelos-3d", "fill-extrusion-height", ["*", ["get", "top"], k]);
        m.setPaintProperty("modelos-3d", "fill-extrusion-base", ["*", ["get", "base"], k]);
      };
      const fin = (locales.length - 1) * ESCALON_S + SUBIDA_S + 0.1;
      repintar.current = () => {
        if (!subida.current) altos(fin + 1);
      };
      if (quieto) {
        subida.current = false;
        altos(fin + 1);
      }

      // Un solo bucle: subida de las maquetas (solo al principio), pulso en el piso y giro de la vitrina.
      const tick = (ahora: number) => {
        const t = (ahora - t0) / 1000;
        if (subida.current) {
          altos(t);
          if (t > fin) subida.current = false;
        }
        const fase = (t % 2.4) / 2.4;
        m.setPaintProperty("pulso", "circle-radius", 12 + fase * 48);
        m.setPaintProperty("pulso", "circle-opacity", 0.45 * (1 - fase));
        if (orbita) m.setBearing(m.getBearing() + 0.05);
        raf = requestAnimationFrame(tick);
      };
      if (!quieto) raf = requestAnimationFrame(tick);

      const parar = () => (orbita = false);
      m.on("mousedown", parar);
      m.on("touchstart", parar);

      const localDe = (id: unknown) => locales.find((l) => l.id === id);
      m.on("click", "modelos-3d", (e) => {
        const l = localDe(e.features?.[0]?.properties?.id);
        if (l) entrarRef.current(l, e.point);
      });
      m.on("mousemove", "modelos-3d", (e) => {
        m.getCanvas().style.cursor = "pointer";
        const id = e.features?.[0]?.properties?.id;
        if (resaltado.current !== id) {
          resaltado.current = typeof id === "string" ? id : null;
          repintar.current();
        }
      });
      m.on("mouseleave", "modelos-3d", () => {
        m.getCanvas().style.cursor = "";
        resaltado.current = null;
        repintar.current();
      });
      setListo(true);
    });

    const mk = marcadores.current;
    return () => {
      cancelAnimationFrame(raf);
      mk.clear();
      m.remove();
      map.current = null;
    };
    // El mapa se crea una vez; los locales no cambian sin recargar la página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Celular: el carrusel manda. La tarjeta visible lleva el mapa a su local y solo ese rótulo se muestra.
  const tira = useRef<HTMLDivElement>(null);
  const alDeslizar = () => {
    const el = tira.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const paso = card ? card.offsetWidth + 10 : el.clientWidth;
    const i = Math.min(visibles.length - 1, Math.max(0, Math.round(el.scrollLeft / paso)));
    if (i !== actual) setActual(i);
  };
  useEffect(() => {
    const l = visibles[actual];
    for (const [id, el] of marcadores.current) el.dataset.activo = String(l?.id === id);
    if (!l || !listo || window.innerWidth >= 640 || vitrina) return;
    resaltado.current = l.id;
    repintar.current();
    camara({ center: [l.lng, l.lat], zoom: Math.max(map.current?.getZoom() ?? 16, 16) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actual, visibles, listo]);
  useEffect(() => {
    setActual(0);
    tira.current?.scrollTo({ left: 0 });
  }, [rubro, q]);

  // Filtro: oculta maquetas y rótulos fuera del rubro o la búsqueda.
  useEffect(() => {
    const ids = visibles.map((l) => l.id);
    for (const [id, el] of marcadores.current) el.hidden = !ids.includes(id);
    const m = map.current;
    if (m && listo) {
      m.setFilter("modelos-3d", ["in", ["get", "id"], ["literal", ids]]);
      m.setFilter("pulso", ["in", ["get", "id"], ["literal", ids]]);
    }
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
    resaltado.current = l.id;
    repintar.current();
    camara({ center: [l.lng, l.lat], zoom: Math.max(map.current?.getZoom() ?? 16, 16) });
  };

  const ctrl = "grid h-10 w-10 place-items-center text-tinta hover:bg-zona disabled:opacity-40";

  return (
    <div className={cn("relative isolate overflow-hidden bg-manzana", vitrina ? "h-full w-full" : "mapa-completo h-[calc(100dvh-64px)] w-full")}>
      {/* Posición inline: el CSS de MapLibre (.maplibregl-map { position: relative }) pisa las clases. */}
      <div ref={box} style={{ position: "absolute", inset: 0 }} aria-label="Mapa de Arrecifes con los locales de ArreShop en 3D" role="region" />

      <div className={cn("plano-surface pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-500", listo || error ? "opacity-0" : "opacity-100")} aria-hidden={listo}>
        {!listo && !error ? <span className="marcador text-[14px]" aria-live="polite">Cargando el plano de Arrecifes…</span> : null}
      </div>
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
            <button type="button" onClick={() => camara({ bearing: (map.current?.getBearing() ?? 0) - 45 })} className={cn(ctrl, "max-sm:hidden")} aria-label="Girar a la izquierda" disabled={!es3D}><RotateCcw className="h-4 w-4" /></button>
            <button type="button" onClick={() => camara({ bearing: (map.current?.getBearing() ?? 0) + 45 })} className={cn(ctrl, "max-sm:hidden")} aria-label="Girar a la derecha" disabled={!es3D}><RotateCw className="h-4 w-4" /></button>
          </div>
          <div className="recuadro flex flex-col divide-y divide-filete shadow-[var(--shadow-lift)]">
            <button type="button" onClick={() => camara({ zoom: (map.current?.getZoom() ?? 15) + 1 })} className={cn(ctrl, "max-sm:hidden")} aria-label="Acercar"><Plus className="h-4 w-4" /></button>
            <button type="button" onClick={() => camara({ zoom: (map.current?.getZoom() ?? 15) - 1 })} className={cn(ctrl, "max-sm:hidden")} aria-label="Alejar"><Minus className="h-4 w-4" /></button>
            <button type="button" onClick={() => camara({ center: CENTRO, zoom: VISTA_3D.zoom, pitch: es3D ? VISTA_3D.pitch : 0, bearing: es3D ? VISTA_3D.bearing : 0 })} className={ctrl} aria-label="Volver al centro de Arrecifes"><LocateFixed className="h-4 w-4" /></button>
          </div>
        </div>
      ) : null}

      {!vitrina ? (
        <aside className="absolute left-5 top-5 z-10 hidden max-h-[calc(100%-40px)] w-[330px] flex-col sm:flex">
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
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                      e.preventDefault();
                      entrarRef.current(l);
                    }}
                    onMouseEnter={() => verEnMapa(l)}
                    onFocus={() => verEnMapa(l)}
                    onMouseLeave={() => {
                      resaltado.current = null;
                      repintar.current();
                    }}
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

      {/* Celular: tira deslizable de locales */}
      {!vitrina ? (
        <div className="absolute inset-x-0 bottom-0 z-10 pb-[max(12px,env(safe-area-inset-bottom))] sm:hidden">
          <div className="mx-3 mb-2 flex items-center gap-2">
            <h1 className="marcador text-[14px]">Locales de Arrecifes · {visibles.length}</h1>
            <button type="button" onClick={() => setBuscar((v) => !v)} className="recuadro ml-auto grid h-9 w-9 place-items-center" aria-label={buscar ? "Cerrar búsqueda" : "Buscar local"} aria-expanded={buscar}>
              <Search className="h-4 w-4" />
            </button>
          </div>
          {buscar ? (
            <div className="mx-3 mb-2 recuadro p-2">
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o rubro" aria-label="Buscar local" className="h-10 w-full rounded-[4px] border border-filete-fuerte bg-white px-3 text-[16px] outline-none focus:border-verde" />
            </div>
          ) : null}
          <div ref={tira} onScroll={alDeslizar} className="flex snap-x snap-mandatory gap-[10px] overflow-x-auto px-3 pb-1 [scrollbar-width:none]">
            {visibles.map((l, i) => (
              <a
                key={l.id}
                href={l.href}
                onClick={(e) => {
                  e.preventDefault();
                  entrarRef.current(l);
                }}
                className={cn("recuadro flex w-[78vw] max-w-[320px] shrink-0 snap-center items-center gap-3 p-3 shadow-[var(--shadow-lift)]", i === actual && "border-verde")}
              >
                <span className="h-11 w-11 shrink-0 rounded-[4px] border-[1.5px] border-tinta" style={{ background: l.color }} aria-hidden />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] font-bold leading-tight">{l.name}</span>
                  <span className="block truncate text-[13px] text-tinta-2">{l.rubro} · {etiqueta(l)}</span>
                </span>
                <span className="grid h-10 shrink-0 place-items-center rounded-[4px] bg-verde px-3 text-[14px] font-bold text-white">Entrar</span>
              </a>
            ))}
            <Link href="/registro" className="recuadro flex w-[62vw] max-w-[260px] shrink-0 snap-center items-center p-3 text-[14.5px] font-semibold text-verde">
              ¿Tenés un local en Arrecifes? Sumalo al mapa →
            </Link>
          </div>
        </div>
      ) : null}

      {/* Velo de entrada: el color del local se abre en círculo y cubre todo antes de cambiar de página. */}
      {entrando ? (
        <div
          className="fixed inset-0 z-[100] grid place-items-center"
          style={{
            background: entrando.l.color,
            color: contrastText(entrando.l.color),
            clipPath: `circle(${entrando.abierto ? "150vmax" : "0px"} at ${entrando.x}px ${entrando.y}px)`,
            transition: "clip-path 620ms cubic-bezier(0.7, 0, 0.84, 0)",
          }}
          aria-live="polite"
        >
          <span className={cn("font-display text-[clamp(32px,6vw,72px)] leading-none transition-opacity delay-300 duration-300", entrando.abierto ? "opacity-100" : "opacity-0")}>
            {entrando.l.name}
          </span>
        </div>
      ) : null}
    </div>
  );
}
