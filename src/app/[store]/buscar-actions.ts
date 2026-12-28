"use server";
import { db } from "@/lib/db";
import { isAdultProduct } from "@/lib/domain/adult";
import { adultConfirmed } from "@/lib/adult-consent-server";
import { productCardInclude } from "@/lib/store-public";

export type Encontrado = { href: string; name: string; price: number | null; image: string | null };

/** Sugerencias del buscador: hasta 2 categorías y 5 productos. Lo +18 aparece solo si ya se confirmó la edad. */
export async function suggestAction(storeSlug: string, text: string): Promise<Encontrado[]> {
  const q = String(text).trim().slice(0, 60);
  if (q.length < 2) return [];
  const store = await db.store.findUnique({ where: { slug: String(storeSlug) }, select: { id: true, slug: true, status: true, adultOnly: true } });
  if (!store || store.status !== "ACTIVE") return [];
  const confirmed = await adultConfirmed(store.slug);
  if (store.adultOnly && !confirmed) return [];
  const name = { contains: q, mode: "insensitive" as const };
  const [cats, products] = await Promise.all([
    db.category.findMany({ where: { storeId: store.id, name, products: { some: { published: true } } }, orderBy: { sortOrder: "asc" }, take: 2, select: { name: true, slug: true } }),
    db.product.findMany({ where: { storeId: store.id, published: true, name }, include: productCardInclude, orderBy: [{ featured: "desc" }, { name: "asc" }], take: 20 }),
  ]);
  return [
    ...cats.map((c) => ({ href: `/${store.slug}/productos?cat=${c.slug}`, name: c.name, price: null, image: null })),
    ...products
      .filter((p) => confirmed || !isAdultProduct(p))
      .slice(0, 5)
      .map((p) => ({ href: `/${store.slug}/productos/${p.slug}`, name: p.name, price: Math.min(p.price, ...p.variants.map((v) => v.price ?? p.price)), image: p.images[0]?.url ?? null })),
  ];
}
