import { describe, expect, it } from "vitest";
import { db } from "@/lib/db";
import { parseCsv } from "@/lib/domain/csv";
import type { PriceOp } from "@/lib/domain/price-bulk";
import { readSheet } from "@/lib/domain/product-sheet";
import { applyPrices, previewPrices, undoPrices } from "@/lib/price-changes";
import { exportProducts, previewImport, runImport } from "@/lib/product-import";
import { makeProduct, makeStore } from "./factory";

const op: PriceOp = { dir: "up", unit: "percent", value: 10, round: 0, asOffer: false };
const ref = (s: { id: string }) => ({ id: s.id, vertical: null, subscription: null });
const sheet = (csv: string) => { const r = readSheet(parseCsv(csv)); if ("error" in r) throw new Error(r.error); return r.products; };

describe("precios en masa", () => {
  it("cambia solo los de la tienda, y deshacer los devuelve", async () => {
    const s = await makeStore(), other = await makeStore();
    const p = await makeProduct(s.id, { price: 100000 }), q = await makeProduct(other.id, { price: 100000 });
    await db.variant.update({ where: { id: p.variants[0].id }, data: { price: 50000 } });
    await db.product.update({ where: { id: p.id }, data: { comparePrice: 200000 } });
    const pre = (await previewPrices(s.id, "", op))!;
    expect(pre.count).toBe(2);
    expect(await applyPrices(s.id, "", op, pre.key)).toEqual({ count: 2 });
    expect(await db.product.findUniqueOrThrow({ where: { id: p.id }, include: { variants: true } })).toMatchObject({ price: 110000, comparePrice: 220000, variants: [{ price: 55000 }] });
    expect((await db.product.findUniqueOrThrow({ where: { id: q.id } })).price).toBe(100000);
    const c = await db.priceChange.findFirstOrThrow({ where: { storeId: s.id } });
    expect(await undoPrices(other.id, c.id)).toBeNull();
    expect(await undoPrices(s.id, c.id)).toEqual({ restored: 2, kept: 0 });
    expect(await undoPrices(s.id, c.id)).toBeNull();
    expect(await db.product.findUniqueOrThrow({ where: { id: p.id } })).toMatchObject({ price: 100000, comparePrice: 200000 });
  });
  it("si un precio cambió entre mirar y confirmar, no toca nada", async () => {
    const s = await makeStore(), p = await makeProduct(s.id, { price: 100000 });
    const pre = (await previewPrices(s.id, "", op))!;
    await db.product.update({ where: { id: p.id }, data: { price: 120000 } });
    expect(await applyPrices(s.id, "", op, pre.key)).toHaveProperty("error");
    expect((await db.product.findUniqueOrThrow({ where: { id: p.id } })).price).toBe(120000);
  });
  it("deshacer respeta lo que se editó después", async () => {
    const s = await makeStore(), p = await makeProduct(s.id, { price: 100000 });
    await applyPrices(s.id, "", op, (await previewPrices(s.id, "", op))!.key);
    await db.product.update({ where: { id: p.id }, data: { price: 77700 } });
    const c = await db.priceChange.findFirstOrThrow({ where: { storeId: s.id } });
    expect(await undoPrices(s.id, c.id)).toEqual({ restored: 0, kept: 1 });
    expect((await db.product.findUniqueOrThrow({ where: { id: p.id } })).price).toBe(77700);
  });
});

describe("importar productos", () => {
  it("crea con variantes y categoría nueva, y volver a importar lo exportado no cambia nada", async () => {
    const s = await makeStore();
    const r = await runImport(ref(s), sheet("Nombre;Precio;Categoría;Opción 1;Valor 1;Stock;Peso (g)\nRemera;10.000;Ropa;Talle;S;3;200\nRemera;;;;M;4;\nGorra;5000,50;ropa;;;;"), { stock: false });
    expect(r.map((x) => x.action)).toEqual(["new", "new"]);
    expect(await db.category.count({ where: { storeId: s.id } })).toBe(1);
    const before = await exportProducts(s.id);
    expect(before).toContain("5000,50");
    const again = await runImport(ref(s), sheet(before), { stock: true });
    expect(again.every((x) => x.action === "update")).toBe(true);
    expect(await exportProducts(s.id)).toBe(before);
    expect(await db.product.count({ where: { storeId: s.id } })).toBe(2);
  });
  it("actualizar conserva fotos y stock, salvo que se pida", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id, { stock: 7 });
    await db.productImage.create({ data: { productId: p.id, url: "/x.webp" } });
    const csv = `Nombre;Precio;Stock\n${p.name};2000;1`;
    await runImport(ref(s), sheet(csv), { stock: false });
    const a = await db.product.findUniqueOrThrow({ where: { id: p.id }, include: { variants: true, images: true } });
    expect(a).toMatchObject({ price: 200000, variants: [{ id: p.variants[0].id, stock: 7 }], images: [{ url: "/x.webp" }] });
    await runImport(ref(s), sheet(csv), { stock: true });
    expect((await db.variant.findUniqueOrThrow({ where: { id: p.variants[0].id } })).stock).toBe(1);
  });
  it("un renglón con error no frena a los demás, y un ID ajeno no se toca", async () => {
    const s = await makeStore(), other = await makeStore(), q = await makeProduct(other.id, { price: 100000 });
    const rows = sheet(`ID;Nombre;Precio\n;Yerba;abc\n${q.id};Robado;1\n;Azúcar;1500`);
    expect((await previewImport(ref(s), rows)).map((x) => x.action)).toEqual(["error", "error", "new"]);
    await runImport(ref(s), rows, { stock: true });
    expect((await db.product.findMany({ where: { storeId: s.id } })).map((x) => x.name)).toEqual(["Azúcar"]);
    expect((await db.product.findUniqueOrThrow({ where: { id: q.id } })).price).toBe(100000);
  });
});
