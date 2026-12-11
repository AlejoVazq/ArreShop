import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { createStoreFor } from "@/lib/store-setup";
import { getVertical } from "@/lib/verticals";

async function owner() {
  return db.user.create({ data: { name: "Dueña", email: `o${Date.now()}${Math.random()}@test.local`, passwordHash: "x" } });
}

describe("crear tienda (onboarding en 3 pasos)", () => {
  it("guarda el color y el logo elegidos en el paso 3", async () => {
    const u = await owner();
    const s = await createStoreFor({ ownerId: u.id, name: "Vivero Las Rosas", slug: `vivero-${Date.now()}`, vertical: null, whatsapp: null, withSamples: false, primaryColor: "#B23A48", logoUrl: "/uploads/logos/x.png" });
    const saved = await db.store.findUniqueOrThrow({ where: { id: s.id } });
    expect(saved.primaryColor).toBe("#B23A48");
    expect(saved.logoUrl).toBe("/uploads/logos/x.png");
  });

  it("sin color elegido usa el color por defecto", async () => {
    const u = await owner();
    const s = await createStoreFor({ ownerId: u.id, name: "Almacén", slug: `almacen-${Date.now()}`, vertical: null, whatsapp: null, withSamples: false });
    expect((await db.store.findUniqueOrThrow({ where: { id: s.id } })).primaryColor).toBe("#1F6F5C");
  });

  it("un color mal formado (inyectado en el form) cae al color por defecto", async () => {
    const u = await owner();
    const s = await createStoreFor({ ownerId: u.id, name: "Ferretería", slug: `ferre-${Date.now()}`, vertical: null, whatsapp: null, withSamples: false, primaryColor: "red;background:url(x)" });
    expect((await db.store.findUniqueOrThrow({ where: { id: s.id } })).primaryColor).toBe("#1F6F5C");
  });

  it("con muestras carga las categorías y productos del rubro elegido", async () => {
    const u = await owner();
    const s = await createStoreFor({ ownerId: u.id, name: "Panadería Sol", slug: `pan-${Date.now()}`, vertical: "panaderia", whatsapp: null, withSamples: true });
    const saved = await db.store.findUniqueOrThrow({ where: { id: s.id }, include: { categories: true, products: true } });
    const v = getVertical("panaderia");
    expect(saved.vertical).toBe("panaderia");
    expect(saved.category).toBe(v.name);
    expect(saved.categories.map((c) => c.name).sort()).toEqual(v.categories.map((c) => c.name).sort());
    expect(saved.products).toHaveLength(v.samples.length);
  });

  it("un rubro desconocido queda como general", async () => {
    const u = await owner();
    const s = await createStoreFor({ ownerId: u.id, name: "Kiosco", slug: `kiosco-${Date.now()}`, vertical: "inventado", whatsapp: null, withSamples: false });
    expect((await db.store.findUniqueOrThrow({ where: { id: s.id } })).vertical).toBe("general");
  });
});
