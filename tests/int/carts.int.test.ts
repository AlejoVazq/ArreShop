import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { restoreCart, saveCartDraft } from "@/lib/carts";
import { placeOrder } from "@/lib/checkout";
import { baseCheckout, makeProduct, makeStore } from "./factory";

let n = 0;
const tok = () => `tok${Date.now().toString(36)}${n++}xxxxxxxx`;

describe("carritos persistidos", () => {
  it("guardar dos veces el mismo token actualiza y no duplica", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id, { price: 150000 });
    const t = tok();
    await saveCartDraft(s.slug, t, { items: [{ variantId: p.variants[0].id, qty: 1 }] });
    await saveCartDraft(s.slug, t, { items: [{ variantId: p.variants[0].id, qty: 3 }], email: "ana@test.local", name: "Ana" });
    const carts = await db.cart.findMany({ where: { storeId: s.id } });
    expect(carts).toHaveLength(1);
    expect(carts[0].email).toBe("ana@test.local");
    expect(carts[0].subtotal).toBe(450000);
  });

  it("placeOrder con el token marca el carrito CONVERTED con el pedido", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id);
    const t = tok();
    await saveCartDraft(s.slug, t, { items: [{ variantId: p.variants[0].id, qty: 1 }], email: "ana@test.local" });
    await placeOrder(s.slug, { ...baseCheckout, items: [{ variantId: p.variants[0].id, qty: 1 }], paymentMethod: "TRANSFER", shippingOptionId: "pickup", cartToken: t });
    const c = await db.cart.findUniqueOrThrow({ where: { token: t } });
    expect(c.status).toBe("CONVERTED");
    expect(c.orderId).toBeTruthy();
  });

  it("restore omite variantes borradas o sin stock y las lista en missing", async () => {
    const s = await makeStore();
    const ok = await makeProduct(s.id);
    const gone = await makeProduct(s.id);
    const empty = await makeProduct(s.id, { stock: 0 });
    const t = tok();
    await saveCartDraft(s.slug, t, { items: [ok, gone, empty].map((p) => ({ variantId: p.variants[0].id, qty: 1 })) });
    await db.product.delete({ where: { id: gone.id } });
    const r = await restoreCart(s.slug, t);
    expect(r.lines.map((l) => l.variantId)).toEqual([ok.variants[0].id]);
    expect(r.missing).toHaveLength(2);
    expect(r.missing).toContain(empty.name);
  });

  it("el token de otra tienda devuelve vacío", async () => {
    const a = await makeStore();
    const b = await makeStore();
    const p = await makeProduct(a.id);
    const t = tok();
    await saveCartDraft(a.slug, t, { items: [{ variantId: p.variants[0].id, qty: 1 }] });
    expect(await restoreCart(b.slug, t)).toEqual({ lines: [], missing: [] });
    // ni guardar con el token ajeno pisa el carrito de la otra tienda
    await saveCartDraft(b.slug, t, { items: [] });
    expect((await db.cart.findUniqueOrThrow({ where: { token: t } })).storeId).toBe(a.id);
  });
});
