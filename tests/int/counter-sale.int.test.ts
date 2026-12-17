import { describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { SaleError, placeCounterSale, type SaleInput } from "@/lib/counter-sale";
import { setOrderStatus } from "@/lib/orders";
import { makeProduct, makeStore } from "./factory";

let n = 0;
const key = () => `venta-${"x".repeat(24)}-${n++}`;
const sale = (variantId: string, o: Partial<SaleInput> = {}): SaleInput => ({
  key: key(), items: [{ variantId, qty: 2, price: 90000 }], channel: "COUNTER", paymentMethod: "CASH", paid: true, delivered: true, ...o,
});
const stockOf = async (id: string) => (await db.variant.findUniqueOrThrow({ where: { id } })).stock;

describe("venta de mostrador", () => {
  it("descuenta stock, queda cobrada y entregada, y respeta el precio cargado", async () => {
    const s = await makeStore(), p = await makeProduct(s.id, { stock: 5 });
    const r = await placeCounterSale(s.id, sale(p.variants[0].id, { discount: 10000 }));
    const o = await db.order.findUniqueOrThrow({ where: { id: r.orderId } });
    expect(o).toMatchObject({ total: 170000, status: "DELIVERED", paymentStatus: "APPROVED", channel: "COUNTER", contactEmail: "", customerId: null });
    expect(await stockOf(p.variants[0].id)).toBe(3);
  });
  it("dos toques al mismo tiempo son una sola venta", async () => {
    const s = await makeStore(), p = await makeProduct(s.id, { stock: 5 });
    const input = sale(p.variants[0].id);
    const r = await Promise.all([placeCounterSale(s.id, input), placeCounterSale(s.id, input)]);
    expect(r[0].orderId).toBe(r[1].orderId);
    expect(await stockOf(p.variants[0].id)).toBe(3);
    expect(await db.order.count({ where: { storeId: s.id } })).toBe(1);
  });
  it("sin stock no queda nada a medias", async () => {
    const s = await makeStore(), p = await makeProduct(s.id, { stock: 1 });
    await expect(placeCounterSale(s.id, sale(p.variants[0].id))).rejects.toThrow(/quedan 1/);
    expect(await stockOf(p.variants[0].id)).toBe(1);
    expect(await db.order.count({ where: { storeId: s.id } })).toBe(0);
  });
  it("cancelar repone el stock", async () => {
    const s = await makeStore(), p = await makeProduct(s.id, { stock: 5 });
    const r = await placeCounterSale(s.id, sale(p.variants[0].id));
    await setOrderStatus(s.id, r.orderId, "CANCELED");
    expect(await stockOf(p.variants[0].id)).toBe(5);
  });
  it("no acepta productos de otra tienda ni descuentos mayores que la venta", async () => {
    const a = await makeStore(), b = await makeStore(), p = await makeProduct(b.id), q = await makeProduct(a.id);
    await expect(placeCounterSale(a.id, sale(p.variants[0].id))).rejects.toBeInstanceOf(SaleError);
    await expect(placeCounterSale(a.id, sale(q.variants[0].id, { discount: 999999 }))).rejects.toBeInstanceOf(SaleError);
  });
  it("por WhatsApp sin cobrar queda esperando el pago, con código de transferencia y dirección", async () => {
    const s = await makeStore(), p = await makeProduct(s.id);
    const r = await placeCounterSale(s.id, sale(p.variants[0].id, { channel: "WHATSAPP", paymentMethod: "TRANSFER", paid: false, delivered: false, address: "Mitre 1", shippingCost: 5000, email: "ana@test.local", name: "Ana" }));
    const o = await db.order.findUniqueOrThrow({ where: { id: r.orderId }, include: { customer: true } });
    expect(o).toMatchObject({ status: "PENDING", paymentStatus: "PENDING", shippingType: "ZONE", total: 185000 });
    expect(o.paymentRef).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(o.customer?.name).toBe("Ana");
  });
});
