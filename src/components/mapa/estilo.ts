import type { StyleSpecification } from "maplibre-gl";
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
    { id: "rio", type: "line", source: "osm", "source-layer": "waterway", paint: { "line-color": C.agua, "line-width": ancho(3) } },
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
      id: "tren",
      type: "line",
      source: "osm",
      "source-layer": "transportation",
      filter: ["==", ["get", "class"], "rail"],
      paint: { "line-color": C.tinta2, "line-width": 1.2, "line-dasharray": [3, 3] },
    },
    { id: "edificios-base", type: "fill", source: "osm", "source-layer": "building", minzoom: 14, paint: { "fill-color": C.edificio, "fill-outline-color": C.filete } },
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
