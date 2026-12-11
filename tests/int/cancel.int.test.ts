import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { placeOrder } from "@/lib/checkout";
import { setOrderStatus } from "@/lib/orders";
import { baseCheckout, makeProduct, makeStore } from "./factory";

async function orderWith(opts: { stock: number; qty: number; coupon?: { code: string; uses: number; maxUses: number | null } }) {
  const s = await makeStore();
  const v = (await makeProduct(s.id, { stock: opts.stock })).variants[0];
  if (opts.coupon) await db.coupon.create({ data: { storeId: s.id, code: opts.coupon.code, type: "PERCENT", value: 10, uses: opts.coupon.uses, maxUses: opts.coupon.maxUses } });
  await placeOrder(s.slug, { ...baseCheckout, items: [{ variantId: v.id, qty: opts.qty }], paymentMethod: "TRANSFER", shippingOptionId: "pickup", coupon: opts.coupon?.code });
  const order = await db.order.findFirstOrThrow({ where: { storeId: s.id } });
  return { s, v, order };
}

describe("cancelar un pedido", () => {
  it("repone stock una sola vez aunque se cancele dos veces en paralelo", async () => {
    const { s, v, order } = await orderWith({ stock: 5, qty: 2 });
    await Promise.all([setOrderStatus(s.id, order.id, "CANCELED"), setOrderStatus(s.id, order.id, "CANCELED")]);
    expect((await db.variant.findUniqueOrThrow({ where: { id: v.id } })).stock).toBe(5);
    expect(await db.stockMovement.count({ where: { variantId: v.id, reason: "ORDER_CANCELED", refId: order.id } })).toBe(1);
    expect((await db.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe("CANCELED");
  });

  it("devuelve el uso del cupón", async () => {
    const { s, order } = await orderWith({ stock: 5, qty: 1, coupon: { code: "HOLA", uses: 0, maxUses: 1 } });
    expect((await db.coupon.findFirstOrThrow({ where: { storeId: s.id } })).uses).toBe(1);
    await setOrderStatus(s.id, order.id, "CANCELED");
    expect((await db.coupon.findFirstOrThrow({ where: { storeId: s.id } })).uses).toBe(0);
  });

  it("uses del cupón nunca queda negativo", async () => {
    const { s, order } = await orderWith({ stock: 5, qty: 1, coupon: { code: "HOLA", uses: 0, maxUses: null } });
    await db.coupon.updateMany({ where: { storeId: s.id }, data: { uses: 0 } });
    await setOrderStatus(s.id, order.id, "CANCELED");
    expect((await db.coupon.findFirstOrThrow({ where: { storeId: s.id } })).uses).toBe(0);
  });

  it("un pedido de otra tienda no se cancela", async () => {
    const { v, order } = await orderWith({ stock: 5, qty: 2 });
    const other = await makeStore();
    await setOrderStatus(other.id, order.id, "CANCELED");
    expect((await db.order.findUniqueOrThrow({ where: { id: order.id } })).status).toBe("PENDING");
    expect((await db.variant.findUniqueOrThrow({ where: { id: v.id } })).stock).toBe(3);
  });
});
