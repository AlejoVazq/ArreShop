"use server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isAdultProduct } from "@/lib/domain/adult";
import { CheckoutError, asksPostal, checkoutSchema, placeOrder, priceCart } from "@/lib/checkout";
import { saveCartDraft } from "@/lib/carts";
import { quoteShipping } from "@/lib/domain/shipping";
import { validateCoupon } from "@/lib/domain/coupons";
import { cvuAvailableFor } from "@/lib/payments/cvu";
import { applyPromotions } from "@/lib/domain/promotions";
import { activePromotions, promoLines } from "@/lib/promotions";
import { loyaltyConfig } from "@/lib/domain/loyalty";
import { LoyaltyError, requestLoyaltyCode, verifyLoyaltyCode } from "@/lib/loyalty";

export type Quote = {
  lines: { variantId: string; productId: string; slug: string; name: string; variantTitle: string; price: number; image: string | null; qty: number; maxStock: number | null; adult: boolean }[];
  removed: number;
  subtotal: number;
  /** price: con las promos aplicadas. pricePlain: si se usa el cupón en lugar de la promo. */
  shipping: { id: string; label: string; detail: string | null; price: number; pricePlain: number; needsAddress: boolean; askPostal: boolean }[];
  payments: { id: "TRANSFER" | "CVU" | "CASH" | "MERCADOPAGO"; label: string; detail: string }[];
  transferDiscount: number;
  coupon: { code: string; type: "PERCENT" | "FIXED" | "FREE_SHIPPING"; value: number } | null;
  couponError: string | null;
  /** Programa de puntos de la tienda (null si está apagado). */
  loyalty: { pointValueCents: number; minRedeem: number; maxRedeemPercent: number; referredDiscountPercent: number } | null;
  /** El código de referido existe en esta tienda (el descuento se confirma al pedir, si es la primera compra). */
  referralOk: boolean;
  promo: { discount: number; names: string[] };
};

/** Revalida el carrito contra la base: precios actuales, stock y opciones de entrega/pago. */
export async function quoteCartAction(storeSlug: string, items: { variantId: string; qty: number }[], couponCode?: string, referralCode?: string): Promise<Quote | null> {
  const store = await db.store.findUnique({ where: { slug: storeSlug }, include: { shippingZones: true } });
  if (!store || store.status !== "ACTIVE") return null;
  const priced = await priceCart(store.id, items.slice(0, 50));
  const available = priced.filter((l) => l.variant.stock === null || l.variant.stock > 0);
  const promo = applyPromotions(promoLines(available), await activePromotions(store.id));
  const lines = available
    .map((l) => ({
      variantId: l.variant.id, productId: l.variant.productId, slug: l.variant.product.slug, name: l.variant.product.name, variantTitle: l.variant.title,
      price: l.unitPrice, image: l.image, qty: Math.min(l.qty, l.variant.stock ?? 99), maxStock: l.variant.stock,
      adult: isAdultProduct(l.variant.product, store.adultOnly),
    }));
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  let coupon: Quote["coupon"] = null, couponError: string | null = null;
  if (couponCode?.trim()) {
    const c = await db.coupon.findUnique({ where: { storeId_code: { storeId: store.id, code: couponCode.trim().toUpperCase() } } });
    if (!c) couponError = "Ese cupón no existe";
    else {
      const v = validateCoupon(c, subtotal);
      if (v.ok) coupon = { code: c.code, type: c.type, value: c.value };
      else couponError = v.reason;
    }
  }
  const payments: Quote["payments"] = [];
  if (store.cvuEnabled && cvuAvailableFor(store)) payments.push({ id: "CVU", label: "Transferencia", detail: "Te damos un CVU para este pedido y el pago se confirma solo." + (store.transferDiscount ? ` ${store.transferDiscount}% off.` : "") });
  if (store.transferEnabled && (store.transferAlias || store.transferCbu))
    payments.push({ id: "TRANSFER", label: store.cvuEnabled ? "Transferencia al alias del local" : "Transferencia", detail: `Transferí desde cualquier banco o billetera.${store.transferDiscount ? ` ${store.transferDiscount}% off.` : ""}` });
  if (store.mpEnabled && store.mpAccessToken) payments.push({ id: "MERCADOPAGO", label: "Mercado Pago", detail: "Tarjeta de crédito, débito o dinero en cuenta." });
  if (store.cashEnabled) payments.push({ id: "CASH", label: "Efectivo", detail: "Pagás al retirar o al recibir el pedido." });
  const plainShipping = quoteShipping(store, store.shippingZones, subtotal);
  return {
    lines, removed: items.length - lines.length, subtotal,
    promo: { discount: promo.discount, names: promo.applied.map((a) => a.name) },
    shipping: quoteShipping(store, store.shippingZones, subtotal - promo.discount).map(({ id, type, label, detail, price, needsAddress }) => ({ id, askPostal: asksPostal(store.slug, type), label, detail, price, pricePlain: plainShipping.find((o) => o.id === id)?.price ?? price, needsAddress })),
    payments, transferDiscount: store.transferDiscount, coupon, couponError,
    ...loyaltyQuote(store, referralCode ? await db.loyaltyAccount.count({ where: { storeId: store.id, referralCode: referralCode.trim().toUpperCase().slice(0, 20) } }) : 0),
  };
}

function loyaltyQuote(store: { loyalty: unknown }, referrers: number): Pick<Quote, "loyalty" | "referralOk"> {
  const c = loyaltyConfig(store.loyalty);
  if (!c.enabled) return { loyalty: null, referralOk: false };
  return {
    loyalty: { pointValueCents: c.pointValueCents, minRedeem: c.minRedeem, maxRedeemPercent: c.maxRedeemPercent, referredDiscountPercent: c.referredDiscountPercent },
    referralOk: referrers > 0 && c.referredDiscountPercent > 0,
  };
}

/** Manda el código de 6 dígitos para usar o consultar puntos. Siempre responde igual (no revela si el email es cliente). */
export async function requestLoyaltyCodeAction(storeSlug: string, email: string): Promise<{ ok: true } | { error: string }> {
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return { error: "Revisá tu email" };
  try {
    await requestLoyaltyCode(storeSlug, email);
  } catch (e) {
    console.error("[puntos] requestLoyaltyCode", e);
  }
  return { ok: true };
}

export async function verifyLoyaltyCodeAction(storeSlug: string, email: string, code: string): Promise<{ balance: number; token: string; referralCode: string } | { error: string }> {
  if (!/^\d{6}$/.test(code.trim())) return { error: "El código tiene 6 números" };
  try {
    return await verifyLoyaltyCode(storeSlug, email, code);
  } catch (e) {
    if (e instanceof LoyaltyError) return { error: e.message };
    console.error("[puntos] verifyLoyaltyCode", e);
    return { error: "No pudimos verificar el código. Probá de nuevo." };
  }
}

/** Borrador del carrito desde el checkout (para recuperar carritos abandonados). Nunca falla hacia el comprador. */
export async function saveCartDraftAction(storeSlug: string, token: string, data: { items: { variantId: string; qty: number }[]; email?: string; phone?: string; name?: string }) {
  try {
    await saveCartDraft(storeSlug, token, data);
  } catch (e) {
    console.error("saveCartDraft", e);
  }
}

export async function placeOrderAction(storeSlug: string, raw: unknown): Promise<{ error: string } | { url: string; external: boolean; ref: string }> {
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  try {
    const r = await placeOrder(storeSlug, parsed.data);
    return { url: r.redirectUrl, external: r.external, ref: r.ref };
  } catch (e) {
    if (e instanceof CheckoutError) return { error: e.message };
    console.error("[checkout]", e);
    return { error: "No pudimos procesar el pedido. Probá de nuevo en unos segundos." };
  }
}

export async function goCheckout(storeSlug: string) {
  redirect(`/${storeSlug}/checkout`);
}
