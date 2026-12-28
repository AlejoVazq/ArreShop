import { describe, it, expect, vi, beforeEach } from "vitest";
import { db } from "@/lib/db";

const sent: { to: string; text: string }[] = [];
vi.mock("@/lib/email", () => ({ storeSender: (s: { name: string }) => ({ name: s.name }), sendEmail: vi.fn(async (to: string, _s: string, text: string) => { sent.push({ to, text }); }) }));

const { subscribeStockAlert } = await import("@/lib/stock-alerts");
const { stockAlertsJob } = await import("@/lib/jobs/stock-alerts");
const { setStockManually } = await import("@/lib/stock");
const { makeProduct, makeStore } = await import("./factory");

describe("avisame cuando haya stock", () => {
  beforeEach(() => { sent.length = 0; });

  it("suscribirse dos veces deja una sola fila (sin importar mayúsculas)", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id, { stock: 0 });
    await subscribeStockAlert(s.slug, p.variants[0].id, "Ana@Test.local");
    await subscribeStockAlert(s.slug, p.variants[0].id, "ana@test.local");
    expect(await db.stockAlert.count()).toBe(1);
  });

  it("no acepta variantes de otra tienda ni con stock", async () => {
    const s = await makeStore();
    const s2 = await makeStore();
    const other = await makeProduct(s2.id, { stock: 0 });
    const inStock = await makeProduct(s.id, { stock: 3 });
    await expect(subscribeStockAlert(s.slug, other.variants[0].id, "ana@test.local")).rejects.toThrow();
    await expect(subscribeStockAlert(s.slug, inStock.variants[0].id, "ana@test.local")).rejects.toThrow(/stock/);
  });

  it("cuando vuelve el stock el job avisa una sola vez y marca notifiedAt; si sigue en 0 no avisa", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id, { stock: 0 });
    const q = await makeProduct(s.id, { stock: 0 });
    await subscribeStockAlert(s.slug, p.variants[0].id, "ana@test.local");
    await subscribeStockAlert(s.slug, q.variants[0].id, "bea@test.local");
    await stockAlertsJob.run(new Date());
    expect(sent).toHaveLength(0);
    await setStockManually(s.id, p.variants[0].id, 5);
    await Promise.all([stockAlertsJob.run(new Date()), stockAlertsJob.run(new Date())]);
    await stockAlertsJob.run(new Date());
    expect(sent.map((m) => m.to)).toEqual(["ana@test.local"]);
    expect(sent[0].text).toContain(`/${s.slug}/productos/${p.slug}`);
    expect((await db.stockAlert.findFirstOrThrow({ where: { email: "ana@test.local" } })).notifiedAt).not.toBeNull();
    expect((await db.stockAlert.findFirstOrThrow({ where: { email: "bea@test.local" } })).notifiedAt).toBeNull();
  });
});
