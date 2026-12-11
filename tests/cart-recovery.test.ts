import { describe, it, expect } from "vitest";
import { nextRecoveryStep } from "@/lib/domain/cart-recovery";

const now = new Date("2026-12-11T12:00:00Z");
const ago = (min: number) => new Date(now.getTime() - min * 60_000);
const cart = (o: Partial<{ status: string; email: string | null; lastActivityAt: Date; remindersSent: number }> = {}) =>
  ({ status: "ACTIVE", email: "ana@test.local", lastActivityAt: ago(0), remindersSent: 0, ...o });
const cfg = { couponPercent: 0 };

describe("nextRecoveryStep", () => {
  it("59 min → nada", () => expect(nextRecoveryStep(cart({ lastActivityAt: ago(59) }), cfg, now)).toBeNull());
  it("61 min → primer aviso", () => expect(nextRecoveryStep(cart({ lastActivityAt: ago(61) }), cfg, now)).toEqual({ kind: "first" }));
  it("24 h con 1 enviado → segundo aviso sin cupón", () =>
    expect(nextRecoveryStep(cart({ lastActivityAt: ago(24 * 60), remindersSent: 1 }), cfg, now)).toEqual({ kind: "second", withCoupon: false }));
  it("con cupón del 10% → segundo aviso con cupón", () =>
    expect(nextRecoveryStep(cart({ lastActivityAt: ago(24 * 60), remindersSent: 1 }), { couponPercent: 10 }, now)).toEqual({ kind: "second", withCoupon: true }));
  it("23 h con 1 enviado → todavía nada", () => expect(nextRecoveryStep(cart({ lastActivityAt: ago(23 * 60), remindersSent: 1 }), cfg, now)).toBeNull());
  it("con 2 enviados → nada hasta vencer", () => expect(nextRecoveryStep(cart({ lastActivityAt: ago(3 * 24 * 60), remindersSent: 2 }), cfg, now)).toBeNull());
  it("31 días → vencer", () => expect(nextRecoveryStep(cart({ lastActivityAt: ago(31 * 24 * 60), remindersSent: 2 }), cfg, now)).toEqual({ kind: "expire" }));
  it("31 días sin email también vence", () => expect(nextRecoveryStep(cart({ email: null, lastActivityAt: ago(31 * 24 * 60) }), cfg, now)).toEqual({ kind: "expire" }));
  it("sin email → nada", () => expect(nextRecoveryStep(cart({ email: null, lastActivityAt: ago(120) }), cfg, now)).toBeNull());
  it("CONVERTED → nada", () => expect(nextRecoveryStep(cart({ status: "CONVERTED", lastActivityAt: ago(31 * 24 * 60) }), cfg, now)).toBeNull());
});
