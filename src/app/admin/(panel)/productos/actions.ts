"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { applyStockEdit } from "@/lib/stock";
import { stockEdit } from "@/lib/domain/stock-edit";
import { requireStore } from "@/lib/auth";
import { uniqueProductSlug } from "@/lib/store-setup";
import type { ActionResult } from "@/components/ui/action-form";

const variantSchema = z.object({
  id: z.string().optional(),
  optionValues: z.array(z.string()),
  price: z.number().int().nonnegative().nullable(),
  stock: z.number().int().nonnegative().nullable(),
  /** Stock que el comercio vio al abrir el formulario (para calcular la diferencia). */
  stockOriginal: z.number().int().nullable().optional(),
  sku: z.string().nullable(),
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
});
export type ProductPayload = z.infer<typeof schema>;

export async function saveProductAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const id = (fd.get("id") as string) || null;
  let raw: unknown;
  try {
    raw = JSON.parse(String(fd.get("payload") || "{}"));
  } catch {
    return { error: "No pudimos leer el formulario" };
  }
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

  const variantTitle = (vals: string[]) => vals.join(" / ");
  let productId = id;
  if (id) {
    const existing = await db.product.findFirst({ where: { id, storeId: store.id }, include: { variants: true } });
    if (!existing) return { error: "El producto no existe" };
    const keepIds = new Set(p.variants.map((v) => v.id).filter(Boolean) as string[]);
    await db.$transaction([
      db.product.update({
        where: { id },
        data: {
          name: p.name, description: p.description, price: p.price, comparePrice: p.comparePrice, categoryId: p.categoryId,
          published: p.published, featured: p.featured,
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
          ? db.variant.update({ where: { id: v.id }, data: { optionValues: v.optionValues, title: variantTitle(v.optionValues), price: v.price, sku: v.sku } })
          : db.variant.create({ data: { productId: id, optionValues: v.optionValues, title: variantTitle(v.optionValues), price: v.price, stock: v.stock, sku: v.sku } }),
      ),
    ]);
    // El stock de variantes existentes pasa por el libro de movimientos (queda registrado el ajuste manual).
    for (const v of p.variants)
      if (v.id && existing.variants.some((ev) => ev.id === v.id)) await applyStockEdit(store.id, v.id, stockEdit(v.stockOriginal, v.stock));
  } else {
    const created = await db.product.create({
      data: {
        storeId: store.id, name: p.name, slug: await uniqueProductSlug(store.id, p.name), description: p.description, price: p.price,
        comparePrice: p.comparePrice, categoryId: p.categoryId, published: p.published, featured: p.featured,
        images: { create: p.images.map((url, i) => ({ url, sortOrder: i })) },
        options: { create: p.options.map((o, i) => ({ name: o.name, values: o.values, sortOrder: i })) },
        variants: { create: p.variants.map((v) => ({ optionValues: v.optionValues, title: variantTitle(v.optionValues), price: v.price, stock: v.stock, sku: v.sku })) },
      },
    });
    productId = created.id;
  }
  revalidatePath("/admin/productos");
  revalidatePath(`/${store.slug}`, "layout");
  redirect(`/admin/productos?guardado=${productId}`);
}

export async function deleteProductAction(fd: FormData) {
  const { store } = await requireStore();
  const id = String(fd.get("id"));
  await db.product.deleteMany({ where: { id, storeId: store.id } });
  revalidatePath("/admin/productos");
  redirect("/admin/productos");
}

export async function togglePublishedAction(fd: FormData) {
  const { store } = await requireStore();
  const id = String(fd.get("id"));
  const p = await db.product.findFirst({ where: { id, storeId: store.id } });
  if (p) await db.product.update({ where: { id }, data: { published: !p.published } });
  revalidatePath("/admin/productos");
}

export async function duplicateProductAction(fd: FormData) {
  const { store } = await requireStore();
  const id = String(fd.get("id"));
  const p = await db.product.findFirst({ where: { id, storeId: store.id }, include: { images: true, options: true, variants: true } });
  if (!p) return;
  const name = `${p.name} (copia)`;
  await db.product.create({
    data: {
      storeId: store.id, name, slug: await uniqueProductSlug(store.id, name), description: p.description, price: p.price, comparePrice: p.comparePrice,
      categoryId: p.categoryId, published: false, featured: false,
      images: { create: p.images.map((i) => ({ url: i.url, sortOrder: i.sortOrder })) },
      options: { create: p.options.map((o) => ({ name: o.name, values: o.values, sortOrder: o.sortOrder })) },
      variants: { create: p.variants.map((v) => ({ title: v.title, optionValues: v.optionValues, price: v.price, stock: v.stock, sku: v.sku })) },
    },
  });
  revalidatePath("/admin/productos");
}
