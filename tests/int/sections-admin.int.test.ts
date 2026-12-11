import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { setCategorySection } from "@/lib/sections";
import { makeStore } from "./factory";

describe("asignar sección a una categoría", () => {
  it("asigna una sección de la misma tienda", async () => {
    const s = await makeStore();
    const sec = await db.section.create({ data: { storeId: s.id, name: "Grow", slug: "grow" } });
    const cat = await db.category.create({ data: { storeId: s.id, name: "Indoor", slug: "indoor" } });
    await setCategorySection(s.id, cat.id, sec.id);
    expect((await db.category.findUniqueOrThrow({ where: { id: cat.id } })).sectionId).toBe(sec.id);
    await setCategorySection(s.id, cat.id, null);
    expect((await db.category.findUniqueOrThrow({ where: { id: cat.id } })).sectionId).toBeNull();
  });

  it("no asigna una sección de otra tienda", async () => {
    const s = await makeStore();
    const other = await makeStore();
    const foreign = await db.section.create({ data: { storeId: other.id, name: "Grow", slug: "grow" } });
    const cat = await db.category.create({ data: { storeId: s.id, name: "Indoor", slug: "indoor" } });
    await setCategorySection(s.id, cat.id, foreign.id);
    expect((await db.category.findUniqueOrThrow({ where: { id: cat.id } })).sectionId).toBeNull();
  });

  it("no toca categorías de otra tienda", async () => {
    const s = await makeStore();
    const other = await makeStore();
    const sec = await db.section.create({ data: { storeId: s.id, name: "Grow", slug: "grow" } });
    const cat = await db.category.create({ data: { storeId: other.id, name: "Indoor", slug: "indoor" } });
    await setCategorySection(s.id, cat.id, sec.id);
    expect((await db.category.findUniqueOrThrow({ where: { id: cat.id } })).sectionId).toBeNull();
  });
});
