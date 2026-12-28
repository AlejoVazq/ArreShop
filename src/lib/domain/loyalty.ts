import { z } from "zod";

export interface LoyaltyConfig {
  enabled: boolean;
  /** Puntos por cada $100 pagados. */
  earnPer100: number;
  /** Cuánto vale un punto, en centavos. */
  pointValueCents: number;
  /** Mínimo de puntos para canjear. */
  minRedeem: number;
  /** Tope del canje, en % del subtotal. */
  maxRedeemPercent: number;
  expiryMonths: number | null;
  referralBonus: number;
  referredDiscountPercent: number;
}

export const DEFAULT_LOYALTY: LoyaltyConfig = {
  enabled: true, earnPer100: 1, pointValueCents: 100, minRedeem: 100, maxRedeemPercent: 30, expiryMonths: 12, referralBonus: 200, referredDiscountPercent: 10,
};

const int = (min: number, max: number) => z.number().int().min(min).max(max);
const fields = {
  enabled: z.boolean(),
  earnPer100: int(0, 100),
  pointValueCents: int(1, 100_000),
  minRedeem: int(0, 1_000_000),
  maxRedeemPercent: int(0, 100),
  expiryMonths: int(1, 60).nullable(),
  referralBonus: int(0, 1_000_000),
  referredDiscountPercent: int(0, 50),
} as const;

/** Config guardada en Store.loyalty (JSON): cada campo inválido o ausente toma el valor por defecto. Sin config, el programa está apagado. */
export function loyaltyConfig(raw: unknown): LoyaltyConfig {
  const src = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const out = { ...DEFAULT_LOYALTY, enabled: false } as Record<string, unknown>;
  for (const [k, schema] of Object.entries(fields)) {
    const r = schema.safeParse(src[k]);
    if (r.success) out[k] = r.data;
  }
  return out as unknown as LoyaltyConfig;
}

export function pointsEarned(paidCents: number, cfg: LoyaltyConfig): number {
  return Math.floor(Math.max(0, paidCents) / 10000) * cfg.earnPer100;
}

export function redeemValueCents(points: number, cfg: LoyaltyConfig): number {
  return points * cfg.pointValueCents;
}

/** Puntos que se pueden usar en una compra: hasta el tope % del subtotal y nunca menos del mínimo. */
export function maxRedeemablePoints(balance: number, subtotalCents: number, cfg: LoyaltyConfig): number {
  const cap = Math.floor((subtotalCents * cfg.maxRedeemPercent) / 100 / cfg.pointValueCents);
  const pts = Math.min(balance, cap);
  return pts >= cfg.minRedeem && pts > 0 ? pts : 0;
}
