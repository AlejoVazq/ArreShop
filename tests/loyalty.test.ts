import { describe, it, expect } from "vitest";
import { DEFAULT_LOYALTY, loyaltyConfig, maxRedeemablePoints, pointsEarned, redeemValueCents } from "@/lib/domain/loyalty";

const cfg = DEFAULT_LOYALTY;

describe("puntos", () => {
  it("1 punto cada $100 pagados", () => {
    expect(pointsEarned(1999900, cfg)).toBe(199);
    expect(pointsEarned(9999, cfg)).toBe(0);
  });
  it("1 punto vale $1", () => expect(redeemValueCents(150, cfg)).toBe(15000));
  it("bajo el mínimo no se canjea", () => expect(maxRedeemablePoints(50, 1000000, cfg)).toBe(0));
  it("tope del 30% del subtotal", () => expect(maxRedeemablePoints(5000, 1000000, cfg)).toBe(3000));
  it("si el saldo es menor que el tope, todo el saldo", () => expect(maxRedeemablePoints(500, 1000000, cfg)).toBe(500));
  it("si el tope queda bajo el mínimo, nada", () => expect(maxRedeemablePoints(5000, 20000, cfg)).toBe(0));
  it("loyaltyConfig completa con los valores por defecto y descarta basura", () => {
    expect(loyaltyConfig(null)).toEqual({ ...cfg, enabled: false });
    expect(loyaltyConfig({ enabled: true, earnPer100: 2, maxRedeemPercent: 500 })).toMatchObject({ enabled: true, earnPer100: 2, maxRedeemPercent: 30 });
  });
});
