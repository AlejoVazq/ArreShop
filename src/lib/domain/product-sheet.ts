import { parseARS } from "./money";
import { slugify } from "./slug";

/** Columnas de la planilla de productos, en orden. */
export const COLUMNS = [
  "ID", "Nombre", "Descripción", "Categoría", "Precio", "Precio anterior", "Opción 1", "Valor 1", "Opción 2", "Valor 2", "Opción 3", "Valor 3",
  "Precio de la variante", "Stock", "Código (SKU)", "Código de barras", "Visible", "Destacado", "Peso (g)",
] as const;
export type Column = (typeof COLUMNS)[number];
export const MAX_PRODUCTS = 1000;

/** undefined = la planilla no trae esa columna: no se toca. */
export type SheetVariant = { values: string[]; price?: number | null; stock?: number | null; sku?: string | null; barcode?: string | null; line: number };
export type SheetProduct = {
  line: number; id: string | null; name: string; price: number | null;
  description?: string | null; category?: string | null; comparePrice?: number | null; published?: boolean; featured?: boolean; weightGrams?: number | null;
  options: { name: string; values: string[] }[]; variants: SheetVariant[]; error: string | null;
};

const key = (s: string) => slugify(s);
const yes = (s: string) => !/^(no|n|0|false|oculto)$/i.test(s.trim());

/** Agrupa los renglones en productos: un renglón por variante, seguidos y con el mismo ID o nombre. */
export function readSheet(rows: string[][]): { error: string } | { products: SheetProduct[] } {
  if (rows.length < 2) return { error: "La planilla no tiene productos. La primera fila son los títulos y después va un producto por renglón." };
  const head = rows[0].map(key);
  const at = new Map(COLUMNS.map((c) => [c, head.indexOf(key(c))] as const));
  const has = (c: Column) => at.get(c)! >= 0;
  if (!has("Nombre") || !has("Precio")) return { error: "Faltan las columnas Nombre y Precio. Bajá la planilla de ejemplo y usá esos títulos." };

  const products: SheetProduct[] = [];
  for (const [i, r] of rows.slice(1).entries()) {
    const line = i + 2;
    const get = (c: Column) => (has(c) ? (r[at.get(c)!] ?? "").trim() : "");
    const id = get("ID") || null, name = get("Nombre");
    const prev = products[products.length - 1];
    const same = !!prev && (id ? prev.id === id : !prev.id && (name === "" || name === prev.name));
    const fail = (p: SheetProduct, msg: string) => { p.error ??= `Renglón ${line}: ${msg}`; };

    const num = (c: Column, p: SheetProduct) => {
      const raw = get(c);
      if (raw === "") return null;
      const n = parseARS(raw);
      if (n === null || n < 0) { fail(p, `"${raw}" no es un precio válido en ${c}`); return null; }
      return n;
    };
    const int = (c: Column, p: SheetProduct) => {
      const raw = get(c);
      if (raw === "") return null;
      if (!/^\d{1,7}$/.test(raw)) { fail(p, `"${raw}" no es un número entero en ${c}`); return null; }
      return Number(raw);
    };

    let p: SheetProduct;
    if (same) p = prev;
    else {
      p = { line, id, name, price: null, options: [], variants: [], error: null };
      products.push(p);
      if (name.length < 2) fail(p, "falta el nombre");
      p.price = num("Precio", p);
      if (p.price === null) fail(p, "falta el precio");
      if (has("Descripción")) p.description = get("Descripción") || null;
      if (has("Categoría")) p.category = get("Categoría") || null;
      if (has("Precio anterior")) p.comparePrice = num("Precio anterior", p);
      if (has("Visible")) p.published = yes(get("Visible"));
      if (has("Destacado")) p.featured = get("Destacado") !== "" && yes(get("Destacado"));
      if (has("Peso (g)")) p.weightGrams = int("Peso (g)", p);
      for (const n of [1, 2, 3] as const) {
        const o = get(`Opción ${n}`);
        if (o) p.options.push({ name: o, values: [] });
      }
    }
    const values = p.options.map((o, n) => {
      const v = get(`Valor ${(n + 1) as 1 | 2 | 3}`);
      if (!v) fail(p, `falta el valor de ${o.name}`);
      else if (!o.values.includes(v)) o.values.push(v);
      return v;
    });
    if (p.variants.some((v) => v.values.join("|") === values.join("|"))) fail(p, p.options.length ? "la variante está repetida" : "el producto está repetido");
    p.variants.push({
      values, line,
      ...(has("Precio de la variante") ? { price: num("Precio de la variante", p) } : {}),
      ...(has("Stock") ? { stock: int("Stock", p) } : {}),
      ...(has("Código (SKU)") ? { sku: get("Código (SKU)") || null } : {}),
      ...(has("Código de barras") ? { barcode: get("Código de barras") || null } : {}),
    });
  }
  if (products.length > MAX_PRODUCTS) return { error: `La planilla tiene ${products.length} productos y el máximo por vez es ${MAX_PRODUCTS}. Partila en dos.` };
  return { products };
}
