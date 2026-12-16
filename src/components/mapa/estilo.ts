import type { FilterSpecification, LayerSpecification, StyleSpecification } from "maplibre-gl";
import { colorCalle, MAYORES, PALETAS, type Paleta } from "./fases";

/**
 * Estilo propio "Plano del pueblo" sobre OpenStreetMap (teselas vectoriales de OpenFreeMap, sin clave).
 * Plano chato a propósito: manzanas, calles con filete y huellas de edificios sin relieve. Lo único en 3D son los locales de ArreShop (ver mapa-3d.tsx).
 */

const ancho = (base: number) => ["interpolate", ["exponential", 1.6], ["zoom"], 12, base * 0.25, 15, base, 18, base * 4.5] as unknown as number;
/** Ancho por clase de calle. El zoom tiene que ir afuera: MapLibre no acepta ["zoom"] dentro de un match. */
const anchoPorClase = (mayor: number, terciaria: number, menor: number) => {
  const por = (k: number) => ["match", ["get", "class"], MAYORES, mayor * k, ["tertiary"], terciaria * k, menor * k];
  return ["interpolate", ["exponential", 1.6], ["zoom"], 12, por(0.25), 15, por(1), 18, por(4.5)] as unknown as number;
};

/** Mismo crecimiento con el zoom que las calles, para que lo que va en la vereda no se despegue. */
const alBorde = (lado: 1 | -1) => {
  const por = (k: number) => ["match", ["get", "class"], MAYORES, 7.5 * k * lado, ["tertiary"], 6 * k * lado, 5 * k * lado];
  return ["interpolate", ["exponential", 1.6], ["zoom"], 12, por(0.25), 15, por(1), 18, por(4.5)] as unknown as number;
};
const URBANAS = ["in", ["get", "class"], ["literal", ["minor", "tertiary", "secondary", "primary"]]] as unknown as FilterSpecification;

/** Árboles de la vereda: una línea de puntos (trazo de largo 0 con punta redonda) corrida hacia el cordón. */
const arboles = (id: string, lado: 1 | -1, color: string): LayerSpecification => ({
  id,
  type: "line",
  source: "osm",
  "source-layer": "transportation",
  minzoom: 14.5,
  filter: URBANAS,
  layout: { "line-cap": "round" },
  paint: { "line-color": color, "line-width": ancho(4.4), "line-offset": alBorde(lado), "line-dasharray": lado === 1 ? [0, 3.6] : [0, 4.7] },
});

/** Alumbrado público: se prende con el atardecer (la opacidad sale de la paleta). El halo y el foco comparten separación: 8 × 5 = 2,5 × 16. */
const alumbrado = (id: string, grosor: number, separacion: number, color: string, opacidad: number): LayerSpecification => ({
  id,
  type: "line",
  source: "osm",
  "source-layer": "transportation",
  minzoom: 14,
  filter: URBANAS,
  layout: { "line-cap": "round" },
  paint: { "line-color": color, "line-opacity": opacidad, "line-width": ancho(grosor), "line-offset": alBorde(1), "line-dasharray": [0, separacion] },
});

/** Lugares públicos que ubican a cualquiera de Arrecifes. Comercios no: en el mapa solo están los de ArreShop. */
const LUGARES = ["hospital", "fire_station", "police", "town_hall", "museum", "theatre", "castle", "attraction", "monument", "bus", "railway", "park", "place_of_worship", "motor", "stadium", "sports_centre", "campsite"];

export type Teselas = { tiles: string[]; maxzoom: number } | null;

const ATRIBUCION = '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> · <a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a>';

/** Con las teselas resueltas en el servidor el navegador se ahorra pedir el TileJSON antes de empezar. */
export const estiloPlano = (t: Teselas, C: Paleta = PALETAS.dia): StyleSpecification => ({
  version: 8,
  glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
  sources: {
    osm: t
      ? { type: "vector", tiles: t.tiles, maxzoom: t.maxzoom, attribution: ATRIBUCION }
      : { type: "vector", url: "https://tiles.openfreemap.org/planet", attribution: ATRIBUCION },
  },
  layers: [
    { id: "fondo", type: "background", paint: { "background-color": C.manzana } },
    { id: "verde", type: "fill", source: "osm", "source-layer": "park", paint: { "fill-color": C.verdePlaza } },
    {
      id: "cobertura",
      type: "fill",
      source: "osm",
      "source-layer": "landcover",
      filter: ["in", ["get", "class"], ["literal", ["grass", "wood", "farmland"]]],
      paint: { "fill-color": C.verdePlaza, "fill-opacity": 0.55 },
    },
    {
      id: "uso-verde",
      type: "fill",
      source: "osm",
      "source-layer": "landuse",
      filter: ["in", ["get", "class"], ["literal", ["pitch", "playground", "stadium", "cemetery"]]],
      paint: { "fill-color": C.verdePlaza, "fill-opacity": 0.7 },
    },
    { id: "agua", type: "fill", source: "osm", "source-layer": "water", paint: { "fill-color": C.agua } },
    { id: "orilla", type: "line", source: "osm", "source-layer": "water", minzoom: 13, paint: { "line-color": C.orilla, "line-width": ancho(1.6) } },
    { id: "rio", type: "line", source: "osm", "source-layer": "waterway", paint: { "line-color": C.agua, "line-width": ancho(3) } },
    {
      id: "canchas",
      type: "line",
      source: "osm",
      "source-layer": "landuse",
      minzoom: 14.5,
      filter: ["==", ["get", "class"], "pitch"],
      paint: { "line-color": C.calle, "line-width": ancho(1.1) },
    },
    {
      id: "caminos",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      minzoom: 14,
      filter: ["in", ["get", "class"], ["literal", ["path", "track"]]],
      paint: { "line-color": C.filete, "line-width": ancho(1.6), "line-dasharray": [3, 1.5] },
    },
    {
      id: "autodromo",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      filter: ["==", ["get", "class"], "raceway"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: { "line-color": C.tinta2, "line-width": ancho(6), "line-opacity": 0.6 },
    },
    // Antes que las calles: así ninguna copa queda parada en el medio de una esquina.
    arboles("arboles-izq", -1, C.arbol),
    arboles("arboles-der", 1, C.arbol),
    {
      id: "calles-filete",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      filter: ["in", ["get", "class"], ["literal", ["minor", "service", "tertiary", "secondary", "primary", "trunk", "motorway"]]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": C.filete,
        "line-width": anchoPorClase(13, 10, 8),
      },
    },
    {
      id: "calles",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      filter: ["in", ["get", "class"], ["literal", ["minor", "service", "tertiary", "secondary", "primary", "trunk", "motorway"]]],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": colorCalle(C),
        "line-width": anchoPorClase(11, 8.5, 6.5),
      },
    },
    {
      id: "eje-avenidas",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      minzoom: 15,
      filter: ["in", ["get", "class"], ["literal", MAYORES]],
      paint: { "line-color": C.filete, "line-width": ancho(0.9), "line-dasharray": [5, 5] },
    },
    {
      id: "tren-durmientes",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      minzoom: 14.5,
      filter: ["==", ["get", "class"], "rail"],
      paint: { "line-color": C.tinta2, "line-width": ancho(4), "line-dasharray": [0.25, 1], "line-opacity": 0.5 },
    },
    {
      id: "tren",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      filter: ["==", ["get", "class"], "rail"],
      paint: { "line-color": C.tinta2, "line-width": 1.2 },
    },
    { id: "edificios-base", type: "fill", source: "osm", "source-layer": "building", minzoom: 14, paint: { "fill-color": C.edificio, "fill-outline-color": C.filete } },
    alumbrado("alumbrado-halo", 8, 5, C.faro, C.luces * 0.22),
    alumbrado("alumbrado", 2.5, 16, C.faro, C.luces),
    {
      id: "nombres-calle",
      type: "symbol",
      source: "osm",
      "source-layer": "transportation_name",
      minzoom: 14.5,
      layout: {
        "symbol-placement": "line",
        "text-field": ["upcase", ["coalesce", ["get", "name"], ""]],
        "text-font": ["Noto Sans Bold"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 14.5, 9, 18, 12.5] as unknown as number,
        "text-letter-spacing": 0.12,
        "text-max-angle": 30,
      },
      paint: { "text-color": C.tinta2, "text-halo-color": C.calle, "text-halo-width": 1.6 },
    },
    {
      id: "nombres-agua",
      type: "symbol",
      source: "osm",
      "source-layer": "waterway",
      minzoom: 13,
      filter: ["has", "name"],
      layout: { "symbol-placement": "line", "text-field": ["get", "name"], "text-font": ["Noto Sans Italic"], "text-size": 13, "text-letter-spacing": 0.08, "text-max-angle": 35 },
      paint: { "text-color": C.tinta2, "text-halo-color": C.calle, "text-halo-width": 1.4 },
    },
    {
      id: "lugares",
      type: "symbol",
      source: "osm",
      "source-layer": "poi",
      minzoom: 15,
      // Sin consultorios ni clínicas privadas, que vienen mezclados con los hospitales.
      filter: ["all", ["has", "name"], ["in", ["get", "class"], ["literal", LUGARES]], ["!", ["in", ["get", "subclass"], ["literal", ["clinic", "doctors", "dentist"]]]]],
      layout: {
        "text-field": ["get", "name"],
        "text-font": ["Noto Sans Italic"],
        "text-size": ["interpolate", ["linear"], ["zoom"], 15, 10.5, 18, 13] as unknown as number,
        "text-max-width": 9,
        "text-padding": 8,
        "symbol-sort-key": ["coalesce", ["get", "rank"], 99],
      },
      paint: { "text-color": C.tinta, "text-halo-color": C.calle, "text-halo-width": 1.5 },
    },
    {
      id: "pueblos",
      type: "symbol",
      source: "osm",
      "source-layer": "place",
      maxzoom: 13,
      filter: ["in", ["get", "class"], ["literal", ["town", "city", "village"]]],
      layout: { "text-field": ["upcase", ["get", "name"]], "text-font": ["Noto Sans Bold"], "text-size": 14, "text-letter-spacing": 0.14 },
      paint: { "text-color": C.tinta, "text-halo-color": C.calle, "text-halo-width": 2 },
    },
  ],
});
