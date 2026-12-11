import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { createSection, moveSection, renameSection, setCategorySection } from "@/lib/sections";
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

describe("secciones desde el panel", () => {
  const order = async (storeId: string) => (await db.section.findMany({ where: { storeId }, orderBy: { sortOrder: "asc" } })).map((x) => x.name);

  it("renombrar mantiene el link (?seccion=) de la sección", async () => {
    const s = await makeStore();
    const sec = await createSection(s.id, "Grow");
    await renameSection(s.id, sec.id, "Growshop", "Indoor y más");
    const after = await db.section.findUniqueOrThrow({ where: { id: sec.id } });
    expect(after).toMatchObject({ name: "Growshop", slug: "grow", description: "Indoor y más" });
  });

  it("una sección nueva va al final aunque antes se haya borrado otra", async () => {
    const s = await makeStore();
    const a = await createSection(s.id, "A");
    await createSection(s.id, "B");
    await db.section.delete({ where: { id: a.id } });
    await createSection(s.id, "C");
    expect(await order(s.id)).toEqual(["B", "C"]);
  });

  it("subir y bajar secciones", async () => {
    const s = await makeStore();
    await createSection(s.id, "Vivero");
    const grow = await createSection(s.id, "Grow");
    await createSection(s.id, "Ofertas");
    await moveSection(s.id, grow.id, "up");
    expect(await order(s.id)).toEqual(["Grow", "Vivero", "Ofertas"]);
    await moveSection(s.id, grow.id, "up");
    expect(await order(s.id)).toEqual(["Grow", "Vivero", "Ofertas"]);
    await moveSection(s.id, grow.id, "down");
    expect(await order(s.id)).toEqual(["Vivero", "Grow", "Ofertas"]);
  });

  it("no mueve secciones de otra tienda", async () => {
    const s = await makeStore();
    const other = await makeStore();
    await createSection(other.id, "X");
    const y = await createSection(other.id, "Y");
    await moveSection(s.id, y.id, "up");
    expect(await order(other.id)).toEqual(["X", "Y"]);
  });

  it("dos secciones con el mismo nombre creadas a la vez no tiran error", async () => {
    const s = await makeStore();
    const made = await Promise.all([createSection(s.id, "Grow"), createSection(s.id, "Grow"), createSection(s.id, "Grow")]);
    expect(new Set(made.map((x) => x.slug)).size).toBe(3);
  });
});
