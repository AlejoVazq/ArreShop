import type { LocalMapa } from "@/lib/mapa";
import { modeloDe, type Modelo } from "./modelos";

/**
 * Lo que le da vida al plano sin levantarlo: autos que recorren calles reales, sombras de nubes,
 * sombra de contacto bajo cada maqueta y un borde que funde el pueblo con el fondo (como un tablero).
 * Todo es plano (line, circle, fill); en 3D solo van los afiliados. Funciones puras: el mapa las llama en su bucle.
 */
type LngLat = [number, number];
export type Ruta = { puntos: LngLat[]; largo: number /* metros */ };

const M_LAT = 111320;
const mLng = (lat: number) => M_LAT * Math.cos((lat * Math.PI) / 180);
/** Desplaza un punto x metros al este e y metros al norte. */
const mover = ([lng, lat]: LngLat, x: number, y: number): LngLat => [lng + x / mLng(lat), lat + y / M_LAT];
/** Diferencia en metros (este, norte) de a hacia b. */
const delta = (a: LngLat, b: LngLat) => ({ x: (b[0] - a[0]) * mLng(a[1]), y: (b[1] - a[1]) * M_LAT });
const dist = (a: LngLat, b: LngLat) => Math.hypot(delta(a, b).x, delta(a, b).y);

export type Zona = { centro: LngLat; radio: number /* metros */ };

/** Parte una línea en los tramos que caen dentro de la zona (la densifica cada 20 m para cortar en el borde). */
function dentroDe(puntos: LngLat[], z: Zona): LngLat[][] {
  const tramos: LngLat[][] = [];
  let actual: LngLat[] = [];
  const cerrar = () => {
    if (actual.length > 1) tramos.push(actual);
    actual = [];
  };
  for (let i = 1; i < puntos.length; i++) {
    const a = puntos[i - 1];
    const b = puntos[i];
    const n = Math.max(1, Math.ceil(dist(a, b) / 20));
    for (let k = i === 1 ? 0 : 1; k <= n; k++) {
      const p: LngLat = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n];
      if (dist(p, z.centro) <= z.radio) actual.push(p);
      else cerrar();
    }
  }
  cerrar();
  return tramos;
}

/** Recorridos para los autos, a partir de las calles de las teselas (con zona, solo lo que cae dentro del pueblo). */
export function rutasDesde(lineas: GeoJSON.Feature[], max = 12, zona?: Zona): Ruta[] {
  const vistas = new Set<string>();
  const rutas: Ruta[] = [];
  for (const f of lineas) {
    const g = f.geometry;
    const tramos = g?.type === "LineString" ? [g.coordinates] : g?.type === "MultiLineString" ? g.coordinates : [];
    for (const t of tramos) {
      if (t.length < 2) continue;
      const linea = t.map((c) => [c[0], c[1]] as LngLat);
      for (const puntos of zona ? dentroDe(linea, zona) : [linea]) {
        const clave = `${puntos[0].map((n) => n.toFixed(5))}|${puntos.at(-1)!.map((n) => n.toFixed(5))}`;
        if (vistas.has(clave)) continue;
        vistas.add(clave);
        let largo = 0;
        for (let i = 1; i < puntos.length; i++) largo += dist(puntos[i - 1], puntos[i]);
        if (largo >= 120) rutas.push({ puntos, largo });
      }
    }
  }
  return rutas.sort((a, b) => b.largo - a.largo).slice(0, max);
}

/** Posición a `d` metros de recorrido: va hasta el final y vuelve. rumbo en grados (0 norte, 90 este). */
export function puntoEn(r: Ruta, d: number): { lng: number; lat: number; rumbo: number } {
  const ciclo = 2 * r.largo;
  let s = ((d % ciclo) + ciclo) % ciclo;
  const vuelta = s > r.largo;
  if (vuelta) s = ciclo - s;
  for (let i = 1; i < r.puntos.length; i++) {
    const a = r.puntos[i - 1];
    const b = r.puntos[i];
    const tramo = dist(a, b);
    if (s <= tramo || i === r.puntos.length - 1) {
      const k = tramo ? Math.min(1, s / tramo) : 0;
      const { x, y } = delta(a, b);
      const rumbo = ((Math.atan2(x, y) * 180) / Math.PI + (vuelta ? 180 : 0) + 360) % 360;
      return { lng: a[0] + (b[0] - a[0]) * k, lat: a[1] + (b[1] - a[1]) * k, rumbo };
    }
    s -= tramo;
  }
  const [lng, lat] = r.puntos[0];
  return { lng, lat, rumbo: 0 };
}

const LARGO_AUTO = 16; // exagerado, como las maquetas: a escala real no se ven

/** Un auto por ruta: un trazo de 16 m (LineString) y su punta delantera (Point, para el faro). */
export function autos(rutas: Ruta[], t: number): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = rutas.flatMap((r, i) => {
    const velocidad = 7 + ((i * 3) % 5); // 7 a 11 m/s
    const p = puntoEn(r, ((i * 173) % r.largo) + velocidad * t);
    const a = (p.rumbo * Math.PI) / 180;
    const frente: LngLat = [p.lng, p.lat];
    const cola = mover(frente, -Math.sin(a) * LARGO_AUTO, -Math.cos(a) * LARGO_AUTO);
    return [
      { type: "Feature", properties: { i }, geometry: { type: "LineString", coordinates: [cola, frente] } },
      { type: "Feature", properties: { i }, geometry: { type: "Point", coordinates: frente } },
    ];
  });
  return { type: "FeatureCollection", features };
}

const LADO = 2500;
const envolver = (v: number) => ((((v + LADO) % (2 * LADO)) + 2 * LADO) % (2 * LADO)) - LADO;
const RADIOS_NUBE = [220, 300, 180, 260];

/** Cuatro sombras de nubes que cruzan el pueblo hacia el noreste (~6 m/s) y vuelven a entrar por el otro lado. */
export function nubes(t: number, centro: LngLat): GeoJSON.FeatureCollection {
  const paso = 6 / Math.SQRT2;
  return {
    type: "FeatureCollection",
    features: RADIOS_NUBE.map((r, i) => {
      const x = envolver(i * 1300 - 2000 + paso * t);
      const y = envolver(((i * 1717) % 5000) - 2500 + paso * t);
      return { type: "Feature", properties: { r }, geometry: { type: "Point", coordinates: mover(centro, x, y) } };
    }),
  };
}

/** Radio de cada modelo en sus unidades (ver modelos.ts), para la sombra de contacto. */
const RADIO_MODELO: Record<Modelo, number> = { sushi: 33, maceta: 14, barberia: 30, local: 17 };
const S = 2.2; // misma exageración que modelos.ts

export function sombras(locales: LocalMapa[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: locales.map((l) => ({
      type: "Feature",
      properties: { id: l.id, color: l.color, r: RADIO_MODELO[modeloDe(l)] * S },
      geometry: { type: "Point", coordinates: [l.lng, l.lat] },
    })),
  };
}

const ANILLOS = [
  { radio: 2600, opacidad: 0.25 },
  { radio: 3100, opacidad: 0.5 },
  { radio: 3600, opacidad: 0.75 },
  { radio: 4100, opacidad: 1 },
];

/** El mundo menos un círculo alrededor del pueblo, cuatro veces: el plano se funde con el fondo hacia afuera. */
export function bordeTablero(centro: LngLat): GeoJSON.FeatureCollection {
  const mundo: LngLat[] = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
  return {
    type: "FeatureCollection",
    features: ANILLOS.map(({ radio, opacidad }) => {
      const hueco = Array.from({ length: 65 }, (_, i) => {
        const a = (-i / 64) * Math.PI * 2;
        return mover(centro, Math.cos(a) * radio, Math.sin(a) * radio);
      });
      return { type: "Feature", properties: { opacidad }, geometry: { type: "Polygon", coordinates: [mundo, hueco] } };
    }),
  };
}

/**
 * Copas vistas desde arriba para plazas y montes: un mosaico transparente que se repite (fill-pattern).
 * Es un oscurecido suave, así sirve para las cuatro paletas sin regenerarlo.
 */
export function mosaicoArboles(lado = 64): { width: number; height: number; data: Uint8Array } {
  const data = new Uint8Array(lado * lado * 4);
  const copas = [[12, 14, 8], [40, 8, 6], [54, 32, 8], [28, 36, 9], [8, 50, 6], [46, 54, 7]].map((c) => c.map((v) => (v * lado) / 64));
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      let alfa = 0;
      for (const [cx, cy, r] of copas) {
        // Distancia con vuelta: el mosaico empalma sin costuras.
        const dx = Math.min(Math.abs(x - cx), lado - Math.abs(x - cx));
        const dy = Math.min(Math.abs(y - cy), lado - Math.abs(y - cy));
        alfa = Math.max(alfa, Math.min(1, Math.max(0, r - Math.hypot(dx, dy) + 0.5)));
      }
      data.set([30, 62, 40, Math.round(alfa * 70)], (y * lado + x) * 4);
    }
  }
  return { width: lado, height: lado, data };
}

/** circle-radius en metros reales: píxeles por metro a cada zoom (teselas de 512). */
export function metrosAPixeles(metros: unknown, lat: number): number {
  const ppm = (z: number) => (512 * 2 ** z) / (40075016.686 * Math.cos((lat * Math.PI) / 180));
  return ["interpolate", ["exponential", 2], ["zoom"], 10, ["*", metros, ppm(10)], 20, ["*", metros, ppm(20)]] as unknown as number;
}

/** Parada i del recorrido de la vitrina: qué local y con qué rumbo de cámara. */
export function paradaDelRecorrido(i: number, n: number, rumboInicial: number): { indice: number; bearing: number } | null {
  if (n === 0) return null;
  return { indice: i % n, bearing: rumboInicial + 40 * i };
}
