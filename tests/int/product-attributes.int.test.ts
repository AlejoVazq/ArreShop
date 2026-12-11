import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { saveProduct, type ProductPayload } from "@/lib/products";
import { makeProduct, makeStore } from "./factory";

const base = (over: Partial<ProductPayload> = {}): ProductPayload => ({
  name: "Monstera", description: null, price: 2890000, comparePrice: null, categoryId: null, published: true, featured: false,
  images: [], options: [], variants: [{ optionValues: [], price: null, stock: 5, sku: null, barcode: null }],
  attributes: {}, ageRestricted: false, ...over,
});

describe("guardar producto: ficha del rubro y código de barras", () => {
  it("guarda atributos válidos del rubro", async () => {
    const store = await makeStore({ vertical: "vivero-growshop" });
    const r = await saveProduct(store, null, base({ attributes: { luz: "Media sombra", mascotas: true, tamano: "60 cm" } }));
    if (!("productId" in r)) throw new Error(r.error);
    const p = await db.product.findUniqueOrThrow({ where: { id: r.productId } });
    expect(p.attributes).toEqual({ luz: "Media sombra", mascotas: true, tamano: "60 cm" });
  });

  it("rechaza un valor fuera de opciones con un mensaje en voseo", async () => {
    const store = await makeStore({ vertical: "vivero-growshop" });
    const r = await saveProduct(store, null, base({ attributes: { luz: "Luna llena" } }));
    expect("error" in r && r.error).toMatch(/Elegí una opción válida para "Luz"/);
  });

  it("conserva atributos de claves que el rubro ya no tiene", async () => {
    const store = await makeStore({ vertical: "general" });
    const prod = await makeProduct(store.id);
    await db.product.update({ where: { id: prod.id }, data: { attributes: { luz: "Sombra", riego: "Poco" } } });
    const r = await saveProduct(store, prod.id, base({ variants: [{ id: prod.variants[0].id, optionValues: [], price: null, stock: 10, stockOriginal: 10, sku: null, barcode: null }] }));
    if (!("productId" in r)) throw new Error(r.error);
    expect((await db.product.findUniqueOrThrow({ where: { id: prod.id } })).attributes).toEqual({ luz: "Sombra", riego: "Poco" });
  });

  it("un campo de texto vacío borra ese atributo", async () => {
    const store = await makeStore({ vertical: "vivero-growshop" });
    const prod = await makeProduct(store.id);
    await db.product.update({ where: { id: prod.id }, data: { attributes: { tamano: "40 cm", luz: "Sombra" } } });
    const r = await saveProduct(store, prod.id, base({ attributes: { tamano: "", luz: "Sombra" }, variants: [{ id: prod.variants[0].id, optionValues: [], price: null, stock: 10, stockOriginal: 10, sku: null, barcode: null }] }));
    if (!("productId" in r)) throw new Error(r.error);
    expect((await db.product.findUniqueOrThrow({ where: { id: prod.id } })).attributes).toEqual({ luz: "Sombra" });
  });

  it("guarda el código de barras por variante y la marca +18", async () => {
    const store = await makeStore();
    const r = await saveProduct(store, null, base({ ageRestricted: true, variants: [{ optionValues: [], price: null, stock: 1, sku: null, barcode: "7790001000017" }] }));
    if (!("productId" in r)) throw new Error(r.error);
    const p = await db.product.findUniqueOrThrow({ where: { id: r.productId }, include: { variants: true } });
    expect(p.ageRestricted).toBe(true);
    expect(p.variants[0].barcode).toBe("7790001000017");
  });

  it("rechaza un código repetido dentro de la misma tienda, pero no en otra", async () => {
    const store = await makeStore();
    const other = await makeProduct(store.id);
    await db.variant.update({ where: { id: other.variants[0].id }, data: { barcode: "2000000000999" } });
    const r = await saveProduct(store, null, base({ variants: [{ optionValues: [], price: null, stock: 1, sku: null, barcode: "2000000000999" }] }));
    expect("error" in r && r.error).toBe(`Ese código ya lo usa ${other.name}`);
    const store2 = await makeStore();
    expect("productId" in (await saveProduct(store2, null, base({ variants: [{ optionValues: [], price: null, stock: 1, sku: null, barcode: "2000000000999" }] })))).toBe(true);
  });

  it("rechaza el mismo código en dos variantes del mismo producto", async () => {
    const store = await makeStore();
    const r = await saveProduct(store, null, base({
      options: [{ name: "Tamaño", values: ["N°12", "N°16"] }],
      variants: [
        { optionValues: ["N°12"], price: null, stock: 1, sku: null, barcode: "2000000000123" },
        { optionValues: ["N°16"], price: null, stock: 1, sku: null, barcode: "2000000000123" },
      ],
    }));
    expect("error" in r && r.error).toMatch(/2000000000123/);
  });
});
