import { describe, it, expect, vi } from "vitest";
import type { Vertical } from "@/lib/verticals";

const TEST: Vertical = {
  id: "test-secciones",
  name: "Rubro de prueba",
  tagline: "",
  sections: [
    { name: "Vivero", slug: "vivero", description: "Plantas" },
    { name: "Grow", slug: "grow", description: "Indoor", ageRestricted: true },
  ],
  categories: [{ name: "Plantas", section: "vivero" }, { name: "Indoor", section: "grow" }],
  attributeFields: [],
  specsTitle: "Detalles",
  features: { ageGate: true, adultOnly: true },
  samples: [
    { name: "Potus", price: 100000, desc: "x", cat: 0 },
    { name: "Carpa", price: 200000, desc: "x", cat: 1 },
  ],
  sampleBundles: [{ name: "Kit", price: 250000, desc: "x", cat: 1, items: [{ sample: 1, qty: 1 }] }],
  bannerText: "",
};

vi.mock("@/lib/verticals", async (orig) => {
  const real = await orig<typeof import("@/lib/verticals")>();
  return { ...real, getVertical: (id: string | null | undefined) => (id === "test-secciones" ? TEST : real.getVertical(id)) };
});

const { db } = await import("@/lib/db");
const { createStoreFor } = await import("@/lib/store-setup");
const { createDemoStore, resetDemoStore } = await import("@/lib/demos");

const owner = () => db.user.create({ data: { name: "Dueña", email: `o${Date.now()}${Math.random()}@test.local`, passwordHash: "x" } });

describe("rubros con secciones, tienda +18 y combos", () => {
  it("addSampleProducts crea secciones, asigna categorías y crea el combo", async () => {
    const u = await owner();
    const s = await createStoreFor({ ownerId: u.id, name: "Mixta", slug: `mixta-${Date.now()}`, vertical: "test-secciones", whatsapp: null, withSamples: true });
    const secs = await db.section.findMany({ where: { storeId: s.id }, orderBy: { sortOrder: "asc" } });
    expect(secs.map((x) => [x.slug, x.ageRestricted])).toEqual([["vivero", false], ["grow", true]]);
    const plantas = await db.category.findFirstOrThrow({ where: { storeId: s.id, name: "Plantas" } });
    expect(plantas.sectionId).toBe(secs[0].id);
    const combo = await db.product.findFirstOrThrow({ where: { storeId: s.id, kind: "BUNDLE" }, include: { bundleItems: true } });
    expect(combo.name).toBe("Kit");
    expect(combo.bundleItems).toHaveLength(1);
  });

  it("un rubro adultOnly crea la tienda con adultOnly", async () => {
    const u = await owner();
    const s = await createStoreFor({ ownerId: u.id, name: "Grow", slug: `grow-${Date.now()}`, vertical: "test-secciones", whatsapp: null, withSamples: false });
    expect((await db.store.findUniqueOrThrow({ where: { id: s.id } })).adultOnly).toBe(true);
  });

  it("resetear una demo con secciones las vuelve a crear sin duplicar", async () => {
    const s = await createDemoStore({ name: "Demo mixta", slug: `demo-mixta-${Date.now()}`, vertical: "test-secciones" });
    const before = await db.section.count({ where: { storeId: s.id } });
    await resetDemoStore(s.id);
    expect(await db.section.count({ where: { storeId: s.id } })).toBe(before);
    expect(before).toBe(2);
    expect(await db.product.count({ where: { storeId: s.id, kind: "BUNDLE" } })).toBe(1);
  });
});
