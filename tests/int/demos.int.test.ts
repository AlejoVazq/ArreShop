import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { createDemoStore, deleteDemoStore, demoOwnerForImpersonation, resetDemoStore } from "@/lib/demos";
import { getVertical } from "@/lib/verticals";
import { makeStore } from "./factory";

let n = 0;
const slug = () => `demo-${Date.now().toString(36)}-${n++}`;
const superadmin = () => db.user.create({ data: { name: "Admin", email: `sa${Date.now()}${n++}@test.local`, passwordHash: "x", role: "SUPERADMIN" } });

describe("demos gestionadas", () => {
  it("createDemoStore guarda instagram y horario", async () => {
    const s = await createDemoStore({ name: "Grow con datos", slug: slug(), vertical: "growshop", instagram: "rollupgrowshop_vivero", pickupHours: "Lunes a sábado de 9 a 13 y de 16 a 21 h" });
    const saved = await db.store.findUniqueOrThrow({ where: { id: s.id } });
    expect(saved.instagram).toBe("rollupgrowshop_vivero");
    expect(saved.pickupHours).toBe("Lunes a sábado de 9 a 13 y de 16 a 21 h");
  });
  it("createDemoStore crea una tienda isDemo con las muestras del rubro y 3 pedidos", async () => {
    const s = await createDemoStore({ name: "Vivero de muestra", slug: slug(), vertical: "vivero-growshop", note: "Reunión con Roll Up" });
    const saved = await db.store.findUniqueOrThrow({ where: { id: s.id }, include: { owner: true, _count: { select: { products: true, orders: true } } } });
    expect(saved.isDemo).toBe(true);
    expect(saved.demoNote).toBe("Reunión con Roll Up");
    expect(saved.owner.email).toBe(`demo+${s.slug}@mitienda.local`);
    const v = getVertical("vivero-growshop");
    expect(saved._count.products).toBe(v.samples.length + (v.sampleBundles?.length ?? 0));
    expect(saved._count.orders).toBe(3);
    const statuses = (await db.order.findMany({ where: { storeId: s.id } })).map((o) => o.status);
    expect(new Set(statuses).size).toBe(3);
  });

  it("resetDemoStore vuelve al mismo conteo de productos y pedidos, sin clientes de más", async () => {
    const s = await createDemoStore({ name: "Almacén demo", slug: slug(), vertical: "almacen" });
    const before = await db.store.findUniqueOrThrow({ where: { id: s.id }, include: { _count: { select: { products: true, orders: true, customers: true, categories: true } } } });
    await db.product.deleteMany({ where: { storeId: s.id }, });
    await db.category.create({ data: { storeId: s.id, name: "Inventada", slug: "inventada" } });
    await resetDemoStore(s.id);
    const after = await db.store.findUniqueOrThrow({ where: { id: s.id }, include: { _count: { select: { products: true, orders: true, customers: true, categories: true } } } });
    expect(after._count).toEqual(before._count);
  });

  it("resetDemoStore y deleteDemoStore sobre una tienda real tiran error y no tocan nada", async () => {
    const real = await makeStore();
    await expect(resetDemoStore(real.id)).rejects.toThrow(/demo/);
    await expect(deleteDemoStore(real.id)).rejects.toThrow(/demo/);
    expect(await db.store.findUnique({ where: { id: real.id } })).not.toBeNull();
  });

  it("deleteDemoStore borra la tienda y su dueño oculto", async () => {
    const s = await createDemoStore({ name: "Borrar", slug: slug(), vertical: "general" });
    await deleteDemoStore(s.id);
    expect(await db.store.findUnique({ where: { id: s.id } })).toBeNull();
    expect(await db.user.findUnique({ where: { email: `demo+${s.slug}@mitienda.local` } })).toBeNull();
  });

  it("entrar como: solo un superadmin y solo a una demo; queda registrado", async () => {
    const sa = await superadmin();
    const demo = await createDemoStore({ name: "Entrar", slug: slug(), vertical: "general" });
    const real = await makeStore();
    await expect(demoOwnerForImpersonation(sa.id, real.id)).rejects.toThrow(/demo/);
    await expect(demoOwnerForImpersonation(real.ownerId, demo.id)).rejects.toThrow(/superadmin/i);
    expect(await demoOwnerForImpersonation(sa.id, demo.id)).toBe(demo.ownerId);
    expect(await db.auditLog.count({ where: { actorId: sa.id, storeId: demo.id, action: "demo.impersonate" } })).toBe(1);
  });

  it("resetDemoStore no reutiliza números de pedido (un pedido en vuelo no choca con el contador)", async () => {
    const s = await createDemoStore({ name: "Numeros", slug: slug(), vertical: "general" });
    const maxBefore = Math.max(...(await db.order.findMany({ where: { storeId: s.id } })).map((o) => o.number));
    await resetDemoStore(s.id);
    const after = (await db.order.findMany({ where: { storeId: s.id } })).map((o) => o.number);
    expect(Math.min(...after)).toBeGreaterThan(maxBefore);
    expect((await db.store.findUniqueOrThrow({ where: { id: s.id } })).orderCounter).toBe(Math.max(...after));
  });

  it("resetDemoStore borra pedidos y clientes reales de la demo", async () => {
    const s = await createDemoStore({ name: "Limpia", slug: slug(), vertical: "general" });
    await db.customer.create({ data: { storeId: s.id, name: "Real", email: "real@test.local" } });
    await resetDemoStore(s.id);
    expect(await db.customer.count({ where: { storeId: s.id, email: "real@test.local" } })).toBe(0);
  });

  it("createDemoStore reutiliza un dueño oculto que quedó de un intento fallido", async () => {
    const sl = slug();
    await db.user.create({ data: { name: "Huérfano", email: `demo+${sl}@mitienda.local`, passwordHash: "x" } });
    const s = await createDemoStore({ name: "Reintento", slug: sl, vertical: "general" });
    expect(s.isDemo).toBe(true);
  });
});
