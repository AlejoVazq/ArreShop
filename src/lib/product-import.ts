import "server-only";
import { db } from "./db";
import { centsToInput } from "./domain/money";
import { normalizeValue } from "./domain/colors";
import { toCsv } from "./domain/csv";
import { COLUMNS, type SheetProduct } from "./domain/product-sheet";
import { slugify } from "./domain/slug";
import { saveProduct, type ProductPayload } from "./products";

type StoreRef = Parameters<typeof saveProduct>[0];
export type ImportRow = { line: number; name: string; action: "new" | "update" | "error"; message: string };

const loadProducts = (storeId: string) =>
  db.product.findMany({
    where: { storeId },
    orderBy: [{ name: "asc" }, { id: "asc" }],
    include: { category: { select: { name: true } }, images: { orderBy: { sortOrder: "asc" } }, options: { orderBy: { sortOrder: "asc" } }, variants: { orderBy: { title: "asc" } }, bundleItems: { select: { variantId: true, qty: true } } },
  });
type Existing = Awaited<ReturnType<typeof loadProducts>>[number];

export async function exportProducts(storeId: string): Promise<string> {
  const products = await loadProducts(storeId);
  const rows: (string | number | null)[][] = [[...COLUMNS]];
  for (const p of products)
    for (const v of p.variants)
      rows.push([
        p.id, p.name, p.description, p.category?.name ?? "", centsToInput(p.price), centsToInput(p.comparePrice),
        ...[0, 1, 2].flatMap((i) => [p.options[i]?.name ?? "", p.options[i] ? (v.optionValues[i] ?? "") : ""]),
        centsToInput(v.price), v.stock, v.sku, v.barcode, p.published ? "Sí" : "No", p.featured ? "Sí" : "No", p.weightGrams,
      ]);
  return toCsv(rows);
}

/** Con qué producto de la tienda se corresponde: por ID y, si no trae, por nombre (solo si hay uno). */
function matcher(all: Existing[]) {
  const byId = new Map(all.map((p) => [p.id, p]));
  const byName = new Map<string, Existing[]>();
  for (const p of all) byName.set(normalizeValue(p.name), [...(byName.get(normalizeValue(p.name)) ?? []), p]);
  return (s: SheetProduct): Existing | null | { error: string } => {
    if (s.id) return byId.get(s.id) ?? { error: "ese ID no es de un producto tuyo. Dejá el ID vacío para crear uno nuevo" };
    const same = byName.get(normalizeValue(s.name)) ?? [];
    if (same.length > 1) return { error: "tenés más de un producto con ese nombre. Usá la planilla exportada, que trae el ID" };
    return same[0] ?? null;
  };
}

function problem(s: SheetProduct, e: Existing | null): string | null {
  if (!e) return null;
  const a = e.options.map((o) => normalizeValue(o.name)).join("|"), b = s.options.map((o) => normalizeValue(o.name)).join("|");
  return a === b ? null : "las opciones no coinciden con las del producto. Cambialas desde su ficha";
}

/** Revisa la planilla sin guardar nada. */
export async function previewImport(store: StoreRef, sheet: SheetProduct[]): Promise<ImportRow[]> {
  const find = matcher(await loadProducts(store.id));
  const seen = new Set<string>();
  return sheet.map((s) => {
    const row = (action: ImportRow["action"], message: string): ImportRow => ({ line: s.line, name: s.name || "(sin nombre)", action, message });
    if (s.error) return row("error", s.error);
    const e = find(s);
    if (e && "error" in e) return row("error", `Renglón ${s.line}: ${e.error}`);
    const id = e ? e.id : normalizeValue(s.name);
    if (seen.has(id)) return row("error", `Renglón ${s.line}: el producto aparece dos veces en la planilla`);
    seen.add(id);
    const bad = problem(s, e);
    if (bad) return row("error", `Renglón ${s.line}: ${bad}`);
    return e ? row("update", "Se actualiza") : row("new", "Se crea");
  });
}

/** Guarda producto por producto con las mismas reglas que el formulario. Un error en uno no frena a los demás. */
export async function runImport(store: StoreRef, sheet: SheetProduct[], opts: { stock: boolean }): Promise<ImportRow[]> {
  const plan = await previewImport(store, sheet);
  const find = matcher(await loadProducts(store.id));
  const cats = new Map((await db.category.findMany({ where: { storeId: store.id }, select: { id: true, name: true } })).map((c) => [normalizeValue(c.name), c.id]));
  const categoryId = async (name: string): Promise<string> => {
    const k = normalizeValue(name);
    if (!cats.has(k)) {
      const slug = slugify(name) || "categoria";
      const c = await db.category.upsert({ where: { storeId_slug: { storeId: store.id, slug } }, update: {}, create: { storeId: store.id, name, slug, sortOrder: cats.size } });
      cats.set(k, c.id);
    }
    return cats.get(k)!;
  };
  const same = (a: string[], b: string[]) => a.map(normalizeValue).join("|") === b.map(normalizeValue).join("|");

  const out: ImportRow[] = [];
  for (const [i, s] of sheet.entries()) {
    const step = plan[i];
    if (step.action === "error") { out.push(step); continue; }
    const e = find(s) as Existing | null;
    try {
      // Las variantes que no vienen en la planilla quedan como están.
      const rest = (e?.variants ?? []).filter((v) => !s.variants.some((x) => same(x.values, v.optionValues)));
      const options = s.options.map((o, n) => {
        const had = e?.options[n]?.values ?? [];
        return { name: e?.options[n]?.name ?? o.name, values: [...had, ...o.values.filter((v) => !had.some((h) => normalizeValue(h) === normalizeValue(v)))] };
      });
      const payload: ProductPayload = {
        name: s.name, price: s.price!, description: s.description === undefined ? (e?.description ?? null) : s.description,
        comparePrice: s.comparePrice === undefined ? (e?.comparePrice ?? null) : s.comparePrice,
        categoryId: s.category === undefined ? (e?.categoryId ?? null) : s.category ? await categoryId(s.category) : null,
        published: s.published ?? e?.published ?? true, featured: s.featured ?? e?.featured ?? false,
        images: e?.images.map((x) => ({ url: x.url, color: x.color })) ?? [], sizeChartId: e?.sizeChartId ?? null, options,
        variants: [
          ...s.variants.map((x) => {
            const v = e?.variants.find((y) => same(y.optionValues, x.values));
            // Al actualizar, el stock solo se toca si el comercio lo pidió: la planilla puede ser de antes de las últimas ventas.
            const stock = v && (!opts.stock || x.stock === undefined) ? v.stock : (x.stock ?? null);
            return {
              id: v?.id, optionValues: v?.optionValues ?? x.values, price: x.price === undefined ? (v?.price ?? null) : x.price, stock, stockOriginal: v?.stock,
              sku: x.sku === undefined ? (v?.sku ?? null) : x.sku, barcode: x.barcode === undefined ? (v?.barcode ?? null) : x.barcode,
            };
          }),
          ...rest.map((v) => ({ id: v.id, optionValues: v.optionValues, price: v.price, stock: v.stock, stockOriginal: v.stock, sku: v.sku, barcode: v.barcode })),
        ],
        attributes: (e?.attributes ?? {}) as Record<string, string | boolean>, ageRestricted: e?.ageRestricted ?? false,
        kind: e?.kind ?? "SIMPLE", bundleItems: e?.bundleItems ?? [],
        weightGrams: s.weightGrams === undefined ? (e?.weightGrams ?? null) : s.weightGrams, heightCm: e?.heightCm ?? null, widthCm: e?.widthCm ?? null, lengthCm: e?.lengthCm ?? null,
      };
      const r = await saveProduct(store, e?.id ?? null, payload);
      out.push("error" in r ? { ...step, action: "error", message: `Renglón ${s.line}: ${r.error}` } : { ...step, message: e ? "Actualizado" : "Creado" });
    } catch (err) {
      console.error("[importar]", s.line, err);
      out.push({ ...step, action: "error", message: `Renglón ${s.line}: no se pudo guardar` });
    }
  }
  return out;
}
