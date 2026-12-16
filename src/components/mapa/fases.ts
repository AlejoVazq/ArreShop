/**
 * El mapa sigue el sol real de Arrecifes: cuatro paletas, y entre una y otra se pasa de a poco.
 * La paleta se aplica al crear el estilo y, con el mapa abierto, cada minuto con setPaintProperty (sin recargar).
 */
export type Fase = "amanecer" | "dia" | "atardecer" | "noche";
const FASES: Fase[] = ["amanecer", "dia", "atardecer", "noche"];

export type Paleta = {
  manzana: string;
  calle: string;
  avenida: string;
  filete: string;
  tinta: string;
  tinta2: string;
  verdePlaza: string;
  agua: string;
  /** Borde del río y de las lagunas. */
  orilla: string;
  edificio: string;
  /** Copas de los árboles de la vereda. */
  arbol: string;
  luz: { color: string; intensidad: number };
  /** Opacidad del brillo de color bajo cada local afiliado (0 = sin brillo). */
  resplandor: number;
  /** Opacidad de la sombra de contacto bajo cada maqueta. */
  sombra: number;
  auto: string;
  /** Color de los faros de los autos y del alumbrado. */
  faro: string;
  /** Cuánto alumbran (0 = apagadas). */
  luces: number;
  /** Opacidad de las sombras de nubes. */
  nubes: number;
};

export const PALETAS: Record<Fase, Paleta> = {
  amanecer: {
    manzana: "#E6D9D2", calle: "#F8F1EC", avenida: "#FFF8F3", filete: "#CDBDB3", tinta: "#2A2230", tinta2: "#5E5260",
    verdePlaza: "#CBD3BC", agua: "#B9C4D6", orilla: "#98A6BE", arbol: "#A3B293", edificio: "#F0E6E0",
    luz: { color: "#FFC9A8", intensidad: 0.45 }, resplandor: 0.15, sombra: 0.26, auto: "#8A7E86", faro: "#FFE0A0", luces: 0.25, nubes: 0.07,
  },
  dia: {
    manzana: "#D9DED4", calle: "#F6F7F3", avenida: "#FFFFFF", filete: "#C3CABF", tinta: "#1D2A24", tinta2: "#4E5B53",
    verdePlaza: "#C5D6C3", agua: "#B7CAD3", orilla: "#92AEBB", arbol: "#9DB89A", edificio: "#ECEEE8",
    luz: { color: "#FFFFFF", intensidad: 0.5 }, resplandor: 0, sombra: 0.22, auto: "#7C8A82", faro: "#FFE0A0", luces: 0, nubes: 0.07,
  },
  atardecer: {
    manzana: "#E3CDB4", calle: "#F6E9DA", avenida: "#FFF3E4", filete: "#C9AE92", tinta: "#2B1F18", tinta2: "#6A5547",
    verdePlaza: "#C9C79F", agua: "#BFB7C2", orilla: "#A0949F", arbol: "#A5A775", edificio: "#EEDDC9",
    luz: { color: "#FFB070", intensidad: 0.45 }, resplandor: 0.3, sombra: 0.3, auto: "#7D6A5E", faro: "#FFE0A0", luces: 0.8, nubes: 0.07,
  },
  noche: {
    manzana: "#1F2A33", calle: "#2C3944", avenida: "#3A4855", filete: "#16202A", tinta: "#E6EBEF", tinta2: "#A7B3BD",
    verdePlaza: "#22352E", agua: "#1B3140", orilla: "#2E4D60", arbol: "#2D473B", edificio: "#26333D",
    luz: { color: "#9DB4FF", intensidad: 0.28 }, resplandor: 0.55, sombra: 0.35, auto: "#5D6E7C", faro: "#FFD98A", luces: 1, nubes: 0,
  },
};

const ZONA = "America/Argentina/Buenos_Aires";
const HORA = new Intl.DateTimeFormat("en-GB", { timeZone: ZONA, hour: "numeric", minute: "numeric", hourCycle: "h23" });
const LUGAR = { lat: -34.0675, lng: -60.1087, utc: -3 };
const RAD = Math.PI / 180;

/** Salida y puesta del sol en Arrecifes ese día, en horas locales (20.15 = 20:09). Error de un par de minutos. */
export function solDe(fecha: Date): { sale: number; pone: number } {
  const local = new Date(fecha.getTime() + LUGAR.utc * 3_600_000);
  const dia = Math.floor((local.getTime() - Date.UTC(local.getUTCFullYear(), 0, 0)) / 86_400_000);
  const b = (2 * Math.PI * (dia - 81)) / 364;
  const ecuacion = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b); // minutos
  const decl = 23.45 * RAD * Math.sin(b);
  const lat = LUGAR.lat * RAD;
  const arco = Math.acos((Math.sin(-0.833 * RAD) - Math.sin(lat) * Math.sin(decl)) / (Math.cos(lat) * Math.cos(decl)));
  const mediodia = 12 + LUGAR.utc - LUGAR.lng / 15 - ecuacion / 60;
  const medio = arco / RAD / 15;
  return { sale: mediodia - medio, pone: mediodia + medio };
}

function horaLocal(fecha: Date): number {
  const p = HORA.formatToParts(fecha);
  const n = (tipo: string) => Number(p.find((x) => x.type === tipo)?.value ?? 0);
  return n("hour") + n("minute") / 60;
}

/** ?hora=19:45 → 19.75; null si no es una hora válida. */
function horaForzada(v?: string | null): number | null {
  const r = /^(\d{1,2}):(\d{2})$/.exec(v ?? "");
  return r && Number(r[1]) < 24 && Number(r[2]) < 60 ? Number(r[1]) + Number(r[2]) / 60 : null;
}

/**
 * En qué punto del ciclo está el mapa: de una fase a la siguiente y cuánto avanzó (k de 0 a 1).
 * Sigue al sol de cada día: en diciembre anochece a las 20 y en junio a las 18.
 * `forzada` (de ?hora=) puede ser una fase ("noche") o una hora ("19:45").
 */
export function momentoDe(fecha: Date, forzada?: string | null): { desde: Fase; hasta: Fase; k: number } {
  if (forzada && (FASES as string[]).includes(forzada)) return { desde: forzada as Fase, hasta: forzada as Fase, k: 0 };
  const h = horaForzada(forzada) ?? horaLocal(fecha);
  const { sale, pone } = solDe(fecha);
  const hitos: [number, Fase][] = [
    [sale - 0.75, "noche"],
    [sale + 0.1, "amanecer"],
    [sale + 1.75, "dia"],
    [pone - 1.5, "dia"],
    [pone - 0.1, "atardecer"],
    [pone + 0.75, "noche"],
  ];
  for (let i = 1; i < hitos.length; i++) {
    const [a, desde] = hitos[i - 1];
    const [b, hasta] = hitos[i];
    if (h >= a && h < b) return { desde, hasta, k: (h - a) / (b - a) };
  }
  return { desde: "noche", hasta: "noche", k: 0 };
}

/** La fase más cercana a este momento (para lo que no se mezcla, como los rótulos). */
export function faseDe(fecha: Date, forzada?: string | null): Fase {
  const { desde, hasta, k } = momentoDe(fecha, forzada);
  return k < 0.5 ? desde : hasta;
}

const canales = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const numero = (a: number, b: number, k: number) => a + (b - a) * k;
const color = (a: string, b: string, k: number) => {
  const cb = canales(b);
  return `#${canales(a).map((v, i) => Math.round(numero(v, cb[i], k)).toString(16).padStart(2, "0")).join("")}`.toUpperCase();
};

export function contraste(a: string, b: string): number {
  const luz = (hex: string) => {
    const [r, g, az] = canales(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * az;
  };
  const [alta, baja] = [luz(a), luz(b)].sort((x, y) => y - x);
  return (alta + 0.05) / (baja + 0.05);
}

/** La primera tinta que se lee bien sobre el fondo; si ninguna llega, la que más contrasta. */
const legible = (fondo: string, tintas: string[]) =>
  tintas.find((t) => contraste(t, fondo) >= 4.5) ?? [...tintas].sort((a, b) => contraste(b, fondo) - contraste(a, fondo))[0];

/** Mezcla dos paletas. Las tintas no se mezclan: de oscura a clara pasarían por un gris ilegible. */
export function mezclar(a: Paleta, b: Paleta, k: number): Paleta {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const c = (clave: "manzana" | "calle" | "avenida" | "filete" | "verdePlaza" | "agua" | "orilla" | "edificio" | "arbol" | "auto" | "faro") => color(a[clave], b[clave], k);
  const n = (clave: "resplandor" | "sombra" | "luces" | "nubes") => numero(a[clave], b[clave], k);
  const [cerca, lejos] = k < 0.5 ? [a, b] : [b, a];
  const calle = c("calle");
  return {
    manzana: c("manzana"), calle, avenida: c("avenida"), filete: c("filete"),
    tinta: legible(calle, [cerca.tinta, lejos.tinta]),
    tinta2: legible(calle, [cerca.tinta2, lejos.tinta2, cerca.tinta, lejos.tinta]),
    verdePlaza: c("verdePlaza"), agua: c("agua"), orilla: c("orilla"), edificio: c("edificio"), arbol: c("arbol"),
    luz: { color: color(a.luz.color, b.luz.color, k), intensidad: numero(a.luz.intensidad, b.luz.intensidad, k) },
    resplandor: n("resplandor"), sombra: n("sombra"), auto: c("auto"), faro: c("faro"), luces: n("luces"), nubes: n("nubes"),
  };
}

/** La paleta exacta de este momento. */
export function paletaDe(fecha: Date, forzada?: string | null): Paleta {
  const { desde, hasta, k } = momentoDe(fecha, forzada);
  return mezclar(PALETAS[desde], PALETAS[hasta], k);
}

export const MAYORES = ["primary", "trunk", "motorway", "secondary"];

/** Color de cada calle según su clase (avenidas más claras). */
export const colorCalle = (p: Paleta) => ["match", ["get", "class"], MAYORES, p.avenida, p.calle] as unknown as string;

/** Lo que cambia de una fase a otra, capa por capa (mismas capas que estiloPlano). */
export function pinturaDe(p: Paleta): [capa: string, propiedad: string, valor: unknown][] {
  return [
    ["fondo", "background-color", p.manzana],
    ["verde", "fill-color", p.verdePlaza],
    ["cobertura", "fill-color", p.verdePlaza],
    ["uso-verde", "fill-color", p.verdePlaza],
    ["agua", "fill-color", p.agua],
    ["rio", "line-color", p.agua],
    ["orilla", "line-color", p.orilla],
    ["canchas", "line-color", p.calle],
    ["caminos", "line-color", p.filete],
    ["autodromo", "line-color", p.tinta2],
    ["arboles-izq", "line-color", p.arbol],
    ["arboles-der", "line-color", p.arbol],
    ["eje-avenidas", "line-color", p.filete],
    ["tren-durmientes", "line-color", p.tinta2],
    ["alumbrado-halo", "line-color", p.faro],
    ["alumbrado-halo", "line-opacity", p.luces * 0.22],
    ["alumbrado", "line-color", p.faro],
    ["alumbrado", "line-opacity", p.luces],
    ["nombres-agua", "text-color", p.tinta2],
    ["nombres-agua", "text-halo-color", p.calle],
    ["lugares", "text-color", p.tinta],
    ["lugares", "text-halo-color", p.calle],
    ["calles-filete", "line-color", p.filete],
    ["calles", "line-color", colorCalle(p)],
    ["tren", "line-color", p.tinta2],
    ["edificios-base", "fill-color", p.edificio],
    ["edificios-base", "fill-outline-color", p.filete],
    ["nombres-calle", "text-color", p.tinta2],
    ["nombres-calle", "text-halo-color", p.calle],
    ["pueblos", "text-color", p.tinta],
    ["pueblos", "text-halo-color", p.calle],
  ];
}
