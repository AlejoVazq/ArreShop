"use server";
import { revalidatePath } from "next/cache";
import { requireStore } from "@/lib/auth";
import type { PriceOp } from "@/lib/domain/price-bulk";
import { applyPrices, opSchema, previewPrices, undoPrices } from "@/lib/price-changes";
import { str } from "@/lib/utils";

export type Preview = { key: string; count: number; sample: { name: string; from: number; to: number; strike: number | null }[] };

export async function previewPricesAction(categoryId: string, raw: PriceOp): Promise<{ error: string } | Preview> {
  const { store } = await requireStore();
  const op = opSchema.safeParse(raw);
  if (!op.success) return { error: op.error.issues[0].message };
  return (await previewPrices(store.id, String(categoryId), op.data)) ?? { error: "Esa categoría ya no existe" };
}

export async function applyPricesAction(categoryId: string, raw: PriceOp, key: string): Promise<{ error: string } | { count: number }> {
  const { store } = await requireStore();
  const op = opSchema.safeParse(raw);
  if (!op.success) return { error: op.error.issues[0].message };
  const r = await applyPrices(store.id, String(categoryId), op.data, String(key));
  revalidatePath("/admin", "layout");
  revalidatePath(`/${store.slug}`, "layout");
  return r;
}

export async function undoPricesAction(fd: FormData): Promise<void | { error?: string }> {
  const { store } = await requireStore();
  const r = await undoPrices(store.id, str(fd, "id"));
  revalidatePath("/admin", "layout");
  revalidatePath(`/${store.slug}`, "layout");
  if (!r) return { error: "Ese cambio ya se había deshecho" };
  if (r.kept) return { error: `Volvieron ${r.restored}. ${r.kept} quedaron como están porque los cambiaste después.` };
}
