"use server";
import { db } from "@/lib/db";
import { relatedProducts } from "@/lib/related";
import { isAdultProduct } from "@/lib/domain/adult";

export type Suggestion = { id: string; slug: string; name: string; price: number; image: string | null };

/** "Te puede interesar" del cajón del carrito: relacionados del último producto agregado que no estén ya en el carrito. */
export async function cartSuggestionsAction(storeSlug: string, productIds: string[]): Promise<Suggestion[]> {
  const last = productIds.at(-1);
  if (!last) return [];
  const store = await db.store.findUnique({ where: { slug: storeSlug }, select: { id: true, status: true, adultOnly: true } });
  if (!store || store.status !== "ACTIVE") return [];
  const inCart = new Set(productIds.slice(0, 50));
  const r = await relatedProducts(store.id, last, 8);
  return r
    // En una tienda +18 el cliente ya confirmó la edad al entrar: ahí se sugiere todo.
    .filter((p) => !inCart.has(p.id) && (store.adultOnly || !isAdultProduct(p)))
    .slice(0, 3)
    .map((p) => ({ id: p.id, slug: p.slug, name: p.name, price: Math.min(p.price, ...p.variants.map((v) => v.price ?? p.price)), image: p.images[0]?.url ?? null }));
}
