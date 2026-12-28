import "server-only";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { productCardInclude } from "./store-public";

const DAYS = 180;

/** Recomendaciones para la ficha y el carrito: misma categoría, después comprados juntos (180 días), después destacados. Solo publicados y con stock. */
export async function relatedProducts(storeId: string, productId: string, limit = 8) {
  const me = await db.product.findFirst({ where: { id: productId, storeId }, select: { categoryId: true } });
  if (!me) return [];
  const base = (exclude: string[]): Prisma.ProductWhereInput => ({
    storeId, published: true, id: { notIn: [productId, ...exclude] },
    variants: { some: { OR: [{ stock: null }, { stock: { gt: 0 } }] } },
  });
  const out: Prisma.ProductGetPayload<{ include: typeof productCardInclude }>[] = [];
  const ids = () => out.map((p) => p.id);

  if (me.categoryId)
    out.push(...(await db.product.findMany({ where: { ...base([]), categoryId: me.categoryId }, include: productCardInclude, orderBy: [{ featured: "desc" }, { createdAt: "desc" }], take: limit })));

  if (out.length < limit) {
    const orders = await db.orderItem.findMany({
      where: { productId, order: { storeId, createdAt: { gte: new Date(Date.now() - DAYS * 86400_000) } } },
      select: { orderId: true }, distinct: ["orderId"], take: 500,
    });
    if (orders.length) {
      const counts = await db.orderItem.groupBy({
        by: ["productId"],
        where: { orderId: { in: orders.map((o) => o.orderId) }, productId: { not: null, notIn: [productId, ...ids()] } },
        _count: { productId: true },
        orderBy: { _count: { productId: "desc" } },
        take: limit * 2,
      });
      const rank = counts.map((c) => c.productId!).filter(Boolean);
      const found = await db.product.findMany({ where: { ...base(ids()), id: { in: rank } }, include: productCardInclude });
      out.push(...rank.flatMap((id) => found.filter((p) => p.id === id)).slice(0, limit - out.length));
    }
  }

  if (out.length < limit)
    out.push(...(await db.product.findMany({ where: { ...base(ids()), featured: true }, include: productCardInclude, orderBy: { createdAt: "desc" }, take: limit - out.length })));

  return out.slice(0, limit);
}
