import "server-only";
import { z } from "zod";
import { db } from "./db";

export class StockAlertError extends Error {}

/** Anota el email para avisarle cuando la variante vuelva a tener stock. Idempotente por (variante, email). */
export async function subscribeStockAlert(storeSlug: string, variantId: string, rawEmail: string): Promise<void> {
  const email = z.string().trim().toLowerCase().email().max(200).safeParse(rawEmail);
  if (!email.success) throw new StockAlertError("Revisá tu email");
  const v = await db.variant.findFirst({
    where: { id: variantId, product: { published: true, store: { slug: storeSlug, status: "ACTIVE" } } },
    select: { id: true, stock: true, product: { select: { storeId: true } } },
  });
  if (!v) throw new StockAlertError("Ese producto ya no está disponible");
  if (v.stock === null || v.stock > 0) throw new StockAlertError("Este producto ya tiene stock: podés comprarlo ahora");
  await db.stockAlert.upsert({
    where: { variantId_email: { variantId, email: email.data } },
    update: { notifiedAt: null },
    create: { storeId: v.product.storeId, variantId, email: email.data },
  });
}
