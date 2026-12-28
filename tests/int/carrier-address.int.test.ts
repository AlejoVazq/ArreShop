import { describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { placeOrder, type CheckoutInput } from "@/lib/checkout";
import { makeProduct, makeStore } from "./factory";

describe("compra por correo", () => {
  it("pide provincia y código postal, y los guarda prolijos", async () => {
    const s = await makeStore(), p = await makeProduct(s.id);
    await db.store.update({ where: { id: s.id }, data: { carrierEnabled: true, carrierName: "Correo Argentino", carrierFlatRate: 5000, cashEnabled: true } });
    const input: CheckoutInput = { items: [{ variantId: p.variants[0].id, qty: 1 }], name: "Ana Test", email: "ana@test.local", phone: "2478400000", shippingOptionId: "carrier", address: "Mitre 1", city: "Rosario", paymentMethod: "CASH" };
    await expect(placeOrder(s.slug, input)).rejects.toThrow(/provincia/);
    await expect(placeOrder(s.slug, { ...input, province: "S", postalCode: "20" })).rejects.toThrow(/código postal/);
    await placeOrder(s.slug, { ...input, province: "S", postalCode: "s2000abc" });
    expect(await db.order.findFirstOrThrow({ where: { storeId: s.id } })).toMatchObject({ shippingProvince: "S", shippingPostalCode: "2000", shippingCity: "Rosario" });
  });
});
