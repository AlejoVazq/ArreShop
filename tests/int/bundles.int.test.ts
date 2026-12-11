import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { placeOrder, priceCart } from "@/lib/checkout";
import { setOrderStatus } from "@/lib/orders";
import { saveProduct } from "@/lib/products";
import { baseCheckout, makeProduct, makeStore } from "./factory";

const bundlePayload = (items: { variantId: string; qty: number }[], over: Record<string, unknown> = {}) => ({
  name: "Combo huerta", description: null, price: 250000, comparePrice: null, categoryId: null, published: true, featured: false, images: [],
  options: [], variants: [{ optionValues: [], price: null, stock: null, sku: null }], kind: "BUNDLE", bundleItems: items, ...over,
});

async function setup() {
  const s = await makeStore();
  const maceta = await makeProduct(s.id, { price: 100000, stock: 5 });
  const tierra = await makeProduct(s.id, { price: 80000, stock: null });
  const r = await saveProduct(s, null, bundlePayload([{ variantId: maceta.variants[0].id, qty: 2 }, { variantId: tierra.variants[0].id, qty: 1 }]));
  if ("error" in r) throw new Error(r.error);
  const combo = await db.product.findUniqueOrThrow({ where: { id: r.productId }, include: { variants: true } });
  return { s, maceta, tierra, combo };
}

describe("combos", () => {
  it("el stock del combo sale de los componentes", async () => {
    const { s, combo } = await setup();
    const [line] = await priceCart(s.id, [{ variantId: combo.variants[0].id, qty: 1 }]);
    expect(line.variant.stock).toBe(2); // 5 macetas / 2 por combo
  });

  it("vender un combo descuenta los componentes con reason BUNDLE y cancelar los repone", async () => {
    const { s, maceta, combo } = await setup();
    await placeOrder(s.slug, { ...baseCheckout, items: [{ variantId: combo.variants[0].id, qty: 2 }], paymentMethod: "TRANSFER", shippingOptionId: "pickup" });
    const order = await db.order.findFirstOrThrow({ where: { storeId: s.id } });
    expect((await db.variant.findUniqueOrThrow({ where: { id: maceta.variants[0].id } })).stock).toBe(1);
    const mv = await db.stockMovement.findMany({ where: { refId: order.id } });
    expect(mv).toEqual([expect.objectContaining({ variantId: maceta.variants[0].id, delta: -4, reason: "BUNDLE" })]);
    await setOrderStatus(s.id, order.id, "CANCELED");
    expect((await db.variant.findUniqueOrThrow({ where: { id: maceta.variants[0].id } })).stock).toBe(5);
  });

  it("si no alcanzan los componentes, no se vende", async () => {
    const { s, combo } = await setup();
    await expect(placeOrder(s.slug, { ...baseCheckout, items: [{ variantId: combo.variants[0].id, qty: 3 }], paymentMethod: "TRANSFER", shippingOptionId: "pickup" })).rejects.toThrow(/stock/);
    expect(await db.order.count()).toBe(0);
  });

  it("un combo no puede llevar otro combo, ni variantes de otra tienda, ni estar vacío", async () => {
    const { s, combo } = await setup();
    const other = await makeStore();
    const foreign = await makeProduct(other.id);
    expect(await saveProduct(s, null, bundlePayload([{ variantId: combo.variants[0].id, qty: 1 }]))).toHaveProperty("error");
    expect(await saveProduct(s, null, bundlePayload([{ variantId: foreign.variants[0].id, qty: 1 }]))).toHaveProperty("error");
    expect(await saveProduct(s, null, bundlePayload([]))).toHaveProperty("error");
  });

  it("editar un combo reemplaza los componentes", async () => {
    const { s, tierra, combo } = await setup();
    const r = await saveProduct(s, combo.id, bundlePayload([{ variantId: tierra.variants[0].id, qty: 3 }], { variants: [{ id: combo.variants[0].id, optionValues: [], price: null, stock: null, sku: null }] }));
    expect(r).toEqual({ productId: combo.id });
    expect(await db.bundleItem.findMany({ where: { bundleId: combo.id }, select: { variantId: true, qty: true } })).toEqual([{ variantId: tierra.variants[0].id, qty: 3 }]);
  });
});
