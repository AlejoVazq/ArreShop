import { isColorOption, isSizeOption, normalizeValue, sortSizes } from "./domain/colors";

type P = { options: { name: string }[]; variants: { optionValues: string[]; stock: number | null }[] };
/** Valores ya normalizados (normalizeValue). */
export type VariantFilter = { size?: string; color?: string };
export type Facet = { key: string; label: string };

const indexes = (p: P) => ({ size: p.options.findIndex((o) => isSizeOption(o.name)), color: p.options.findIndex((o) => isColorOption(o.name)) });
const inStock = (v: { stock: number | null }) => v.stock === null || v.stock > 0;

/** Talles y colores con stock de una lista de productos, sin repetir los que están escritos distinto. */
export function variantFacets(products: P[]): { sizes: Facet[]; colors: Facet[] } {
  const sizes = new Map<string, string>(), colors = new Map<string, string>();
  const put = (m: Map<string, string>, v: string | undefined) => { if (v?.trim() && !m.has(normalizeValue(v))) m.set(normalizeValue(v), v.trim()); };
  for (const p of products) {
    const i = indexes(p);
    for (const v of p.variants.filter(inStock)) {
      if (i.size >= 0) put(sizes, v.optionValues[i.size]);
      if (i.color >= 0) put(colors, v.optionValues[i.color]);
    }
  }
  return {
    sizes: sortSizes([...sizes.values()]).map((label) => ({ key: normalizeValue(label), label })),
    colors: [...colors].map(([key, label]) => ({ key, label })).sort((a, b) => a.label.localeCompare(b.label, "es")),
  };
}

/** Una misma variante con stock tiene que cumplir el talle y el color. */
export function matchesVariant(p: P, f: VariantFilter): boolean {
  if (!f.size && !f.color) return true;
  const i = indexes(p);
  const ok = (idx: number, want: string | undefined, values: string[]) => !want || (idx >= 0 && normalizeValue(values[idx] ?? "") === want);
  return p.variants.some((v) => inStock(v) && ok(i.size, f.size, v.optionValues) && ok(i.color, f.color, v.optionValues));
}
