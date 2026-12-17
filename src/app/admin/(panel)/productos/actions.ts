"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import { uniqueProductSlug } from "@/lib/store-setup";
import { describeProduct } from "@/lib/describe";
import { saveProduct } from "@/lib/products";
import type { ActionResult } from "@/components/ui/action-form";

export type { ProductPayload } from "@/lib/products";

export async function saveProductAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const id = (fd.get("id") as string) || null;
  let raw: unknown;
  try {
    raw = JSON.parse(String(fd.get("payload") || "{}"));
  } catch {
    return { error: "No pudimos leer el formulario" };
  }
  const r = await saveProduct(store, id, raw);
  if ("error" in r) return { error: r.error };
  revalidatePath("/admin/productos");
  revalidatePath(`/${store.slug}`, "layout");
  redirect(`/admin/productos?guardado=${r.productId}`);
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
  const p = await db.product.findFirst({ where: { id, storeId: store.id }, include: { images: true, options: true, variants: true, bundleItems: true } });
  if (!p) return;
  const name = `${p.name} (copia)`;
  await db.product.create({
    data: {
      storeId: store.id, name, slug: await uniqueProductSlug(store.id, name), description: p.description, price: p.price, comparePrice: p.comparePrice,
      categoryId: p.categoryId, published: false, featured: false, attributes: p.attributes ?? {}, ageRestricted: p.ageRestricted,
      kind: p.kind, sizeChartId: p.sizeChartId, weightGrams: p.weightGrams, heightCm: p.heightCm, widthCm: p.widthCm, lengthCm: p.lengthCm, bundleItems: { create: p.bundleItems.map((b) => ({ variantId: b.variantId, qty: b.qty })) },
      images: { create: p.images.map((i) => ({ url: i.url, color: i.color, sortOrder: i.sortOrder })) },
      options: { create: p.options.map((o) => ({ name: o.name, values: o.values, sortOrder: o.sortOrder })) },
      variants: { create: p.variants.map((v) => ({ title: v.title, optionValues: v.optionValues, price: v.price, stock: v.stock, sku: v.sku })) },
    },
  });
  revalidatePath("/admin/productos");
}

/** Propone una descripción con lo que hay cargado en el formulario. No guarda nada. */
export async function describeAction(p: { name: string; category?: string; details?: string; options?: string; image?: string }) {
  const { store } = await requireStore();
  return describeProduct(store.id, p);
}
