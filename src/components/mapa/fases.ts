/**
 * El mapa sigue la hora real de Arrecifes: cuatro fases, cada una con su paleta.
 * La paleta se aplica al crear el estilo y, si la fase cambia con el mapa abierto, con setPaintProperty (sin recargar).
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
  edificio: string;
  luz: { color: string; intensidad: number };
  /** Opacidad del brillo de color bajo cada local afiliado (0 = sin brillo). */
  resplandor: number;
  /** Opacidad de la sombra de contacto bajo cada maqueta. */
  sombra: number;
  auto: string;
  /** Color de las luces de los autos; null = sin luces. */
  faro: string | null;
  nubes: boolean;
};

export const PALETAS: Record<Fase, Paleta> = {
  amanecer: {
    manzana: "#E6D9D2", calle: "#F8F1EC", avenida: "#FFF8F3", filete: "#CDBDB3", tinta: "#2A2230", tinta2: "#5E5260",
    verdePlaza: "#CBD3BC", agua: "#B9C4D6", edificio: "#F0E6E0",
    luz: { color: "#FFC9A8", intensidad: 0.45 }, resplandor: 0.15, sombra: 0.26, auto: "#8A7E86", faro: null, nubes: true,
  },
  dia: {
    manzana: "#D9DED4", calle: "#F6F7F3", avenida: "#FFFFFF", filete: "#C3CABF", tinta: "#1D2A24", tinta2: "#4E5B53",
    verdePlaza: "#C5D6C3", agua: "#B7CAD3", edificio: "#ECEEE8",
    luz: { color: "#FFFFFF", intensidad: 0.5 }, resplandor: 0, sombra: 0.22, auto: "#7C8A82", faro: null, nubes: true,
  },
  atardecer: {
    manzana: "#E3CDB4", calle: "#F6E9DA", avenida: "#FFF3E4", filete: "#C9AE92", tinta: "#2B1F18", tinta2: "#6A5547",
    verdePlaza: "#C9C79F", agua: "#BFB7C2", edificio: "#EEDDC9",
    luz: { color: "#FFB070", intensidad: 0.45 }, resplandor: 0.3, sombra: 0.3, auto: "#7D6A5E", faro: "#FFE0A0", nubes: true,
  },
  noche: {
    manzana: "#1F2A33", calle: "#2C3944", avenida: "#3A4855", filete: "#16202A", tinta: "#E6EBEF", tinta2: "#A7B3BD",
    verdePlaza: "#22352E", agua: "#1B3140", edificio: "#26333D",
    luz: { color: "#9DB4FF", intensidad: 0.28 }, resplandor: 0.55, sombra: 0.35, auto: "#5D6E7C", faro: "#FFD98A", nubes: false,
  },
};

const HORA = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Argentina/Buenos_Aires", hour: "numeric", minute: "numeric", hourCycle: "h23" });

/** Fase según la hora de Arrecifes; `forzada` (de ?hora=) manda si es una fase válida. */
export function faseDe(fecha: Date, forzada?: string | null): Fase {
  if (forzada && (FASES as string[]).includes(forzada)) return forzada as Fase;
  const p = HORA.formatToParts(fecha);
  const h = Number(p.find((x) => x.type === "hour")?.value ?? 12) + Number(p.find((x) => x.type === "minute")?.value ?? 0) / 60;
  if (h >= 6 && h < 8) return "amanecer";
  if (h >= 8 && h < 18) return "dia";
  if (h >= 18 && h < 20.5) return "atardecer";
  return "noche";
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
