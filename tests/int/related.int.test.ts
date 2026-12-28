import { describe, it, expect } from "vitest";
import { db } from "@/lib/db";
import { relatedProducts } from "@/lib/related";
import { makeProduct, makeStore } from "./factory";
import { cartSuggestionsAction } from "@/app/[store]/related-actions";

async function inCat(storeId: string, categoryId: string | null, opts: Parameters<typeof makeProduct>[1] = {}, extra: { featured?: boolean; published?: boolean } = {}) {
  const p = await makeProduct(storeId, opts);
  return db.product.update({ where: { id: p.id }, data: { categoryId, ...extra }, include: { variants: true } });
}
async function soldTogether(storeId: string, a: { variants: { id: string }[]; id: string }, b: { variants: { id: string }[]; id: string }, daysAgo = 1) {
  const n = Math.floor(Math.random() * 1e9);
  await db.order.create({
    data: {
      storeId, number: n, publicToken: `t${n}`, contactName: "x", contactEmail: "x@test.local", contactPhone: "1", shippingType: "PICKUP", shippingLabel: "Retiro",
      subtotal: 1, total: 1, paymentMethod: "CASH", createdAt: new Date(Date.now() - daysAgo * 86400_000),
      items: { create: [a, b].map((p) => ({ productId: p.id, variantId: p.variants[0].id, name: "x", unitPrice: 1, quantity: 1 })) },
    },
  });
}

describe("productos relacionados", () => {
  it("primero la misma categoría, después comprados juntos, después destacados; sin repetir ni el propio", async () => {
    const s = await makeStore();
    const cat = await db.category.create({ data: { storeId: s.id, name: "Plantas", slug: "plantas" } });
    const other = await db.category.create({ data: { storeId: s.id, name: "Macetas", slug: "macetas" } });
    const me = await inCat(s.id, cat.id);
    const sameCat = await inCat(s.id, cat.id);
    const together = await inCat(s.id, other.id);
    const featured = await inCat(s.id, other.id, {}, { featured: true });
    await inCat(s.id, other.id); // ni categoría ni juntos ni destacado
    await soldTogether(s.id, me, together);
    await soldTogether(s.id, me, sameCat); // ya está por categoría: no se repite
    const r = await relatedProducts(s.id, me.id);
    expect(r.map((p) => p.id)).toEqual([sameCat.id, together.id, featured.id]);
  });

  it("solo publicados, con stock y de la misma tienda; respeta el límite", async () => {
    const s = await makeStore();
    const s2 = await makeStore();
    const cat = await db.category.create({ data: { storeId: s.id, name: "Plantas", slug: "plantas" } });
    const me = await inCat(s.id, cat.id);
    await inCat(s.id, cat.id, {}, { published: false });
    await inCat(s.id, cat.id, { stock: 0 });
    const foreign = await makeProduct(s2.id);
    await soldTogether(s.id, me, foreign);
    for (let i = 0; i < 9; i++) await inCat(s.id, cat.id);
    const unlimited = await inCat(s.id, cat.id, { stock: null }); // el más nuevo: entra en los 8
    const r = await relatedProducts(s.id, me.id, 8);
    expect(r).toHaveLength(8);
    expect(r.map((p) => p.id)).toContain(unlimited.id);
    expect(r.every((p) => p.storeId === s.id && p.published && p.id !== me.id)).toBe(true);
  });

  it("pedidos de hace más de 180 días no cuentan como comprados juntos", async () => {
    const s = await makeStore();
    const me = await inCat(s.id, null);
    const old = await inCat(s.id, null);
    await soldTogether(s.id, me, old, 200);
    expect(await relatedProducts(s.id, me.id)).toEqual([]);
  });

  it("no sugiere productos de una sección +18", async () => {
    const s = await makeStore();
    const sec = await db.section.create({ data: { storeId: s.id, name: "Grow", slug: "grow", ageRestricted: true } });
    const grow = await db.category.create({ data: { storeId: s.id, name: "Indoor", slug: "indoor", sectionId: sec.id } });
    const common = await inCat(s.id, null, {}, { featured: true });
    const g1 = await inCat(s.id, grow.id, {}, { featured: true });
    const g2 = await inCat(s.id, grow.id, {}, { featured: true });
    const out = await cartSuggestionsAction(s.slug, [common.id]);
    expect(out.map((x) => x.id)).not.toContain(g1.id);
    expect(out.map((x) => x.id)).not.toContain(g2.id);
  });

  it("en una tienda que pide +18 al entrar sí sugiere (el cliente ya confirmó en la puerta)", async () => {
    const s = await makeStore({ adultOnly: true });
    const a = await inCat(s.id, null, {}, { featured: true });
    const b = await inCat(s.id, null, {}, { featured: true });
    const out = await cartSuggestionsAction(s.slug, [a.id]);
    expect(out.map((x) => x.id)).toContain(b.id);
  });
});
