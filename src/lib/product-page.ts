import "server-only";
import { cache } from "react";
import { db } from "./db";
import { bundleStock } from "./domain/bundles";
import { promoFor, promoLabel } from "./domain/promotions";
import { chartFor, chartRows } from "./domain/size-chart";
import { activePromotions } from "./promotions";
import { adultSelect, getPublicStore } from "./store-public";
import { asStoreStyle } from "./store-style";

/** Producto publicado con todo lo que usan la ficha y la compra rápida. */
export const loadProduct = cache(async (storeSlug: string, slug: string) => {
  const s = await getPublicStore(storeSlug);
  if (!s || s.status !== "ACTIVE") return null;
  const p = await db.product.findFirst({
    where: { storeId: s.id, slug, published: true },
    include: {
      images: { orderBy: { sortOrder: "asc" } }, options: { orderBy: { sortOrder: "asc" } }, variants: true, sizeChart: true,
      category: { include: { section: { select: { ageRestricted: true } }, sizeChart: true } },
      bundleItems: { select: { qty: true, variant: { select: { stock: true, title: true, product: { select: { name: true, slug: true, published: true, ageRestricted: true, category: adultSelect.category } } } } } },
    },
  });
  if (!p) return null;
  // Combo: su única variante toma el stock que permiten los componentes.
  if (p.kind === "BUNDLE" && p.variants[0]) p.variants[0].stock = bundleStock(p.bundleItems.map((b) => ({ qty: b.qty, stock: b.variant.stock })));
  return {
    s, p,
    buy: { id: p.id, slug: p.slug, name: p.name, price: p.price, comparePrice: p.comparePrice, images: p.images.map((i) => ({ url: i.url, color: i.color })) },
    options: p.options.map((o) => ({ name: o.name, values: o.values })),
    variants: p.variants.map((v) => ({ id: v.id, title: v.title, optionValues: v.optionValues, price: v.price ?? p.price, stock: v.stock })),
  };
});
type Loaded = NonNullable<Awaited<ReturnType<typeof loadProduct>>>;

/** Lo que acompaña al precio: transferencia, cuotas, promo y guía de talles. */
export async function buyExtras({ s, p }: Loaded) {
  const promo = promoFor(p, await activePromotions(s.id));
  const chart = chartFor(p);
  const rows = chart ? chartRows(chart.rows) : [];
  return {
    transferPct: s.transferEnabled ? s.transferDiscount : 0,
    installments: s.installments,
    promo: promo ? { label: promoLabel(promo), name: promo.name, href: `/${s.slug}/productos?promo=${promo.id}` } : null,
    chart: chart && rows.length ? { name: chart.name, note: chart.note, columns: chart.columns, rows } : null,
    urban: asStoreStyle(s.fontStyle) === "urbana",
  };
}
