"use server";
import type { BuyExtras, BuyProduct } from "@/components/store/product-buy";
import type { ChoiceOption, ChoiceVariant } from "@/components/store/choice";
import { adultConfirmed } from "@/lib/adult-consent-server";
import { db } from "@/lib/db";
import { isAdultProduct } from "@/lib/domain/adult";
import { buyExtras, loadProduct } from "@/lib/product-page";
import { applyPromotions, nextPromoHint, promoHintText } from "@/lib/domain/promotions";
import { activePromotions, promoLines } from "@/lib/promotions";
import { priceCart } from "@/lib/checkout";

export type QuickProduct = { product: BuyProduct; options: ChoiceOption[]; variants: ChoiceVariant[]; extras: BuyExtras };

/** Datos de la compra rápida. null si ya no está publicado o si primero hay que confirmar la edad (la ficha lo pide). */
export async function quickProductAction(storeSlug: string, slug: string): Promise<QuickProduct | null> {
  const r = await loadProduct(String(storeSlug), String(slug));
  if (!r || r.p.kind === "BUNDLE") return null;
  if (isAdultProduct(r.p, r.s.adultOnly) && !(await adultConfirmed(r.s.slug))) return null;
  return { product: r.buy, options: r.options, variants: r.variants, extras: await buyExtras(r) };
}

export type CartPromo = { key: string; discount: number; names: string[]; hint: { text: string; href: string } | null };

/** Promos del carrito, para mostrarlas antes del checkout. El servidor las vuelve a calcular al confirmar. */
export async function cartPromoAction(storeSlug: string, items: { variantId: string; qty: number }[], key: string): Promise<CartPromo | null> {
  if (!Array.isArray(items)) return null;
  const store = await db.store.findUnique({ where: { slug: String(storeSlug) }, select: { id: true, slug: true, status: true } });
  if (!store || store.status !== "ACTIVE") return null;
  const promos = await activePromotions(store.id);
  if (!promos.length) return null;
  const clean = items.slice(0, 50).map((i) => ({ variantId: String(i?.variantId), qty: Math.min(99, Math.max(0, Math.trunc(Number(i?.qty)) || 0)) }));
  const lines = promoLines(await priceCart(store.id, clean));
  const { discount, applied } = applyPromotions(lines, promos);
  const hint = nextPromoHint(lines, promos);
  return { key, discount, names: applied.map((a) => a.name), hint: hint ? { text: promoHintText(hint), href: `/${store.slug}/productos?promo=${hint.promo.id}` } : null };
}
