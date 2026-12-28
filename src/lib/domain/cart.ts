import type { CouponKind } from "./coupons";

export interface TotalsInput {
  items: { unitPrice: number; qty: number }[];
  shippingCost: number;
  coupon?: { type: CouponKind; value: number } | null;
  /** descuento % adicional (ej. pago por transferencia) sobre subtotal menos cupón */
  extraPercentOff?: number;
  /** Lo que descuentan las promociones (ver promotions.ts). No se combina con cupón: lo decide bestTotals. */
  promoDiscount?: number;
}
export interface Totals { subtotal: number; discount: number; shipping: number; total: number }

export function computeTotals({ items, shippingCost, coupon, extraPercentOff = 0, promoDiscount = 0 }: TotalsInput): Totals {
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  let couponDiscount = 0;
  let shipping = Math.max(0, shippingCost);
  if (coupon) {
    if (coupon.type === "PERCENT") couponDiscount = Math.round((subtotal * Math.min(100, coupon.value)) / 100);
    else if (coupon.type === "FIXED") couponDiscount = coupon.value;
    else if (coupon.type === "FREE_SHIPPING") shipping = 0;
  }
  couponDiscount = Math.min(couponDiscount + Math.max(0, promoDiscount), subtotal);
  const extra = extraPercentOff > 0 ? Math.round(((subtotal - couponDiscount) * Math.min(100, extraPercentOff)) / 100) : 0;
  const discount = couponDiscount + extra;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}

/**
 * Total con lo que más le conviene al cliente: la promo o el cupón, nunca los dos. El envío gratis se mide después
 * de la promo, así que cada camino trae su propio costo de envío.
 */
export function bestTotals({ items, shipping, promoDiscount, coupon, extraPercentOff }: {
  items: TotalsInput["items"];
  shipping: { withPromo: number; plain: number };
  promoDiscount: number;
  coupon: TotalsInput["coupon"];
  extraPercentOff?: number;
}): { uses: "promo" | "coupon" | "none"; totals: Totals } {
  const plain = { uses: coupon ? ("coupon" as const) : ("none" as const), totals: computeTotals({ items, shippingCost: shipping.plain, coupon, extraPercentOff }) };
  if (promoDiscount <= 0) return plain;
  const promo = { uses: "promo" as const, totals: computeTotals({ items, shippingCost: shipping.withPromo, promoDiscount, extraPercentOff }) };
  return promo.totals.total <= plain.totals.total ? promo : plain;
}
