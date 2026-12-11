import { describe, it, expect } from "vitest";
import { formatARS, parseARS } from "@/lib/domain/money";
import { slugify, isReservedSlug } from "@/lib/domain/slug";
import { computeTotals } from "@/lib/domain/cart";
import { validateCoupon } from "@/lib/domain/coupons";
import { quoteShipping } from "@/lib/domain/shipping";
import { reconcileCvuPayment, transferRef } from "@/lib/domain/payments";

describe("money", () => {
  it("formatea centavos en pesos argentinos", () => {
    expect(formatARS(1234550)).toBe("$ 12.345,50");
    expect(formatARS(100000)).toBe("$ 1.000");
  });
  it("parsea texto con coma decimal a centavos", () => {
    expect(parseARS("12.345,50")).toBe(1234550);
    expect(parseARS("1500")).toBe(150000);
    expect(parseARS("abc")).toBeNull();
  });
});

describe("slug", () => {
  it("normaliza acentos y espacios", () => {
    expect(slugify("Panadería  La Ñata!")).toBe("panaderia-la-nata");
  });
  it("detecta slugs reservados", () => {
    expect(isReservedSlug("admin")).toBe(true);
    expect(isReservedSlug("mi-almacen")).toBe(false);
    expect(isReservedSlug("dev")).toBe(true);
  });
});

const now = new Date("2026-12-10T12:00:00Z");
const base = { active: true, uses: 0, maxUses: null, minSubtotal: null, expiresAt: null };

describe("coupons", () => {
  it("rechaza cupón vencido", () => {
    const r = validateCoupon({ ...base, type: "PERCENT", value: 10, expiresAt: new Date("2026-01-01") }, 10000, now);
    expect(r).toEqual({ ok: false, reason: "El cupón está vencido" });
  });
  it("rechaza cupón agotado", () => {
    const r = validateCoupon({ ...base, type: "PERCENT", value: 10, maxUses: 5, uses: 5 }, 10000, now);
    expect(r.ok).toBe(false);
  });
  it("rechaza si no llega al mínimo", () => {
    const r = validateCoupon({ ...base, type: "FIXED", value: 500, minSubtotal: 20000 }, 10000, now);
    expect(r).toEqual({ ok: false, reason: "Compra mínima de $ 200 para usar este cupón" });
  });
  it("acepta cupón válido", () => {
    expect(validateCoupon({ ...base, type: "PERCENT", value: 10 }, 10000, now)).toEqual({ ok: true });
  });
});

describe("computeTotals", () => {
  const items = [{ unitPrice: 10000, qty: 2 }, { unitPrice: 5000, qty: 1 }];
  it("suma subtotal + envío", () => {
    expect(computeTotals({ items, shippingCost: 1500 })).toEqual({ subtotal: 25000, discount: 0, shipping: 1500, total: 26500 });
  });
  it("aplica descuento porcentual", () => {
    expect(computeTotals({ items, shippingCost: 0, coupon: { type: "PERCENT", value: 10 } }).discount).toBe(2500);
  });
  it("nunca deja el total negativo con descuento fijo grande", () => {
    const t = computeTotals({ items, shippingCost: 1000, coupon: { type: "FIXED", value: 999999 } });
    expect(t.discount).toBe(25000);
    expect(t.total).toBe(1000);
  });
  it("cupón de envío gratis anula el envío", () => {
    expect(computeTotals({ items, shippingCost: 1500, coupon: { type: "FREE_SHIPPING", value: 0 } }).total).toBe(25000);
  });
  it("aplica descuento por transferencia sobre subtotal menos cupón", () => {
    const t = computeTotals({ items, shippingCost: 1000, coupon: { type: "FIXED", value: 5000 }, extraPercentOff: 10 });
    expect(t.discount).toBe(5000 + 2000);
    expect(t.total).toBe(25000 - 7000 + 1000);
  });
});

describe("quoteShipping", () => {
  const cfg = { pickupEnabled: true, pickupAddress: "San Martín 100", freeShippingFrom: 50000, carrierEnabled: true, carrierName: "Andreani", carrierFlatRate: 800000, carrierDays: "3 a 5 días" };
  const zones = [{ id: "z1", name: "Centro", price: 150000, eta: "En el día", active: true }, { id: "z2", name: "Lejos", price: 300000, eta: null, active: false }];
  it("lista retiro, zonas activas y transportista", () => {
    const opts = quoteShipping(cfg, zones, 10000);
    expect(opts.map((o) => o.id)).toEqual(["pickup", "zone:z1", "carrier"]);
    expect(opts[0].price).toBe(0);
  });
  it("envío gratis desde el monto configurado (no afecta retiro)", () => {
    const opts = quoteShipping(cfg, zones, 60000);
    expect(opts.find((o) => o.id === "zone:z1")!.price).toBe(0);
    expect(opts.find((o) => o.id === "carrier")!.price).toBe(0);
  });
});

describe("payments", () => {
  it("aprueba si el monto acreditado cubre el total", () => {
    expect(reconcileCvuPayment({ total: 10000, amountReceived: 0, paymentStatus: "PENDING" }, 10000)).toEqual({ action: "approve", amountReceived: 10000 });
  });
  it("monto menor deja el pago parcial", () => {
    expect(reconcileCvuPayment({ total: 10000, amountReceived: 0, paymentStatus: "PENDING" }, 4000)).toEqual({ action: "partial", amountReceived: 4000 });
  });
  it("dos acreditaciones parciales que suman el total aprueban", () => {
    expect(reconcileCvuPayment({ total: 10000, amountReceived: 4000, paymentStatus: "PENDING" }, 6000).action).toBe("approve");
  });
  it("ya aprobado: ignora", () => {
    expect(reconcileCvuPayment({ total: 10000, amountReceived: 10000, paymentStatus: "APPROVED" }, 10000).action).toBe("ignore");
  });
  it("código de transferencia: 8 caracteres legibles en dos grupos", () => {
    expect(transferRef()).toMatch(/^[2-9A-HJKMNP-Z]{4}-[2-9A-HJKMNP-Z]{4}$/);
    expect(transferRef(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]))).toBe("2345-6789");
  });
  it("código de transferencia: no se repite entre pedidos", () => {
    const codigos = new Set(Array.from({ length: 2000 }, () => transferRef()));
    expect(codigos.size).toBe(2000);
  });
});
