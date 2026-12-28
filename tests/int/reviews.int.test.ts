import { describe, it, expect, vi, beforeEach } from "vitest";
import { db } from "@/lib/db";

const sent: { to: string; text: string }[] = [];
vi.mock("@/lib/email", () => ({ storeSender: (s: { name: string }) => ({ name: s.name }), sendEmail: vi.fn(async (to: string, _s: string, text: string) => { await new Promise((r) => setTimeout(r, 10)); sent.push({ to, text }); }) }));

const { submitReview, reviewStats, reviewOrderFor } = await import("@/lib/reviews");
const { reviewRequestsJob } = await import("@/lib/jobs/review-requests");
const { setOrderStatus } = await import("@/lib/orders");
const { makeProduct, makeStore } = await import("./factory");

const DAY = 86400_000;
let n = 1;
async function deliveredOrder(storeId: string, products: { id: string; variants: { id: string }[] }[], daysAgo: number) {
  const num = n++;
  return db.order.create({
    data: {
      storeId, number: num, publicToken: `pt${num}${Date.now()}`, contactName: "Ana Pérez", contactEmail: "ana@test.local", contactPhone: "1",
      shippingType: "PICKUP", shippingLabel: "Retiro", subtotal: 1, total: 1, paymentMethod: "CASH", status: "DELIVERED",
      deliveredAt: new Date(Date.now() - daysAgo * DAY),
      items: { create: products.map((p) => ({ productId: p.id, variantId: p.variants[0].id, name: "x", unitPrice: 1, quantity: 1 })) },
    },
  });
}

describe("reseñas", () => {
  beforeEach(() => { sent.length = 0; });

  it("pedido entregado hace 3 días: un solo email con el link aunque el job corra dos veces en paralelo", async () => {
    const s = await makeStore({ reviewsEnabled: true });
    const p = await makeProduct(s.id);
    const o = await deliveredOrder(s.id, [p], 3);
    const recent = await deliveredOrder(s.id, [p], 2);
    await Promise.all([reviewRequestsJob.run(new Date()), reviewRequestsJob.run(new Date())]);
    expect(sent).toHaveLength(1);
    const order = await db.order.findUniqueOrThrow({ where: { id: o.id } });
    expect(sent[0].text).toContain(`/${s.slug}/opinar/${order.reviewToken}`);
    expect((await db.order.findUniqueOrThrow({ where: { id: recent.id } })).reviewRequestedAt).toBeNull();
  });

  it("con las reseñas apagadas no pide opiniones", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id);
    await deliveredOrder(s.id, [p], 5);
    await reviewRequestsJob.run(new Date());
    expect(sent).toHaveLength(0);
  });

  it("marcar entregado guarda deliveredAt", async () => {
    const s = await makeStore();
    const p = await makeProduct(s.id);
    const o = await deliveredOrder(s.id, [p], 0);
    await db.order.update({ where: { id: o.id }, data: { status: "SHIPPED", deliveredAt: null } });
    await setOrderStatus(s.id, o.id, "DELIVERED");
    expect((await db.order.findUniqueOrThrow({ where: { id: o.id } })).deliveredAt).not.toBeNull();
  });

  it("el token solo sirve para productos de ese pedido y el rating va de 1 a 5", async () => {
    const s = await makeStore({ reviewsEnabled: true });
    const p = await makeProduct(s.id);
    const other = await makeProduct(s.id);
    const o = await deliveredOrder(s.id, [p], 4);
    await reviewRequestsJob.run(new Date());
    const { reviewToken } = await db.order.findUniqueOrThrow({ where: { id: o.id } });
    const r = await reviewOrderFor(s.slug, reviewToken!);
    expect(r?.products.map((x) => x.id)).toEqual([p.id]);
    await expect(submitReview(s.slug, reviewToken!, { productId: other.id, rating: 5, authorName: "Ana" })).rejects.toThrow();
    await expect(submitReview(s.slug, reviewToken!, { productId: p.id, rating: 6, authorName: "Ana" })).rejects.toThrow();
    await expect(submitReview(s.slug, reviewToken!, { productId: p.id, rating: 0, authorName: "Ana" })).rejects.toThrow();
    await expect(submitReview(s.slug, "no-existe", { productId: p.id, rating: 5, authorName: "Ana" })).rejects.toThrow();
    await submitReview(s.slug, reviewToken!, { productId: p.id, rating: 4, text: "Muy linda", authorName: "Ana" });
    await submitReview(s.slug, reviewToken!, { productId: p.id, rating: 5, authorName: "Ana" }); // la corrige, no duplica
    const all = await db.review.findMany({ where: { productId: p.id } });
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ rating: 5, status: "PENDING" });
  });

  it("el promedio solo cuenta las publicadas", async () => {
    const s = await makeStore({ reviewsEnabled: true, reviewsAutoPublish: true });
    const p = await makeProduct(s.id);
    const os = [await deliveredOrder(s.id, [p], 4), await deliveredOrder(s.id, [p], 4), await deliveredOrder(s.id, [p], 4)];
    await reviewRequestsJob.run(new Date());
    const tokens = await Promise.all(os.map(async (o) => (await db.order.findUniqueOrThrow({ where: { id: o.id } })).reviewToken!));
    await submitReview(s.slug, tokens[0], { productId: p.id, rating: 5, authorName: "A" });
    await submitReview(s.slug, tokens[1], { productId: p.id, rating: 4, authorName: "B" });
    await submitReview(s.slug, tokens[2], { productId: p.id, rating: 1, authorName: "C" });
    await db.review.updateMany({ where: { rating: 1 }, data: { status: "HIDDEN" } });
    expect(await reviewStats(p.id)).toEqual({ count: 2, average: 4.5 });
  });
});
