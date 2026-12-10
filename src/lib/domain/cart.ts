import type { CouponKind } from "./coupons";

export interface TotalsInput {
  items: { unitPrice: number; qty: number }[];
  shippingCost: number;
  coupon?: { type: CouponKind; value: number } | null;
  /** descuento % adicional (ej. pago por transferencia) sobre subtotal menos cupón */
  extraPercentOff?: number;
}
export interface Totals { subtotal: number; discount: number; shipping: number; total: number }

export function computeTotals({ items, shippingCost, coupon, extraPercentOff = 0 }: TotalsInput): Totals {
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  let couponDiscount = 0;
  let shipping = Math.max(0, shippingCost);
  if (coupon) {
    if (coupon.type === "PERCENT") couponDiscount = Math.round((subtotal * Math.min(100, coupon.value)) / 100);
    else if (coupon.type === "FIXED") couponDiscount = coupon.value;
    else if (coupon.type === "FREE_SHIPPING") shipping = 0;
  }
  couponDiscount = Math.min(couponDiscount, subtotal);
  const extra = extraPercentOff > 0 ? Math.round(((subtotal - couponDiscount) * Math.min(100, extraPercentOff)) / 100) : 0;
  const discount = couponDiscount + extra;
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
