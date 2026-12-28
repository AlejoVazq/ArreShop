import "server-only";
import { cache } from "react";
import { db } from "./db";
import type { Promo, PromoLine } from "./domain/promotions";

/** Promos activas y sin vencer de una tienda, en el orden en que se aplican. */
export const activePromotions = cache(async (storeId: string): Promise<Promo[]> => {
  return db.promotion.findMany({
    where: { storeId, active: true, OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }] },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, name: true, type: true, buyQty: true, payQty: true, packPrice: true, productIds: true, categoryIds: true },
  });
});

/** Líneas de priceCart → lo que miran las promos. Solo cuenta lo que hay en stock. */
export function promoLines(lines: { qty: number; unitPrice: number; variant: { stock: number | null; product: { id: string; categoryId: string | null; kind: string } } }[]): PromoLine[] {
  return lines.map((l) => ({
    productId: l.variant.product.id, categoryId: l.variant.product.categoryId, unitPrice: l.unitPrice,
    qty: Math.max(0, Math.min(l.qty, l.variant.stock ?? 99)), isBundle: l.variant.product.kind === "BUNDLE",
  }));
}
