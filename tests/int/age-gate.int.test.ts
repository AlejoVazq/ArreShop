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

  it("una sección +18 alcanza aunque producto y categoría no estén marcados", async () => {
    const s = await makeStore();
    const sec = await db.section.create({ data: { storeId: s.id, name: "Grow", slug: "grow", ageRestricted: true } });
    const cat = await db.category.create({ data: { storeId: s.id, name: "Indoor", slug: "indoor", sectionId: sec.id } });
    const p = await makeProduct(s.id);
    await db.product.update({ where: { id: p.id }, data: { categoryId: cat.id } });
    await expect(order(s.slug, p.variants[0].id)).rejects.toThrow(new CheckoutError("Tenés que confirmar que sos mayor de 18 para comprar estos productos"));
    await order(s.slug, p.variants[0].id, true);
    expect(await db.order.count({ where: { storeId: s.id } })).toBe(1);
  });

  it("un combo con un producto +18 pide la edad", async () => {
    const s = await makeStore();
    const a = await makeProduct(s.id);
    await db.product.update({ where: { id: a.id }, data: { ageRestricted: true } });
    const b = await db.product.create({
      data: {
        storeId: s.id, name: "Combo", slug: "combo", price: 100000, kind: "BUNDLE",
        variants: { create: [{ title: "", optionValues: [], stock: null }] },
        bundleItems: { create: [{ variantId: a.variants[0].id, qty: 1 }] },
      },
      include: { variants: true },
    });
    await expect(order(s.slug, b.variants[0].id)).rejects.toThrow(/mayor de 18/);
  });

  it("en una tienda adultOnly todo pide la edad", async () => {
    const s = await makeStore({ adultOnly: true });
    const p = await makeProduct(s.id);
    await expect(order(s.slug, p.variants[0].id)).rejects.toThrow(/mayor de 18/);
  });
});
