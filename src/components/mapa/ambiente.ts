import type { LocalMapa } from "@/lib/mapa";
import { MAYORES } from "./fases";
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

/** Distancia del centro de la calle a la vereda, en metros (las calles van exageradas, como todo el plano). */
const aLaVereda = (clase: unknown) => (MAYORES.includes(clase as string) ? 12.5 : clase === "tertiary" ? 10 : 8);

/** Puntos en una grilla, para preguntar rápido si hay alguno cerca. */
function grilla(celda: number) {
  const celdas = new Map<string, { x: number; y: number; r: number }[]>();
  return {
    poner(x: number, y: number, r: number) {
      const k = `${Math.floor(x / celda)},${Math.floor(y / celda)}`;
      const c = celdas.get(k);
      if (c) c.push({ x, y, r });
      else celdas.set(k, [{ x, y, r }]);
    },
    /** ¿Hay un punto a menos de su propio radio r? (r no puede pasar el tamaño de la celda) */
    ocupado(x: number, y: number) {
      const cx = Math.floor(x / celda);
      const cy = Math.floor(y / celda);
      for (let i = cx - 1; i <= cx + 1; i++)
        for (let j = cy - 1; j <= cy + 1; j++)
          for (const p of celdas.get(`${i},${j}`) ?? []) if (Math.hypot(p.x - x, p.y - y) < p.r) return true;
      return false;
    },
  };
}

type Anillo = { x: number; y: number }[];
/** Par-impar sobre todos los anillos: los huecos quedan afuera solos. */
function adentro(x: number, y: number, anillos: Anillo[]): boolean {
  let si = false;
  for (const r of anillos)
    for (let i = 0, j = r.length - 1; i < r.length; j = i++)
      if (r[i].y > y !== r[j].y > y && x < ((r[j].x - r[i].x) * (y - r[i].y)) / (r[j].y - r[i].y) + r[i].x) si = !si;
  return si;
}

const ENTRE_LUCES = 50;
const ENTRE_ARBOLES = 24;
const GRILLA_PLAZA = 17;

/**
 * Árboles y alumbrado con posición fija en el terreno. Las teselas llegan de a poco (y repiten calles en los bordes):
 * `sumar` solo agrega lo que falta y nunca mueve lo que ya está, así al acercar o alejar nada se corre.
 */
export function crearPlantacion(zona: Zona) {
  const arboles: LngLat[] = [];
  const luces: LngLat[] = [];
  const gArboles = grilla(16);
  const gLuces = grilla(32);
  const gCalles = grilla(13);
  const aMetros = (c: number[]) => delta(zona.centro, [c[0], c[1]]);
  const enZona = (x: number, y: number) => Math.hypot(x, y) <= zona.radio;
  /** Un punto de la calle cada 6 m, para no plantar nada sobre el asfalto de una transversal. */
  const asfalto = new Set<string>();

  const plantar = (lista: LngLat[], g: ReturnType<typeof grilla>, x: number, y: number, aire: number) => {
    if (!enZona(x, y) || gCalles.ocupado(x, y) || g.ocupado(x, y)) return;
    g.poner(x, y, aire);
    const m = M_LAT * Math.cos((zona.centro[1] * Math.PI) / 180);
    lista.push([zona.centro[0] + x / m, zona.centro[1] + y / M_LAT]);
  };
  /** Camina la línea y avisa cada `paso` metros, con la dirección del tramo. */
  const caminar = (linea: Anillo, paso: number, en: (x: number, y: number, ux: number, uy: number, n: number) => void) => {
    let falta = paso / 2;
    let n = 0;
    for (let i = 1; i < linea.length; i++) {
      const a = linea[i - 1];
      const b = linea[i];
      const largo = Math.hypot(b.x - a.x, b.y - a.y);
      if (!largo) continue;
      const ux = (b.x - a.x) / largo;
      const uy = (b.y - a.y) / largo;
      let d = falta;
      for (; d <= largo; d += paso) en(a.x + ux * d, a.y + uy * d, ux, uy, n++);
      falta = d - largo;
    }
  };

  return {
    arboles,
    luces,
    /** Devuelve true si agregó algo. */
    sumar(calles: GeoJSON.Feature[], verdes: GeoJSON.Feature[]): boolean {
      const antes = arboles.length + luces.length;
      const lineas = calles.flatMap((f) => {
        const g = f.geometry;
        const partes = g?.type === "LineString" ? [g.coordinates] : g?.type === "MultiLineString" ? g.coordinates : [];
        return partes.map((p) => ({ linea: p.map(aMetros), vereda: aLaVereda(f.properties?.class) }));
      });
      for (const { linea, vereda } of lineas)
        caminar(linea, 6, (x, y) => {
          const k = `${Math.round(x / 2)},${Math.round(y / 2)}`;
          if (asfalto.has(k) || !enZona(x, y)) return;
          asfalto.add(k);
          gCalles.poner(x, y, vereda * 0.8);
        });
      for (const { linea, vereda } of lineas) {
        caminar(linea, ENTRE_LUCES, (x, y, ux, uy, n) => {
          const l = n % 2 ? vereda : -vereda;
          plantar(luces, gLuces, x - uy * l, y + ux * l, 31);
        });
        caminar(linea, ENTRE_ARBOLES, (x, y, ux, uy, n) => {
          const l = n % 2 ? -vereda : vereda;
          plantar(arboles, gArboles, x - uy * l, y + ux * l, 13);
        });
      }
      // Plazas y montes: una grilla fija con un corrimiento propio de cada casillero, para que no parezca una huerta.
      for (const f of verdes) {
        const g = f.geometry;
        const poligonos = g?.type === "Polygon" ? [g.coordinates] : g?.type === "MultiPolygon" ? g.coordinates : [];
        for (const p of poligonos) {
          const anillos = p.map((r) => r.map(aMetros));
          const xs = anillos[0].map((c) => c.x);
          const ys = anillos[0].map((c) => c.y);
          const lim = (v: number) => Math.max(-zona.radio, Math.min(zona.radio, v));
          for (let i = Math.floor(lim(Math.min(...xs)) / GRILLA_PLAZA); i <= lim(Math.max(...xs)) / GRILLA_PLAZA; i++)
            for (let j = Math.floor(lim(Math.min(...ys)) / GRILLA_PLAZA); j <= lim(Math.max(...ys)) / GRILLA_PLAZA; j++) {
              const azar = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
              const x = (i + 0.25 + azar * 0.5) * GRILLA_PLAZA;
              const y = (j + 0.25 + ((azar * 7) % 1) * 0.5) * GRILLA_PLAZA;
              if (adentro(x, y, anillos)) plantar(arboles, gArboles, x, y, 8);
            }
        }
      }
      return arboles.length + luces.length > antes;
    },
  };
}

export const puntos = (coordinates: LngLat[]): GeoJSON.Feature => ({ type: "Feature", properties: {}, geometry: { type: "MultiPoint", coordinates } });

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
