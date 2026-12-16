import { describe, it, expect } from "vitest";
import { applyPromotions, nextPromoHint, promoFor, promoHintText, promoLabel, type Promo, type PromoLine } from "@/lib/domain/promotions";
import { bestTotals, computeTotals } from "@/lib/domain/cart";

const K = 100_000; // $1.000 en centavos
const promo = (o: Partial<Promo>): Promo => ({ id: "x", name: "2x1 en remeras", type: "N_FOR_M", buyQty: 2, payQty: 1, packPrice: null, productIds: [], categoryIds: ["rem"], ...o });
const line = (price: number, qty = 1, o: Partial<PromoLine> = {}): PromoLine => ({ productId: `p${price}`, categoryId: "rem", unitPrice: price * K, qty, isBundle: false, ...o });
const P21 = promo({});
const PACK = promo({ id: "b", name: "3 básicas", type: "N_FOR_PRICE", buyQty: 3, payQty: null, packPrice: 62 * K, categoryIds: ["bas"] });
const off = (l: PromoLine[], p: Promo[]) => applyPromotions(l, p).discount / K;

describe("llevá N, pagá M", () => {
  it("2x1: la gratis es la más barata", () => {
    expect(off([line(48, 2)], [P21])).toBe(48);
    expect(off([line(48), line(55)], [P21])).toBe(48);
    expect(off([line(48, 1)], [P21])).toBe(0);
    expect(off([line(48, 3)], [P21])).toBe(48);
    expect(off([line(60), line(50), line(40), line(30)], [P21])).toBe(50 + 30);
  });
  it("3x2", () => {
    const p = promo({ buyQty: 3, payQty: 2 });
    expect(off([line(40, 2), line(30)], [p])).toBe(30);
    expect(off([line(40, 2)], [p])).toBe(0);
  });
});

describe("llevá N por $X", () => {
  it("descuenta la diferencia", () => {
    expect(off([line(26, 3, { categoryId: "bas" })], [PACK])).toBe(16);
  });
  it("nunca sube el precio", () => {
    expect(off([line(20, 3, { categoryId: "bas" })], [PACK])).toBe(0);
  });
});

describe("alcance", () => {
  it("combos y otras categorías quedan afuera; un producto suelto puede entrar por id", () => {
    expect(off([line(48, 2, { isBundle: true })], [P21])).toBe(0);
    expect(off([line(48, 2, { categoryId: null })], [P21])).toBe(0);
    expect(off([line(48, 2, { categoryId: null, productId: "z" })], [promo({ categoryIds: [], productIds: ["z"] })])).toBe(48);
  });
  it("una unidad entra en una sola promo, en el orden del comercio", () => {
    const r = applyPromotions([line(50, 3)], [P21, promo({ id: "y", name: "otra", buyQty: 3, payQty: 2 })]);
    expect(r.discount).toBe(50 * K);
    expect(r.applied.map((a) => a.id)).toEqual(["x"]);
  });
  it("un pack que no conviene deja las unidades libres para la promo siguiente", () => {
    const caro = promo({ id: "c", type: "N_FOR_PRICE", buyQty: 2, payQty: null, packPrice: 999 * K });
    expect(off([line(50, 2)], [caro, P21])).toBe(50);
  });
  it("una promo mal cargada no regala nada", () => {
    expect(off([line(50, 4)], [promo({ payQty: null }), promo({ buyQty: 0 }), promo({ payQty: 2 })])).toBe(0);
  });
});

describe("textos y avisos", () => {
  it("etiquetas", () => {
    expect(promoLabel(P21)).toBe("2x1");
    expect(promoLabel(PACK)).toBe("3 por $ 62.000");
  });
  it("avisa lo que falta, solo si ya hay algo que cuenta", () => {
    const h = nextPromoHint([line(48)], [P21])!;
    expect(h.missing).toBe(1);
    expect(promoHintText(h)).toBe("Sumá 1 más y es gratis (2x1 en remeras)");
    expect(nextPromoHint([line(48, 2)], [P21])).toBeNull();
    expect(nextPromoHint([], [P21])).toBeNull();
    expect(promoHintText(nextPromoHint([line(26, 1, { categoryId: "bas" })], [PACK])!)).toBe("Sumá 2 más y llevás 3 por $ 62.000");
  });
  it("promoFor encuentra la primera que aplica al producto", () => {
    expect(promoFor({ id: "q", categoryId: "rem", kind: "SIMPLE" }, [PACK, P21])).toBe(P21);
    expect(promoFor({ id: "q", categoryId: "rem", kind: "BUNDLE" }, [P21])).toBeNull();
  });
});

describe("totales con promo", () => {
  const items = [{ unitPrice: 48 * K, qty: 2 }];
  it("sin promo da lo mismo que siempre", () => {
    expect(computeTotals({ items, shippingCost: 5 * K, extraPercentOff: 15 })).toEqual({ subtotal: 96 * K, discount: 14.4 * K, shipping: 5 * K, total: 86.6 * K });
    expect(bestTotals({ items, shipping: { withPromo: 5 * K, plain: 5 * K }, promoDiscount: 0, coupon: null, extraPercentOff: 15 }).totals.total).toBe(86.6 * K);
  });
  it("el % de transferencia se calcula sobre lo que queda después de la promo", () => {
    const t = computeTotals({ items, shippingCost: 0, promoDiscount: 48 * K, extraPercentOff: 15 });
    expect(t.total).toBe(4_080_000);
  });
  it("cupón y promo no se suman: queda el total más bajo", () => {
    const free = { withPromo: 0, plain: 0 };
    const a = bestTotals({ items, shipping: free, promoDiscount: 48 * K, coupon: { type: "PERCENT", value: 10 } });
    expect([a.uses, a.totals.total]).toEqual(["promo", 48 * K]);
    const b = bestTotals({ items, shipping: free, promoDiscount: 5 * K, coupon: { type: "PERCENT", value: 50 } });
    expect([b.uses, b.totals.total]).toEqual(["coupon", 48 * K]);
  });
  it("el envío que corresponde depende de cuál se usa, y la promo no se usa si por el envío sale más caro", () => {
    const shipping = { withPromo: 8 * K, plain: 0 };
    expect(bestTotals({ items, shipping, promoDiscount: 48 * K, coupon: null }).totals.shipping).toBe(8 * K);
    expect(bestTotals({ items, shipping, promoDiscount: 2 * K, coupon: null })).toMatchObject({ uses: "none", totals: { total: 96 * K } });
  });
});
