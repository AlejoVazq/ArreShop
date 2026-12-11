import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { CheckoutError, placeOrder } from "@/lib/checkout";
import { baseCheckout, makeProduct, makeStore } from "./factory";

const order = (slug: string, variantId: string, adultConfirmed?: boolean) =>
  placeOrder(slug, { ...baseCheckout, items: [{ variantId, qty: 1 }], paymentMethod: "TRANSFER", shippingOptionId: "pickup", adultConfirmed });

describe("productos +18 en el checkout", () => {
  it("rechaza un pedido con producto +18 sin confirmar la edad (aunque la petición venga fabricada)", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id);
    await db.product.update({ where: { id: p.id }, data: { ageRestricted: true } });
    await expect(order(s.slug, p.variants[0].id)).rejects.toThrow(new CheckoutError("Tenés que confirmar que sos mayor de 18 para comprar estos productos"));
    await expect(order(s.slug, p.variants[0].id, false)).rejects.toBeInstanceOf(CheckoutError);
  });

  it("con la confirmación crea el pedido", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id);
    await db.product.update({ where: { id: p.id }, data: { ageRestricted: true } });
    await order(s.slug, p.variants[0].id, true);
    expect(await db.order.count({ where: { storeId: s.id } })).toBe(1);
  });

  it("una categoría +18 alcanza aunque el producto no esté marcado", async () => {
    const s = await makeStore();
    const cat = await db.category.create({ data: { storeId: s.id, name: "Parafernalia", slug: "parafernalia", ageRestricted: true } });
    const p = await makeProduct(s.id);
    await db.product.update({ where: { id: p.id }, data: { categoryId: cat.id } });
    await expect(order(s.slug, p.variants[0].id)).rejects.toThrow(/mayor de 18/);
  });

  it("sin productos +18 no hace falta confirmar", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id);
    await order(s.slug, p.variants[0].id);
    expect(await db.order.count({ where: { storeId: s.id } })).toBe(1);
  });
});
