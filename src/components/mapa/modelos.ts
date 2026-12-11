import type { LocalMapa } from "@/lib/mapa";

/**
 * Maquetas 3D de los locales, armadas con piezas extruidas (fill-extrusion): cada pieza es un
 * círculo o rectángulo en metros, con su base, su techo y su color. La geometría se calcula UNA vez;
 * la animación (subir, resaltar) se hace multiplicando base y techo desde la pintura, sin tocar los datos.
 */
type Pieza = { forma: "circulo" | "rect"; dx: number; dy: number; r?: number; w?: number; h?: number; base: number; top: number; color: string };

export type Modelo = "sushi" | "maceta" | "local";

/** Exageración: los modelos son rótulos, no maquetas a escala. */
const S = 2.2;

const sushi = (marca: string): Pieza[] => {
  const rolls: [number, number][] = [[-14, -8], [14, -8], [0, 15]];
  return [
    { forma: "circulo", dx: 0, dy: 0, r: 33, base: 0, top: 3, color: marca }, // plato
    ...rolls.flatMap(([dx, dy]): Pieza[] => [
      { forma: "circulo", dx, dy, r: 12.5, base: 3, top: 27, color: "#1F1D1A" }, // alga
      { forma: "circulo", dx, dy, r: 11, base: 27, top: 29, color: "#F5F2EA" }, // arroz
      { forma: "circulo", dx, dy, r: 4.8, base: 29, top: 31.5, color: "#EE7C4E" }, // salmón
      { forma: "circulo", dx: dx + 5.5, dy: dy + 4, r: 2, base: 29, top: 30.5, color: "#6DAA4F" }, // palta
    ]),
  ];
};

const maceta = (marca: string): Pieza[] => [
  { forma: "circulo", dx: 0, dy: 0, r: 9, base: 0, top: 6, color: "#B8603A" },
  { forma: "circulo", dx: 0, dy: 0, r: 10.5, base: 6, top: 12, color: "#C46B42" },
  { forma: "circulo", dx: 0, dy: 0, r: 12, base: 12, top: 18, color: "#CC744A" },
  { forma: "circulo", dx: 0, dy: 0, r: 13.5, base: 18, top: 21.5, color: "#A9542F" }, // borde
  { forma: "circulo", dx: 0, dy: 0, r: 12, base: 21.5, top: 22.5, color: "#4A3426" }, // tierra
  { forma: "rect", dx: 0, dy: 0, w: 2.4, h: 2.4, base: 22.5, top: 44, color: "#3F7A3A" }, // tallo
  { forma: "circulo", dx: 6.5, dy: 0, r: 7, base: 29, top: 35, color: "#4E9B45" },
  { forma: "circulo", dx: -6, dy: 3, r: 7, base: 33, top: 39, color: marca },
  { forma: "circulo", dx: 0, dy: -6.5, r: 7, base: 37, top: 43, color: "#5BAA4E" },
  { forma: "circulo", dx: 1.5, dy: 2, r: 8, base: 42, top: 51, color: marca },
];

const local = (marca: string): Pieza[] => [
  { forma: "rect", dx: 0, dy: 0, w: 26, h: 20, base: 0, top: 22, color: "#F3F1EA" }, // cuerpo
  { forma: "rect", dx: 0, dy: -11.5, w: 28, h: 5, base: 12, top: 14.5, color: marca }, // toldo
  { forma: "rect", dx: 0, dy: -10.2, w: 8, h: 0.6, base: 0, top: 10, color: "#2B2A27" }, // puerta
  { forma: "rect", dx: 0, dy: 0, w: 28, h: 22, base: 22, top: 25, color: marca }, // techo
  { forma: "rect", dx: 0, dy: 0, w: 18, h: 13, base: 25, top: 27.5, color: marca },
];

export function modeloDe(l: LocalMapa): Modelo {
  if (l.id === "ensushi") return "sushi";
  if (l.id === "rollup") return "maceta";
  return "local";
}

function anillo(l: LocalMapa, p: Pieza): number[][] {
  const kLat = 1 / 111320;
  const kLng = 1 / (111320 * Math.cos((l.lat * Math.PI) / 180));
  const pt = (x: number, y: number) => [l.lng + (p.dx + x) * S * kLng, l.lat + (p.dy + y) * S * kLat];
  if (p.forma === "circulo") {
    const n = 28;
    return Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return pt(p.r! * Math.cos(a), p.r! * Math.sin(a));
    });
  }
  const w = p.w! / 2;
  const h = p.h! / 2;
  return [pt(-w, -h), pt(w, -h), pt(w, h), pt(-w, h), pt(-w, -h)];
}

/** Todas las piezas de todos los locales, listas para una fuente GeoJSON. */
export function piezasDelMapa(locales: LocalMapa[]): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = locales.flatMap((l, orden) => {
    const m = modeloDe(l);
    const piezas = m === "sushi" ? sushi(l.color) : m === "maceta" ? maceta(l.color) : local(l.color);
    return piezas.map((p) => ({
      type: "Feature" as const,
      properties: { id: l.id, orden, base: p.base * S, top: p.top * S, color: p.color },
      geometry: { type: "Polygon" as const, coordinates: [anillo(l, p)] },
    }));
  });
  return { type: "FeatureCollection", features };
}
