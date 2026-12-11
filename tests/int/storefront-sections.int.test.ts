import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { homeCategories, homeSections } from "@/lib/store-public";
import { makeProduct, makeStore } from "./factory";

async function sectionWith(storeId: string, slug: string, sortOrder: number, products: number, ageRestricted = false, published = true) {
  const sec = await db.section.create({ data: { storeId, name: slug, slug, sortOrder, ageRestricted, description: `Sección ${slug}` } });
  const cat = await db.category.create({ data: { storeId, name: `Cat ${slug}`, slug: `cat-${slug}`, sectionId: sec.id } });
  for (let i = 0; i < products; i++) {
    const p = await makeProduct(storeId);
    await db.product.update({ where: { id: p.id }, data: { categoryId: cat.id, published } });
  }
  return sec;
}

describe("secciones en la portada", () => {
  it("una tienda sin secciones no muestra el bloque", async () => {
    const s = await makeStore();
    expect(await homeSections(s.id)).toEqual([]);
  });

  it("con una sola sección no muestra el bloque", async () => {
    const s = await makeStore();
    await sectionWith(s.id, "vivero", 0, 2);
    expect(await homeSections(s.id)).toEqual([]);
  });

  it("con dos secciones con productos las muestra en orden, con cantidad y +18", async () => {
    const s = await makeStore();
    await sectionWith(s.id, "grow", 1, 1, true);
    await sectionWith(s.id, "vivero", 0, 3);
    const r = await homeSections(s.id);
    expect(r.map((x) => [x.slug, x.count, x.ageRestricted])).toEqual([["vivero", 3, false], ["grow", 1, true]]);
    expect(r[0].description).toBe("Sección vivero");
  });

  it("la foto de la tarjeta sale de la primera categoría de la sección en el orden de la tienda", async () => {
    const s = await makeStore();
    const vivero = await db.section.create({ data: { storeId: s.id, name: "Vivero", slug: "vivero", sortOrder: 0 } });
    await sectionWith(s.id, "grow", 1, 1, true);
    // Se crea primero la categoría que va última en el orden, para que el orden de inserción no coincida.
    const last = await db.category.create({ data: { storeId: s.id, name: "Herramientas", slug: "herramientas", sortOrder: 5, sectionId: vivero.id } });
    const first = await db.category.create({ data: { storeId: s.id, name: "Plantas", slug: "plantas", sortOrder: 0, sectionId: vivero.id } });
    for (const [cat, url] of [[last, "/guantes.jpg"], [first, "/monstera.jpg"]] as const) {
      const p = await makeProduct(s.id);
      await db.product.update({ where: { id: p.id }, data: { categoryId: cat.id, images: { create: [{ url }] } } });
    }
    expect((await homeSections(s.id))[0].image).toBe("/monstera.jpg");
  });

  it("una sección sin productos publicados no cuenta", async () => {
    const s = await makeStore();
    await sectionWith(s.id, "vivero", 0, 2);
    await sectionWith(s.id, "grow", 1, 2, true, false);
    expect(await homeSections(s.id)).toEqual([]);
  });
});

describe("miniaturas de la portada sin contenido +18", () => {
  async function withPhoto(storeId: string, categoryId: string, url: string, data: Record<string, unknown> = {}) {
    const p = await makeProduct(storeId);
    return db.product.update({ where: { id: p.id }, data: { categoryId, featured: true, images: { create: [{ url }] }, ...data } });
  }

  it("la tarjeta de una sección común no usa la foto de un producto +18 ni de una categoría +18", async () => {
    const s = await makeStore();
    const vivero = await db.section.create({ data: { storeId: s.id, name: "Vivero", slug: "vivero", sortOrder: 0 } });
    await sectionWith(s.id, "grow", 1, 1, true);
    const adultCat = await db.category.create({ data: { storeId: s.id, name: "Pipas", slug: "pipas", sortOrder: 0, ageRestricted: true, sectionId: vivero.id } });
    const plants = await db.category.create({ data: { storeId: s.id, name: "Plantas", slug: "plantas", sortOrder: 1, sectionId: vivero.id } });
    await withPhoto(s.id, adultCat.id, "/pipa.jpg");
    await withPhoto(s.id, plants.id, "/suelto-18.jpg", { ageRestricted: true });
    await withPhoto(s.id, plants.id, "/monstera.jpg", { featured: false });
    expect((await homeSections(s.id))[0].image).toBe("/monstera.jpg");
  });

  it("la miniatura de una categoría común salta los productos +18 y los combos con algo +18", async () => {
    const s = await makeStore();
    const cat = await db.category.create({ data: { storeId: s.id, name: "Kits", slug: "kits" } });
    const adultCat = await db.category.create({ data: { storeId: s.id, name: "Pipas", slug: "pipas", ageRestricted: true } });
    const pipe = await withPhoto(s.id, adultCat.id, "/pipa.jpg");
    const pipeVariant = await db.variant.findFirstOrThrow({ where: { productId: pipe.id } });
    await withPhoto(s.id, cat.id, "/suelto-18.jpg", { ageRestricted: true });
    await withPhoto(s.id, cat.id, "/combo.jpg", { kind: "BUNDLE", bundleItems: { create: [{ variantId: pipeVariant.id, qty: 1 }] } });
    await withPhoto(s.id, cat.id, "/maceta.jpg", { featured: false });
    const kits = (await homeCategories(s.id, false)).find((c) => c.id === cat.id)!;
    expect(kits.products[0]?.images[0]?.url).toBe("/maceta.jpg");
  });

  it("en una tienda +18 al entrar las miniaturas usan cualquier producto", async () => {
    const s = await makeStore({ adultOnly: true });
    const cat = await db.category.create({ data: { storeId: s.id, name: "Pipas", slug: "pipas", ageRestricted: true } });
    await withPhoto(s.id, cat.id, "/pipa.jpg", { ageRestricted: true });
    expect((await homeCategories(s.id, true))[0].products[0]?.images[0]?.url).toBe("/pipa.jpg");
  });
});
