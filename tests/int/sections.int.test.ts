import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { makeStore } from "./factory";

describe("secciones de categorías", () => {
  it("borrar una sección deja sus categorías sin sección", async () => {
    const s = await makeStore();
    const sec = await db.section.create({ data: { storeId: s.id, name: "Grow", slug: "grow", ageRestricted: true } });
    const cat = await db.category.create({ data: { storeId: s.id, name: "Indoor", slug: "indoor", sectionId: sec.id } });
    await db.section.delete({ where: { id: sec.id } });
    expect((await db.category.findUniqueOrThrow({ where: { id: cat.id } })).sectionId).toBeNull();
  });
});
