import "server-only";
import { z } from "zod";
import { db } from "./db";

export class ReviewError extends Error {}

const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1, "Elegí de 1 a 5 estrellas").max(5, "Elegí de 1 a 5 estrellas"),
  text: z.string().trim().max(1000).optional(),
  authorName: z.string().trim().min(1, "Poné tu nombre").max(60),
});

/** Pedido y productos que se pueden opinar con este link. */
export async function reviewOrderFor(storeSlug: string, token: string) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const o = await db.order.findFirst({
    where: { reviewToken: token, store: { slug: storeSlug, reviewsEnabled: true }, status: "DELIVERED" },
    include: {
      items: { include: { product: { select: { id: true, name: true, slug: true } } } },
      reviews: { select: { productId: true, rating: true, text: true } },
    },
  });
  if (!o) return null;
  const seen = new Set<string>();
  const products = o.items.flatMap((i) => (i.product && !seen.has(i.product.id) && seen.add(i.product.id) ? [{ ...i.product, image: i.imageUrl }] : []));
  return { orderId: o.id, number: o.number, firstName: o.contactName.split(" ")[0], products, reviews: o.reviews };
}

/** Guarda (o corrige) la opinión de un producto del pedido. Queda pendiente de moderación salvo que la tienda publique sola. */
export async function submitReview(storeSlug: string, token: string, raw: { productId: string; rating: number; text?: string; authorName: string }) {
  const parsed = reviewSchema.safeParse(raw);
  if (!parsed.success) throw new ReviewError(parsed.error.issues[0].message);
  const r = await reviewOrderFor(storeSlug, token);
  if (!r) throw new ReviewError("Este link para opinar ya no es válido");
  if (!r.products.some((p) => p.id === parsed.data.productId)) throw new ReviewError("Ese producto no es de este pedido");
  const o = await db.order.findUniqueOrThrow({ where: { id: r.orderId }, select: { storeId: true, store: { select: { reviewsAutoPublish: true } } } });
  const data = { rating: parsed.data.rating, text: parsed.data.text || null, authorName: parsed.data.authorName, status: o.store.reviewsAutoPublish ? ("PUBLISHED" as const) : ("PENDING" as const) };
  await db.review.upsert({
    where: { orderId_productId: { orderId: r.orderId, productId: parsed.data.productId } },
    update: data,
    create: { ...data, storeId: o.storeId, orderId: r.orderId, productId: parsed.data.productId },
  });
}

/** Promedio y cantidad de opiniones publicadas. */
export async function reviewStats(productId: string): Promise<{ count: number; average: number }> {
  const a = await db.review.aggregate({ where: { productId, status: "PUBLISHED" }, _avg: { rating: true }, _count: true });
  return { count: a._count, average: a._count ? Math.round((a._avg.rating ?? 0) * 10) / 10 : 0 };
}
