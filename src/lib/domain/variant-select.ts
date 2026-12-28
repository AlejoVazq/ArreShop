import { isSizeOption, normalizeValue } from "./colors";

export type Selection = (string | null)[];
type Opt = { name: string; values: string[] };
type Var = { optionValues: string[]; stock: number | null };
const inStock = (v: Var) => v.stock === null || v.stock > 0;

/** Qué viene elegido al abrir un producto. El talle nunca se adivina si hay más de uno; el resto, la primera variante con stock. */
export function initialSelection(options: Opt[], variants: Var[]): Selection {
  const first = variants.find(inStock) ?? variants[0];
  return options.map((o, i) => (isSizeOption(o.name) && o.values.length > 1 ? null : (first?.optionValues[i] ?? o.values[0] ?? null)));
}

/** Nombre de la primera opción que falta elegir. */
export function missingOption(options: Opt[], sel: Selection): string | null {
  return options.find((_, i) => !sel[i])?.name ?? null;
}

export function findVariant<V extends Var>(options: Opt[], variants: V[], sel: Selection): V | null {
  if (!options.length) return variants[0] ?? null;
  return variants.find((v) => options.every((_, i) => v.optionValues[i] === sel[i])) ?? null;
}

/** ¿Hay stock de ese valor con lo demás que ya se eligió? */
export function isAvailable(variants: Var[], sel: Selection, optIdx: number, value: string): boolean {
  return variants.some((v) => v.optionValues[optIdx] === value && sel.every((s, j) => j === optIdx || s === null || v.optionValues[j] === s) && inStock(v));
}

/** "Elegí un talle", "Elegí una talla", "Elegí un color". */
export function askFor(optionName: string): string {
  const word = normalizeValue(optionName).split(" ")[0];
  const shown = optionName.trim().split(/\s+/)[0].toLowerCase();
  return `Elegí ${/^(talla|medida|manga|tela|opcion)/.test(word) ? "una" : "un"} ${shown}`;
}
