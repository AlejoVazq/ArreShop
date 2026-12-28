/** Colores y talles escritos a mano por el comercio: se comparan sin tildes, mayúsculas ni espacios de más. */
export function normalizeValue(s: string): string {
  return s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();
}

const HEX: Record<string, string> = {
  negro: "#151515", blanco: "#ffffff", crudo: "#e9dfca", natural: "#e9dfca", hueso: "#eee7d8", beige: "#d8c4a0", arena: "#d6c3a1", camel: "#b98b56",
  gris: "#a3a5a8", "gris melange": "#b9bbbd", "gris claro": "#cfd1d3", "gris oscuro": "#55585c", grafito: "#3f4347", plateado: "#c5c8cc",
  marron: "#6b4429", chocolate: "#4a2c1d", suela: "#a8652f", tostado: "#b07a45", dorado: "#c9a227",
  azul: "#2453a6", "azul marino": "#1f2a44", marino: "#1f2a44", "azul francia": "#1d4fd8", celeste: "#8ec5ea", turquesa: "#2bb5b0", petroleo: "#1f4e5a",
  verde: "#2f7d4f", "verde militar": "#555b35", militar: "#555b35", oliva: "#6b6b35", "verde agua": "#a5d6c6", menta: "#a9dcc3",
  rojo: "#c62828", bordo: "#6d1f2f", vino: "#6d1f2f", rosa: "#f0a6ba", "rosa viejo": "#c58b8b", fucsia: "#d81b72", coral: "#f27360", naranja: "#f07a24",
  amarillo: "#f3c922", mostaza: "#c9962b", violeta: "#6a3fa0", lila: "#b9a1dc", lavanda: "#c3b5e3",
};

/** Muestra de un color por su nombre. "Azul marino" es exacto; "Verde con rayas" toma el primer color conocido; desconocido, null. */
export function colorHex(name: string): string | null {
  const n = normalizeValue(name);
  if (HEX[n]) return HEX[n];
  const words = n.split(" ");
  return HEX[words.slice(0, 2).join(" ")] ?? HEX[words[0]] ?? null;
}

export const isColorOption = (name: string) => /^color(es)?\b/.test(normalizeValue(name));
export const isSizeOption = (name: string) => /^(talles?|tallas?|numeros?)\b/.test(normalizeValue(name));

const LETTERS = ["xxxs", "xxs", "xs", "s", "m", "l", "xl", "xxl", "xxxl", "xxxxl", "xxxxxl"];
function sizeRank(v: string): [number, number] {
  const n = normalizeValue(v).replace(/^(\d)xl$/, (_, d) => "x".repeat(Number(d)) + "l");
  const i = LETTERS.indexOf(n);
  if (i >= 0) return [0, i];
  const num = parseFloat(n.replace(",", "."));
  return Number.isFinite(num) ? [1, num] : [2, 0];
}
/** S, M, L… después los números y al final el resto (p. ej. "Único"), en el orden en que venían. */
export function sortSizes(values: string[]): string[] {
  return values.map((v, i) => ({ v, i, r: sizeRank(v) })).sort((a, b) => a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.i - b.i).map((x) => x.v);
}

type Img = { url: string; color?: string | null };
/** Índice de la foto de un color; -1 si ninguna lo tiene. */
export function imageIndexForColor(images: Img[], color: string | null): number {
  if (!color) return -1;
  const c = normalizeValue(color);
  return images.findIndex((i) => !!i.color && normalizeValue(i.color) === c);
}
export function imageForColor(images: Img[], color: string | null): string | null {
  return images[Math.max(0, imageIndexForColor(images, color))]?.url ?? null;
}
/** Foto de una variante: la de su color si hay, o la portada del producto. */
export function variantImage(images: Img[], options: { name: string }[], optionValues: string[]): string | null {
  const i = options.findIndex((o) => isColorOption(o.name));
  return imageForColor(images, i >= 0 ? (optionValues[i] ?? null) : null);
}
