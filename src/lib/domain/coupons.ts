import { formatARS } from "./money";

export type CouponKind = "PERCENT" | "FIXED" | "FREE_SHIPPING";
export interface CouponLike {
  type: CouponKind;
  value: number;
  active: boolean;
  uses: number;
  maxUses: number | null;
  minSubtotal: number | null;
  expiresAt: Date | null;
}

export function validateCoupon(c: CouponLike, subtotal: number, now: Date = new Date()):
  { ok: true } | { ok: false; reason: string } {
  if (!c.active) return { ok: false, reason: "El cupón no está activo" };
  if (c.expiresAt && c.expiresAt.getTime() < now.getTime()) return { ok: false, reason: "El cupón está vencido" };
  if (c.maxUses !== null && c.uses >= c.maxUses) return { ok: false, reason: "El cupón ya alcanzó su límite de usos" };
  if (c.minSubtotal !== null && subtotal < c.minSubtotal)
    return { ok: false, reason: `Compra mínima de ${formatARS(c.minSubtotal)} para usar este cupón` };
  return { ok: true };
}
