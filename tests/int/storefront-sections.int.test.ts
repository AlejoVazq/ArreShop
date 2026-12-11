import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { homeSections } from "@/lib/store-public";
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

  it("una sección sin productos publicados no cuenta", async () => {
    const s = await makeStore();
    await sectionWith(s.id, "vivero", 0, 2);
    await sectionWith(s.id, "grow", 1, 2, true, false);
    expect(await homeSections(s.id)).toEqual([]);
  });
});
