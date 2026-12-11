import "server-only";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { priceCart } from "./checkout";

export type RestoredLine = { variantId: string; productId: string; slug: string; name: string; variantTitle: string; price: number; image: string | null; qty: number; maxStock: number | null };

const itemsSchema = z.array(z.object({ variantId: z.string().min(1).max(40), qty: z.number().int().min(1).max(99) })).max(50);
export const cartTokenSchema = z.string().regex(/^[A-Za-z0-9_-]{16,64}$/);
const draftSchema = z.object({
  items: itemsSchema,
  email: z.string().trim().toLowerCase().email().max(200).optional().or(z.literal("").transform(() => undefined)),
  phone: z.string().trim().max(40).optional(),
  name: z.string().trim().max(120).optional(),
});

/** Guarda (o actualiza) el borrador del carrito al avanzar en el checkout. Un token de otra tienda se ignora. */
export async function saveCartDraft(storeSlug: string, token: string, data: { items: { variantId: string; qty: number }[]; email?: string; phone?: string; name?: string }): Promise<void> {
  if (!cartTokenSchema.safeParse(token).success) return;
  const parsed = draftSchema.safeParse(data);
  if (!parsed.success) return;
  const store = await db.store.findUnique({ where: { slug: storeSlug }, select: { id: true, status: true } });
  if (!store || store.status !== "ACTIVE") return;
  const lines = await priceCart(store.id, parsed.data.items);
  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const items = parsed.data.items as unknown as Prisma.InputJsonArray;
  const contact = {
    ...(parsed.data.email ? { email: parsed.data.email } : {}),
    ...(parsed.data.phone ? { phone: parsed.data.phone } : {}),
    ...(parsed.data.name ? { name: parsed.data.name } : {}),
  };
  const existing = await db.cart.findUnique({ where: { token }, select: { storeId: true, status: true } });
  if (existing && (existing.storeId !== store.id || existing.status === "CONVERTED")) return;
  await db.cart.upsert({
    where: { token },
    update: { items, subtotal, ...contact, lastActivityAt: new Date() },
    create: { storeId: store.id, token, items, subtotal, ...contact },
  });
}

/** Rearma el carrito desde el link de recuperación: lo que ya no existe o no tiene stock va a `missing`. */
export async function restoreCart(storeSlug: string, token: string): Promise<{ lines: RestoredLine[]; missing: string[] }> {
  const empty = { lines: [], missing: [] };
  if (!cartTokenSchema.safeParse(token).success) return empty;
  const cart = await db.cart.findFirst({ where: { token, store: { slug: storeSlug } } });
  if (!cart) return empty;
  const items = itemsSchema.safeParse(cart.items);
  if (!items.success) return empty;
  const priced = await priceCart(cart.storeId, items.data);
  const lines: RestoredLine[] = [];
  const missing: string[] = [];
  for (const it of items.data) {
    const l = priced.find((p) => p.variant.id === it.variantId);
    if (!l) { missing.push("Un producto que ya no está disponible"); continue; }
    const label = l.variant.product.name + (l.variant.title ? ` (${l.variant.title})` : "");
    if (l.variant.stock !== null && l.variant.stock <= 0) { missing.push(label); continue; }
    lines.push({
      variantId: l.variant.id, productId: l.variant.productId, slug: l.variant.product.slug, name: l.variant.product.name, variantTitle: l.variant.title,
      price: l.unitPrice, image: l.variant.product.images[0]?.url ?? null, qty: Math.min(it.qty, l.variant.stock ?? 99), maxStock: l.variant.stock,
    });
  }
  return { lines, missing };
}

/** Marca el carrito como recuperado (vino por el link) si sigue activo. */
export async function markCartRecovered(storeId: string, token: string) {
  await db.cart.updateMany({ where: { token, storeId, status: "ACTIVE" }, data: { status: "RECOVERED", recoveredAt: new Date(), lastActivityAt: new Date() } });
}
