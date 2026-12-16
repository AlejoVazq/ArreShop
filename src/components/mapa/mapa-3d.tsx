"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import * as maplibregl from "maplibre-gl";
import type { ExpressionSpecification, FilterSpecification, Map as MLMap } from "maplibre-gl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Box, Check, LocateFixed, Map as MapIcon, Minus, Plus, RotateCcw, RotateCw, Search, Share2 } from "lucide-react";
import type { LocalMapa } from "@/lib/mapa";
import { contrastText } from "@/lib/color";
import { cn } from "@/lib/utils";
import { estiloPlano, type Teselas } from "./estilo";
import { faseDe, paletaDe, pinturaDe, type Fase, type Paleta } from "./fases";
import { autos, bordeTablero, metrosAPixeles, crearPlantacion, nubes, paradaDelRecorrido, puntos, rutasDesde, sombras, type Ruta } from "./ambiente";
import { linkDelLocal } from "@/lib/mapa-link";
import { piezasDelMapa } from "./modelos";

const CENTRO: [number, number] = [-60.1075, -34.0675];
const VISTA_3D = { zoom: 15.7, pitch: 58, bearing: -28 };
const KIND_LABEL: Record<LocalMapa["kind"], string> = { real: "Tienda en ArreShop", demo: "Tienda de muestra" };
const etiqueta = (l: LocalMapa) => (/^https?:/.test(l.href) ? "Sitio propio" : KIND_LABEL[l.kind]);

const SUBIDA_S = 1.1; // cada maqueta sube en 1,1 s
const ESCALON_S = 0.14; // y arranca 140 ms después de la anterior
const ENTRADA_MS = 1500; // vuelo de cámara al tocar un local

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Todo lo que cambia con la fase: el estilo base, el ambiente y la luz. */
function aplicarPaleta(m: MLMap, p: Paleta) {
  const extra: [string, string, unknown][] = [
    ["borde", "fill-color", p.manzana],
    ["sombra", "circle-opacity", p.sombra],
    ["resplandor", "circle-opacity", p.resplandor],
    ["autos", "line-color", p.auto],
    ["faros", "circle-color", p.faro],
    ["faros", "circle-opacity", p.luces],
    ["nubes", "circle-opacity", p.nubes],
    ["arboles", "circle-color", p.arbol],
    ["alumbrado-halo", "circle-color", p.faro],
    ["alumbrado-halo", "circle-opacity", p.luces * 0.4],
    ["alumbrado", "circle-color", p.faro],
    ["alumbrado", "circle-opacity", p.luces],
  ];
  for (const [capa, prop, valor] of [...pinturaDe(p), ...extra]) if (m.getLayer(capa)) m.setPaintProperty(capa, prop as Parameters<MLMap["setPaintProperty"]>[1], valor as Parameters<MLMap["setPaintProperty"]>[2]);
  m.setLight({ anchor: "viewport", color: p.luz.color, intensity: p.luz.intensidad });
}

const RECORRIDO_VUELO_MS = 2600;
const RECORRIDO_PAUSA_MS = 3500;
const LINEAS_PRINCIPALES = ["in", ["get", "class"], ["literal", ["primary", "secondary", "tertiary"]]] as FilterSpecification;

/** Factor de alto por pieza: sube con expo-out escalonado por local, y el resaltado la estira un 15%. */
function factor(t: number, resaltado: string | null): ExpressionSpecification {
  const p: ExpressionSpecification = ["min", 1, ["max", 0, ["/", ["-", t, ["*", ["get", "orden"], ESCALON_S]], SUBIDA_S]]];
  const sube: ExpressionSpecification = ["-", 1, ["^", 2, ["*", -10, p]]];
  return ["*", sube, ["case", ["==", ["get", "id"], resaltado ?? ""], 1.15, 1]];
}

export function Mapa3D({
  locales,
  modo = "completo",
  teselas = null,
  hora = null,
  inicial = null,
}: {
  locales: LocalMapa[];
  modo?: "completo" | "vitrina";
  teselas?: Teselas;
  /** ?hora=amanecer|dia|atardecer|noche o ?hora=19:45 fuerza el momento (para probar). */
  hora?: string | null;
  /** ?local=<id>: el mapa abre encuadrado en ese local. */
  inicial?: string | null;
}) {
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
  const indiceInicial = Math.max(0, locales.findIndex((l) => l.id === inicial));
  const [actual, setActual] = useState(indiceInicial); // tarjeta visible del carrusel en celular
  const [fase, setFase] = useState<Fase>(() => faseDe(new Date(), hora));
  const [copiado, setCopiado] = useState<string | null>(null);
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
    if (!box.current) return;
    const quieto = reduceMotion();
    const paleta0 = paletaDe(new Date(), hora);
    let m: MLMap;
    try {
      maplibregl.setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
      m = new maplibregl.Map({
        container: box.current,
        style: estiloPlano(teselas, paleta0),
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
    const destino = locales.find((l) => l.id === inicial);
    if (destino && !movil && !vitrina) {
      resaltado.current = destino.id;
      m.jumpTo({ center: [destino.lng, destino.lat], zoom: 17, pitch: VISTA_3D.pitch, bearing: VISTA_3D.bearing });
    } else if (movil && locales[0]) {
      m.setPadding({ top: 0, right: 0, bottom: 190, left: 0 });
      const l = destino ?? locales[0];
      m.jumpTo({ center: [l.lng, l.lat], zoom: destino ? 17 : 16.3, pitch: VISTA_3D.pitch, bearing: VISTA_3D.bearing });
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

    // Reloj propio: avanza solo con el mapa a la vista y nunca salta más de 100 ms (al volver de otra pestaña no hay tirón).
    let reloj = 0;
    let ultimo = performance.now();
    let enPantalla = true;
    let corriendo = false;
    let arrancar = () => undefined as void;
    let alVolver = () => undefined as void;
    const io = new IntersectionObserver(([e]) => {
      enPantalla = e.isIntersecting;
      if (enPantalla) {
        arrancar();
        alVolver();
      }
    });
    io.observe(box.current);
    let espera = 0;
    let reloj60 = 0;
    let porPlantar = 0;
    let ponerEnHora = () => undefined as void;
    const alVerse = () => {
      if (!document.hidden) ponerEnHora();
    };
    document.addEventListener("visibilitychange", alVerse);

    m.on("load", () => {
      m.addSource("modelos", { type: "geojson", data: piezasDelMapa(locales) });
      const lat = CENTRO[1];
      // Borde del tablero: arriba de calles y edificios, debajo de los nombres.
      m.addSource("borde", { type: "geojson", data: bordeTablero(CENTRO) });
      m.addLayer({ id: "borde", type: "fill", source: "borde", paint: { "fill-color": paleta0.manzana, "fill-opacity": ["get", "opacidad"] } }, "nombres-calle");
      // Árboles (debajo de las calles) y alumbrado: puntos fijos en el terreno, a medida que llegan las teselas.
      const plantacion = crearPlantacion({ centro: CENTRO, radio: 2600 });
      m.addSource("arboles", { type: "geojson", data: puntos([]) });
      m.addLayer(
        { id: "arboles", type: "circle", source: "arboles", minzoom: 14.5, paint: { "circle-color": paleta0.arbol, "circle-radius": metrosAPixeles(4, lat), "circle-pitch-alignment": "map" } },
        "calles-filete",
      );
      m.addSource("alumbrado", { type: "geojson", data: puntos([]) });
      m.addLayer(
        {
          id: "alumbrado-halo",
          type: "circle",
          source: "alumbrado",
          minzoom: 14,
          paint: { "circle-color": paleta0.faro, "circle-radius": metrosAPixeles(15, lat), "circle-blur": 1, "circle-opacity": paleta0.luces * 0.4, "circle-pitch-alignment": "map" },
        },
        "borde",
      );
      m.addLayer(
        { id: "alumbrado", type: "circle", source: "alumbrado", minzoom: 14, paint: { "circle-color": paleta0.faro, "circle-radius": metrosAPixeles(1.8, lat), "circle-opacity": paleta0.luces, "circle-pitch-alignment": "map" } },
        "borde",
      );
      const plantar = () => {
        if (m.getZoom() < 14) return; // más lejos las teselas traen las calles simplificadas
        const calles = m.querySourceFeatures("osm", { sourceLayer: "transportation", filter: ["in", ["get", "class"], ["literal", ["minor", "tertiary", "secondary", "primary"]]] });
        const verdes = m.querySourceFeatures("osm", { sourceLayer: "landcover", filter: ["any", ["==", ["get", "class"], "wood"], ["==", ["get", "subclass"], "park"]] });
        if (!plantacion.sumar(calles as GeoJSON.Feature[], verdes as GeoJSON.Feature[])) return;
        (m.getSource("arboles") as maplibregl.GeoJSONSource).setData(puntos(plantacion.arboles));
        (m.getSource("alumbrado") as maplibregl.GeoJSONSource).setData(puntos(plantacion.luces));
      };
      plantar();
      m.on("sourcedata", (e) => {
        if (e.sourceId !== "osm" || !e.tile) return;
        window.clearTimeout(porPlantar);
        porPlantar = window.setTimeout(plantar, 250);
      });
      m.addSource("sombras", { type: "geojson", data: sombras(locales) });
      m.addLayer({
        id: "resplandor",
        type: "circle",
        source: "sombras",
        paint: { "circle-color": ["get", "color"], "circle-radius": metrosAPixeles(["*", ["get", "r"], 1.8], lat), "circle-blur": 1, "circle-opacity": paleta0.resplandor, "circle-pitch-alignment": "map" },
      });
      m.addLayer({
        id: "sombra",
        type: "circle",
        source: "sombras",
        paint: { "circle-color": "#000", "circle-radius": metrosAPixeles(["get", "r"], lat), "circle-blur": 0.9, "circle-opacity": paleta0.sombra, "circle-pitch-alignment": "map" },
      });
      if (!quieto) {
        m.addSource("autos", { type: "geojson", data: autos([], 0) });
        m.addLayer({
          id: "autos",
          type: "line",
          source: "autos",
          filter: ["==", ["geometry-type"], "LineString"],
          layout: { "line-cap": "round" },
          paint: { "line-color": paleta0.auto, "line-width": metrosAPixeles(7, lat) },
        });
        m.addLayer({
          id: "faros",
          type: "circle",
          source: "autos",
          filter: ["==", ["geometry-type"], "Point"],
          paint: { "circle-radius": metrosAPixeles(3.5, lat), "circle-color": paleta0.faro, "circle-opacity": paleta0.luces, "circle-pitch-alignment": "map" },
        });
        m.addSource("nubes", { type: "geojson", data: nubes(0, CENTRO) });
        m.addLayer({
          id: "nubes",
          type: "circle",
          source: "nubes",
          paint: { "circle-color": "#1D2A24", "circle-radius": metrosAPixeles(["get", "r"], lat), "circle-blur": 1, "circle-opacity": paleta0.nubes, "circle-pitch-alignment": "map" },
        });
      }
      m.setLight({ anchor: "viewport", color: paleta0.luz.color, intensity: paleta0.luz.intensidad });

      // Recorridos de los autos: las calles principales que ya bajaron las teselas.
      let rutas: Ruta[] = [];
      const cargarRutas = () => {
        if (quieto || rutas.length) return;
        rutas = rutasDesde(m.querySourceFeatures("osm", { sourceLayer: "transportation", filter: LINEAS_PRINCIPALES }) as GeoJSON.Feature[], 12, { centro: CENTRO, radio: 2300 });
      };
      cargarRutas();
      m.once("idle", cargarRutas);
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

      // Un solo bucle: subida de las maquetas (solo al principio), pulso en el piso, autos y nubes (a ~30 cuadros).
      let ultimoDato = -1;
      const tick = (ahora: number) => {
        if (!enPantalla) {
          corriendo = false;
          return;
        }
        reloj += Math.min(ahora - ultimo, 100) / 1000;
        ultimo = ahora;
        const t = reloj;
        if (subida.current) {
          altos(t);
          if (t > fin) subida.current = false;
        }
        const pulso = (t % 2.4) / 2.4;
        m.setPaintProperty("pulso", "circle-radius", 12 + pulso * 48);
        m.setPaintProperty("pulso", "circle-opacity", 0.45 * (1 - pulso));
        if (t - ultimoDato >= 0.033) {
          ultimoDato = t;
          (m.getSource("autos") as maplibregl.GeoJSONSource | undefined)?.setData(autos(rutas, t));
          (m.getSource("nubes") as maplibregl.GeoJSONSource | undefined)?.setData(nubes(t, CENTRO));
        }
        raf = requestAnimationFrame(tick);
      };
      arrancar = () => {
        if (quieto || corriendo) return;
        corriendo = true;
        ultimo = performance.now();
        raf = requestAnimationFrame(tick);
      };
      arrancar();

      // Cada minuto, y al volver a la pestaña (en segundo plano el navegador frena los relojes), el mapa se pone en hora sin recargar el estilo.
      let aplicada = JSON.stringify(paleta0);
      ponerEnHora = () => {
        const ahora = new Date();
        const p = paletaDe(ahora, hora);
        const clave = JSON.stringify(p);
        if (clave === aplicada) return;
        aplicada = clave;
        aplicarPaleta(m, p);
        setFase(faseDe(ahora, hora));
      };
      ponerEnHora();
      reloj60 = window.setInterval(ponerEnHora, 60_000);

      // Vitrina: recorrido de local en local. Cualquier toque lo corta para siempre.
      let recorrido = vitrina && !quieto && locales.length > 0;
      let paso = 0;
      let pendiente = false;
      const resaltar = (id: string) => {
        resaltado.current = id;
        repintar.current();
        for (const [lid, el] of marcadores.current) el.dataset.activo = String(lid === id);
      };
      const siguiente = () => {
        if (!recorrido) return;
        if (!enPantalla) {
          pendiente = true;
          return;
        }
        const p = paradaDelRecorrido(paso, locales.length, VISTA_3D.bearing);
        if (!p || (locales.length === 1 && paso > 0)) return;
        const l = locales[p.indice];
        m.flyTo({ center: [l.lng, l.lat], zoom: 16.3, pitch: 60, bearing: p.bearing, duration: RECORRIDO_VUELO_MS, essential: true });
        m.once("moveend", () => {
          if (!recorrido) return;
          resaltar(l.id);
          espera = window.setTimeout(() => {
            paso++;
            siguiente();
          }, RECORRIDO_PAUSA_MS);
        });
      };
      alVolver = () => {
        if (pendiente) {
          pendiente = false;
          siguiente();
        }
      };
      const cortar = () => {
        recorrido = false;
        window.clearTimeout(espera);
      };
      m.on("mousedown", cortar);
      m.on("touchstart", cortar); // la rueda no: en la vitrina solo hace bajar la página
      if (recorrido) espera = window.setTimeout(siguiente, (fin + 0.3) * 1000);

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
      io.disconnect();
      window.clearTimeout(espera);
      window.clearInterval(reloj60);
      window.clearTimeout(porPlantar);
      document.removeEventListener("visibilitychange", alVerse);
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
  const primeraVez = useRef(true);
  useEffect(() => {
    if (primeraVez.current) {
      primeraVez.current = false;
      // Link por local: la tira arranca en su tarjeta.
      const card = tira.current?.children[indiceInicial] as HTMLElement | undefined;
      if (card && indiceInicial > 0) tira.current?.scrollTo({ left: card.offsetLeft - 12 });
      return;
    }
    setActual(0);
    tira.current?.scrollTo({ left: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rubro, q]);

  const compartir = async (l: LocalMapa) => {
    const url = linkDelLocal(l.id, window.location.origin);
    try {
      if (navigator.share) return void (await navigator.share({ title: `${l.name} en el mapa de Arrecifes`, url }));
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(l.id);
      window.setTimeout(() => setCopiado((c) => (c === l.id ? null : c)), 2000);
    } catch {
      // sin portapapeles: no hay nada más que hacer
    }
  };
  const botonCompartir = (l: LocalMapa, className?: string) => (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void compartir(l);
      }}
      aria-label={`Compartir ${l.name}`}
      title="Compartir"
      className={cn("grid h-10 shrink-0 place-items-center rounded-lg px-2.5 text-texto-2 hover:bg-accion-suave hover:text-texto", className)}
    >
      {copiado === l.id ? (
        <span className="flex items-center gap-1 text-[12px] font-semibold text-accion" aria-live="polite">
          <Check className="h-4 w-4" /> Link copiado
        </span>
      ) : (
        <Share2 className="h-4 w-4" />
      )}
    </button>
  );

  // Filtro: oculta maquetas y rótulos fuera del rubro o la búsqueda.
  useEffect(() => {
    const ids = visibles.map((l) => l.id);
    for (const [id, el] of marcadores.current) el.hidden = !ids.includes(id);
    const m = map.current;
    if (m && listo) {
      m.setFilter("modelos-3d", ["in", ["get", "id"], ["literal", ids]]);
      for (const capa of ["pulso", "sombra", "resplandor"]) m.setFilter(capa, ["in", ["get", "id"], ["literal", ids]]);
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

  const ctrl = "grid h-10 w-10 place-items-center text-texto hover:bg-accion-suave disabled:opacity-40";

  return (
    <div data-fase={fase} className={cn("relative isolate overflow-hidden bg-relleno", vitrina ? "mapa-vitrina h-full w-full" : "mapa-completo h-[calc(100dvh-64px)] w-full")}>
      {/* Posición inline: el CSS de MapLibre (.maplibregl-map { position: relative }) pisa las clases. */}
      <div ref={box} style={{ position: "absolute", inset: 0 }} aria-label="Mapa de Arrecifes con los locales de ArreShop en 3D" role="region" />

      <div className={cn("bg-relleno pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-500", listo || error ? "opacity-0" : "opacity-100")} aria-hidden={listo}>
        {!listo && !error ? <span className="rounded-lg bg-texto px-3 py-1.5 font-bold text-white text-[14px]" aria-live="polite">Cargando el plano de Arrecifes…</span> : null}
      </div>
      {error ? (
        <div className="bg-relleno absolute inset-0 grid place-items-center p-6">
          <div className="rounded-xl bg-superficie max-w-sm p-5 text-[15px]">
            <p className="font-bold">No pudimos dibujar el mapa en este navegador.</p>
            <p className="mt-1 text-texto-2">El mapa 3D necesita WebGL. Probá desde Chrome, Edge o Safari actualizados.</p>
          </div>
        </div>
      ) : null}

      {!vitrina ? (
        <div className="absolute right-3 top-3 z-10 flex flex-col gap-2 sm:right-5 sm:top-5">
          <div className="rounded-xl bg-superficie flex flex-col divide-y divide-borde shadow-[var(--shadow-lift)]">
            <button type="button" onClick={toggle3D} className={cn(ctrl, "w-auto gap-1.5 px-3 text-[13px] font-bold")} aria-pressed={!es3D} title={es3D ? "Ver desde arriba" : "Ver inclinado"}>
              {es3D ? <MapIcon className="h-4 w-4" /> : <Box className="h-4 w-4" />}
              {es3D ? "2D" : "3D"}
            </button>
            <button type="button" onClick={() => camara({ bearing: (map.current?.getBearing() ?? 0) - 45 })} className={cn(ctrl, "max-sm:hidden")} aria-label="Girar a la izquierda" disabled={!es3D}><RotateCcw className="h-4 w-4" /></button>
            <button type="button" onClick={() => camara({ bearing: (map.current?.getBearing() ?? 0) + 45 })} className={cn(ctrl, "max-sm:hidden")} aria-label="Girar a la derecha" disabled={!es3D}><RotateCw className="h-4 w-4" /></button>
          </div>
          <div className="rounded-xl bg-superficie flex flex-col divide-y divide-borde shadow-[var(--shadow-lift)]">
            <button type="button" onClick={() => camara({ zoom: (map.current?.getZoom() ?? 15) + 1 })} className={cn(ctrl, "max-sm:hidden")} aria-label="Acercar"><Plus className="h-4 w-4" /></button>
            <button type="button" onClick={() => camara({ zoom: (map.current?.getZoom() ?? 15) - 1 })} className={cn(ctrl, "max-sm:hidden")} aria-label="Alejar"><Minus className="h-4 w-4" /></button>
            <button type="button" onClick={() => camara({ center: CENTRO, zoom: VISTA_3D.zoom, pitch: es3D ? VISTA_3D.pitch : 0, bearing: es3D ? VISTA_3D.bearing : 0 })} className={ctrl} aria-label="Volver al centro de Arrecifes"><LocateFixed className="h-4 w-4" /></button>
          </div>
        </div>
      ) : null}

      {!vitrina ? (
        <aside className="absolute left-5 top-5 z-10 hidden max-h-[calc(100%-40px)] w-[330px] flex-col sm:flex">
          <div className="rounded-xl bg-superficie flex min-h-0 flex-col shadow-[var(--shadow-lift)]">
            <div className="border-b border-borde p-4">
              <h1 className="font-display text-[26px] leading-none">Locales de Arrecifes</h1>
              <p className="mt-1.5 text-[14px] text-texto-2">Los locales en 3D venden en ArreShop. Tocá uno para entrar a su tienda.</p>
              <label className="relative mt-3 block">
                <span className="sr-only">Buscar local</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-2" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o rubro" className="h-10 w-full rounded-lg border border-borde-fuerte bg-white pl-9 pr-3 text-[15px] outline-none focus:border-accion" />
              </label>
              {rubros.length > 2 ? (
                <div className="-mx-1 mt-2.5 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
                  {rubros.map((r) => (
                    <button key={r} type="button" onClick={() => setRubro(r)} aria-pressed={rubro === r} className={cn("h-8 shrink-0 rounded-md border px-2.5 text-[13px] font-semibold", rubro === r ? "border-texto bg-texto text-superficie" : "border-borde bg-superficie hover:border-texto")}>
                      {r}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <ul className="min-h-0 flex-1 divide-y divide-borde overflow-y-auto">
              {visibles.map((l) => (
                <li key={l.id} className="flex items-center pr-2 hover:bg-accion-suave">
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
                    className="group flex min-w-0 flex-1 items-center gap-3 py-3 pl-4 pr-1 focus-visible:bg-accion-suave"
                  >
                    <span className="h-4 w-4 shrink-0 border-[1.5px] border-texto" style={{ background: l.color }} aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-bold">{l.name}</span>
                      <span className="block truncate text-[13px] text-texto-2">{l.rubro} · {etiqueta(l)}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-texto-2 group-hover:text-texto" aria-hidden />
                  </Link>
                  {botonCompartir(l)}
                </li>
              ))}
              {visibles.length === 0 ? <li className="px-4 py-6 text-[14px] text-texto-2">Ningún local coincide con la búsqueda.</li> : null}
            </ul>
            <Link href="/registro" className="border-t border-texto px-4 py-3 text-[14px] font-semibold text-accion hover:bg-accion-suave">
              ¿Tenés un local en Arrecifes? Sumalo al mapa →
            </Link>
          </div>
        </aside>
      ) : null}

      {/* Celular: tira deslizable de locales */}
      {!vitrina ? (
        <div className="absolute inset-x-0 bottom-0 z-10 pb-[max(12px,env(safe-area-inset-bottom))] sm:hidden">
          <div className="mx-3 mb-2 flex items-center gap-2">
            <h1 className="rounded-lg bg-texto px-3 py-1.5 font-bold text-white text-[14px]">Locales de Arrecifes · {visibles.length}</h1>
            <button type="button" onClick={() => setBuscar((v) => !v)} className="rounded-xl bg-superficie ml-auto grid h-9 w-9 place-items-center" aria-label={buscar ? "Cerrar búsqueda" : "Buscar local"} aria-expanded={buscar}>
              <Search className="h-4 w-4" />
            </button>
          </div>
          {buscar ? (
            <div className="mx-3 mb-2 rounded-xl bg-superficie p-2">
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o rubro" aria-label="Buscar local" className="h-10 w-full rounded-lg border border-borde-fuerte bg-white px-3 text-[16px] outline-none focus:border-accion" />
            </div>
          ) : null}
          <div ref={tira} onScroll={alDeslizar} className="flex snap-x snap-mandatory gap-[10px] overflow-x-auto px-3 pb-1 [scrollbar-width:none]">
            {visibles.map((l, i) => (
              <div key={l.id} className={cn("rounded-xl bg-superficie flex w-[84vw] max-w-[340px] shrink-0 snap-center items-center gap-1 p-3 shadow-[var(--shadow-lift)]", i === actual && "ring-2 ring-texto")}>
                <a
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault();
                    entrarRef.current(l);
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3"
                >
                  <span className="h-11 w-11 shrink-0 rounded-lg border-[1.5px] border-texto" style={{ background: l.color }} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[16px] font-bold leading-tight">{l.name}</span>
                    <span className="block truncate text-[13px] text-texto-2">{l.rubro} · {etiqueta(l)}</span>
                  </span>
                </a>
                {botonCompartir(l, "px-2")}
                <a
                  href={l.href}
                  onClick={(e) => {
                    e.preventDefault();
                    entrarRef.current(l);
                  }}
                  className="grid h-10 shrink-0 place-items-center rounded-lg bg-accion px-3 text-[14px] font-bold text-white"
                >
                  Entrar
                </a>
              </div>
            ))}
            <Link href="/registro" className="rounded-xl bg-superficie flex w-[62vw] max-w-[260px] shrink-0 snap-center items-center p-3 text-[14.5px] font-semibold text-accion">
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
