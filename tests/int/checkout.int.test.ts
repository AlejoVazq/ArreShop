import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { placeOrder } from "@/lib/checkout";
import { baseCheckout, makeProduct, makeStore } from "./factory";

describe("placeOrder", () => {
  it("descuenta stock y crea el pedido", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id, { price: 100000, stock: 3 });
    const r = await placeOrder(s.slug, { ...baseCheckout, items: [{ variantId: p.variants[0].id, qty: 2 }], paymentMethod: "TRANSFER", shippingOptionId: "pickup" });
    expect(r.redirectUrl).toMatch(new RegExp(`^/${s.slug}/pedido/`));
    expect((await db.variant.findUniqueOrThrow({ where: { id: p.variants[0].id } })).stock).toBe(1);
    expect(await db.order.count({ where: { storeId: s.id } })).toBe(1);
  });
});
