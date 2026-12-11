import { z } from "zod";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { applyStockEdit } from "./stock";
import { stockEdit } from "./domain/stock-edit";
import { uniqueProductSlug } from "./store-setup";
import { attributesSchema, getVertical } from "./verticals";

const variantSchema = z.object({
  id: z.string().optional(),
  optionValues: z.array(z.string()),
  price: z.number().int().nonnegative().nullable(),
  stock: z.number().int().nonnegative().nullable(),
  /** Stock que el comercio vio al abrir el formulario (para calcular la diferencia). */
  stockOriginal: z.number().int().nullable().optional(),
  sku: z.string().nullable(),
  barcode: z.string().trim().regex(/^[0-9A-Za-z-]{4,32}$/, "El código de barras tiene que tener entre 4 y 32 letras o números").nullable().optional()
    .or(z.literal("").transform(() => null)),
});
const schema = z.object({
  name: z.string().trim().min(2, "El producto necesita un nombre"),
  description: z.string().nullable(),
  price: z.number({ message: "Poné un precio válido" }).int().nonnegative("El precio no puede ser negativo"),
  comparePrice: z.number().int().nonnegative().nullable(),
  categoryId: z.string().nullable(),
  published: z.boolean(),
  featured: z.boolean(),
  images: z.array(z.string()).max(10, "Máximo 10 fotos"),
  options: z.array(z.object({ name: z.string().trim().min(1), values: z.array(z.string().trim().min(1)).min(1) })).max(3),
  variants: z.array(variantSchema).min(1),
  /** Ficha del rubro. "" = sacar ese dato. */
  attributes: z.record(z.string(), z.union([z.string(), z.boolean()])).default({}),
  ageRestricted: z.boolean().default(false),
});
export type ProductPayload = z.input<typeof schema>;
export type SaveResult = { error: string } | { productId: string };
type StoreRef = { id: string; vertical: string | null; subscription?: { plan: { maxProducts: number | null } } | null };

/** Valida la ficha contra el rubro y la mezcla con lo guardado: claves que el rubro ya no tiene se conservan (ocultas). */
function mergeAttributes(store: StoreRef, incoming: Record<string, string | boolean>, existing: unknown): { error: string } | { value: Record<string, string | boolean> } {
  const v = getVertical(store.vertical);
  const known = new Set(v.attributeFields.map((f) => f.key));
  const clean: Record<string, string | boolean> = {};
  for (const [k, val] of Object.entries(incoming)) {
    if (!known.has(k)) continue; // el formulario solo manda campos del rubro; lo demás se ignora
    if (typeof val === "string" && val.trim() === "") continue;
    clean[k] = typeof val === "string" ? val.trim() : val;
  }
  const parsed = attributesSchema(v).safeParse(clean);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const kept = Object.fromEntries(Object.entries((existing && typeof existing === "object" ? existing : {}) as Record<string, string | boolean>).filter(([k]) => !known.has(k)));
  return { value: { ...kept, ...parsed.data } };
}

async function barcodeConflict(storeId: string, productId: string | null, codes: string[]): Promise<string | null> {
  const seen = new Set<string>();
  for (const c of codes) {
    if (seen.has(c)) return `El código ${c} está repetido en dos variantes`;
    seen.add(c);
  }
  if (!codes.length) return null;
  const hit = await db.variant.findFirst({
    where: { barcode: { in: codes }, product: { storeId, ...(productId ? { NOT: { id: productId } } : {}) } },
    include: { product: { select: { name: true } } },
  });
  return hit ? `Ese código ya lo usa ${hit.product.name}` : null;
}

/** Alta o edición de un producto de la tienda. La action del panel solo agrega sesión, revalidación y redirect. */
export async function saveProduct(store: StoreRef, id: string | null, raw: unknown): Promise<SaveResult> {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const p = parsed.data;
  if (p.comparePrice !== null && p.comparePrice <= p.price) p.comparePrice = null;
  if (p.categoryId && !(await db.category.findFirst({ where: { id: p.categoryId, storeId: store.id } }))) p.categoryId = null;

  if (!id) {
    const max = store.subscription?.plan.maxProducts;
    if (max != null && (await db.product.count({ where: { storeId: store.id } })) >= max)
      return { error: `Tu plan permite hasta ${max} productos. Pasate a un plan más grande para cargar más.` };
  }
  const existing = id ? await db.product.findFirst({ where: { id, storeId: store.id }, include: { variants: true } }) : null;
  if (id && !existing) return { error: "El producto no existe" };

  const attrs = mergeAttributes(store, p.attributes, existing?.attributes);
  if ("error" in attrs) return attrs;
  const conflict = await barcodeConflict(store.id, id, p.variants.map((v) => v.barcode).filter((c): c is string => !!c));
  if (conflict) return { error: conflict };
  const attributes = attrs.value as Prisma.InputJsonObject;

  const variantTitle = (vals: string[]) => vals.join(" / ");
  if (id && existing) {
    const keepIds = new Set(p.variants.map((v) => v.id).filter(Boolean) as string[]);
    await db.$transaction([
      db.product.update({
        where: { id },
        data: {
          name: p.name, description: p.description, price: p.price, comparePrice: p.comparePrice, categoryId: p.categoryId,
          published: p.published, featured: p.featured, attributes, ageRestricted: p.ageRestricted,
          slug: existing.name === p.name ? existing.slug : await uniqueProductSlug(store.id, p.name, id),
        },
      }),
      db.productImage.deleteMany({ where: { productId: id } }),
      db.productImage.createMany({ data: p.images.map((url, i) => ({ productId: id, url, sortOrder: i })) }),
      db.productOption.deleteMany({ where: { productId: id } }),
      db.productOption.createMany({ data: p.options.map((o, i) => ({ productId: id, name: o.name, values: o.values, sortOrder: i })) }),
      db.variant.deleteMany({ where: { productId: id, id: { notIn: [...keepIds] } } }),
      ...p.variants.map((v) =>
        v.id && existing.variants.some((ev) => ev.id === v.id)
          ? db.variant.update({ where: { id: v.id }, data: { optionValues: v.optionValues, title: variantTitle(v.optionValues), price: v.price, sku: v.sku, barcode: v.barcode ?? null } })
          : db.variant.create({ data: { productId: id, optionValues: v.optionValues, title: variantTitle(v.optionValues), price: v.price, stock: v.stock, sku: v.sku, barcode: v.barcode ?? null } }),
      ),
    ]);
    // El stock de variantes existentes pasa por el libro de movimientos (queda registrado el ajuste manual).
    for (const v of p.variants)
      if (v.id && existing.variants.some((ev) => ev.id === v.id)) await applyStockEdit(store.id, v.id, stockEdit(v.stockOriginal, v.stock));
    return { productId: id };
  }
  const created = await db.product.create({
    data: {
      storeId: store.id, name: p.name, slug: await uniqueProductSlug(store.id, p.name), description: p.description, price: p.price,
      comparePrice: p.comparePrice, categoryId: p.categoryId, published: p.published, featured: p.featured, attributes, ageRestricted: p.ageRestricted,
      images: { create: p.images.map((url, i) => ({ url, sortOrder: i })) },
      options: { create: p.options.map((o, i) => ({ name: o.name, values: o.values, sortOrder: i })) },
      variants: { create: p.variants.map((v) => ({ optionValues: v.optionValues, title: variantTitle(v.optionValues), price: v.price, stock: v.stock, sku: v.sku, barcode: v.barcode ?? null })) },
    },
  });
  return { productId: created.id };
}
