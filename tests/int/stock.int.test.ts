import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { applyStockChange, setStockManually } from "@/lib/stock";
import { CheckoutError, placeOrder } from "@/lib/checkout";
import { baseCheckout, makeProduct, makeStore } from "./factory";

const stockOf = async (id: string) => (await db.variant.findUniqueOrThrow({ where: { id } })).stock;

describe("applyStockChange", () => {
  it("descuenta y registra movimiento", async () => {
    const s = await makeStore();
    const v = (await makeProduct(s.id, { stock: 5 })).variants[0];
    const r = await db.$transaction((tx) => applyStockChange(tx, { storeId: s.id, variantId: v.id, delta: -2, reason: "MANUAL", refId: "x" }));
    expect(r).toEqual({ ok: true, stockAfter: 3 });
    expect(await stockOf(v.id)).toBe(3);
    const m = await db.stockMovement.findMany({ where: { variantId: v.id } });
    expect(m).toHaveLength(1);
    expect(m[0]).toMatchObject({ delta: -2, stockAfter: 3, reason: "MANUAL", refId: "x", storeId: s.id });
  });

  it("no permite negativo", async () => {
    const s = await makeStore();
    const v = (await makeProduct(s.id, { stock: 1 })).variants[0];
    const r = await db.$transaction((tx) => applyStockChange(tx, { storeId: s.id, variantId: v.id, delta: -2, reason: "MANUAL" }));
    expect(r).toEqual({ ok: false, available: 1 });
    expect(await stockOf(v.id)).toBe(1);
    expect(await db.stockMovement.count()).toBe(0);
  });

  it("allowNegative deja stock -1", async () => {
    const s = await makeStore();
    const v = (await makeProduct(s.id, { stock: 1 })).variants[0];
    const r = await db.$transaction((tx) => applyStockChange(tx, { storeId: s.id, variantId: v.id, delta: -2, reason: "POS_SALE", allowNegative: true }));
    expect(r).toEqual({ ok: true, stockAfter: -1 });
  });

  it("stock null no registra", async () => {
    const s = await makeStore();
    const v = (await makeProduct(s.id, { stock: null })).variants[0];
    const r = await db.$transaction((tx) => applyStockChange(tx, { storeId: s.id, variantId: v.id, delta: -3, reason: "MANUAL" }));
    expect(r).toEqual({ ok: true, stockAfter: null });
    expect(await db.stockMovement.count()).toBe(0);
  });

  it("no toca variantes de otra tienda", async () => {
    const a = await makeStore();
    const b = await makeStore();
    const v = (await makeProduct(b.id, { stock: 5 })).variants[0];
    await expect(db.$transaction((tx) => applyStockChange(tx, { storeId: a.id, variantId: v.id, delta: -1, reason: "MANUAL" }))).rejects.toThrow();
    expect(await stockOf(v.id)).toBe(5);
  });
});

describe("placeOrder y el libro de stock", () => {
  it("registra el movimiento ONLINE_ORDER con el id del pedido", async () => {
    const s = await makeStore();
    const v = (await makeProduct(s.id, { stock: 4 })).variants[0];
    await placeOrder(s.slug, { ...baseCheckout, items: [{ variantId: v.id, qty: 3 }], paymentMethod: "TRANSFER", shippingOptionId: "pickup" });
    const order = await db.order.findFirstOrThrow({ where: { storeId: s.id } });
    const m = await db.stockMovement.findFirstOrThrow({ where: { variantId: v.id } });
    expect(m).toMatchObject({ delta: -3, reason: "ONLINE_ORDER", refId: order.id, stockAfter: 1 });
  });

  it("concurrencia: dos compras por la última unidad, solo una pasa", async () => {
    const s = await makeStore();
    const v = (await makeProduct(s.id, { stock: 1 })).variants[0];
    const buy = () => placeOrder(s.slug, { ...baseCheckout, items: [{ variantId: v.id, qty: 1 }], paymentMethod: "TRANSFER", shippingOptionId: "pickup" });
    const res = await Promise.allSettled([buy(), buy()]);
    expect(res.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const rejected = res.find((r) => r.status === "rejected") as PromiseRejectedResult;
    expect(rejected.reason).toBeInstanceOf(CheckoutError);
    expect(await stockOf(v.id)).toBe(0);
    expect(await db.stockMovement.count({ where: { variantId: v.id } })).toBe(1);
    expect(await db.order.count({ where: { storeId: s.id } })).toBe(1);
  });
});

describe("setStockManually", () => {
  it("registra la diferencia como MANUAL", async () => {
    const s = await makeStore();
    const v = (await makeProduct(s.id, { stock: 5 })).variants[0];
    await setStockManually(s.id, v.id, 12);
    expect(await stockOf(v.id)).toBe(12);
    expect(await db.stockMovement.findFirstOrThrow({ where: { variantId: v.id } })).toMatchObject({ delta: 7, reason: "MANUAL", stockAfter: 12 });
  });
  it("pasar a ilimitado no registra movimiento", async () => {
    const s = await makeStore();
    const v = (await makeProduct(s.id, { stock: 5 })).variants[0];
    await setStockManually(s.id, v.id, null);
    expect(await stockOf(v.id)).toBeNull();
    expect(await db.stockMovement.count()).toBe(0);
  });
});

describe("applyStockEdit", () => {
  it("guardar sin tocar el stock no repone lo vendido mientras el form estaba abierto", async () => {
    const { applyStockEdit } = await import("@/lib/stock");
    const s = await makeStore();
    const v = (await makeProduct(s.id, { stock: 5 })).variants[0];
    await db.$transaction((tx) => applyStockChange(tx, { storeId: s.id, variantId: v.id, delta: -2, reason: "ONLINE_ORDER" }));
    await applyStockEdit(s.id, v.id, { kind: "none" });
    expect(await stockOf(v.id)).toBe(3);
  });
  it("un +2 en el form suma 2 sobre el stock actual", async () => {
    const { applyStockEdit } = await import("@/lib/stock");
    const s = await makeStore();
    const v = (await makeProduct(s.id, { stock: 5 })).variants[0];
    await db.$transaction((tx) => applyStockChange(tx, { storeId: s.id, variantId: v.id, delta: -2, reason: "ONLINE_ORDER" }));
    await applyStockEdit(s.id, v.id, { kind: "delta", delta: 2 });
    expect(await stockOf(v.id)).toBe(5);
    expect(await db.stockMovement.count({ where: { variantId: v.id, reason: "MANUAL", delta: 2 } })).toBe(1);
  });
});
