import "server-only";
import { cache } from "react";
import { db } from "./db";

export const getPublicStore = cache(async (slug: string) => {
  return db.store.findUnique({
    where: { slug },
    include: {
      categories: { orderBy: { sortOrder: "asc" } },
      sections: { orderBy: { sortOrder: "asc" } },
      pages: { where: { published: true }, orderBy: { title: "asc" }, select: { title: true, slug: true } },
      _count: { select: { shippingZones: { where: { active: true } } } },
    },
  });
});

const adultCategory = { select: { ageRestricted: true, section: { select: { ageRestricted: true } } } };

/** Lo que `isAdultProduct` necesita de un producto: el propio, su categoría y sección, y lo mismo de cada ítem si es combo. */
export const adultSelect = {
  ageRestricted: true,
  category: adultCategory,
  bundleItems: { select: { variant: { select: { product: { select: { ageRestricted: true, category: adultCategory } } } } } },
} as const;

export const productCardInclude = {
  images: { orderBy: { sortOrder: "asc" as const }, take: 2 },
  variants: { select: { stock: true, price: true } },
  category: adultCategory,
  bundleItems: adultSelect.bundleItems,
};

export type HomeSection = { id: string; name: string; slug: string; description: string | null; ageRestricted: boolean; image: string | null; count: number };

/** Tarjetas de sección de la portada: solo si hay 2 o más secciones con productos publicados (con una sola no aporta nada). */
export async function homeSections(storeId: string): Promise<HomeSection[]> {
  const rows = await db.section.findMany({
    where: { storeId },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true, name: true, slug: true, description: true, ageRestricted: true,
      categories: {
        orderBy: { sortOrder: "asc" },
        select: {
          _count: { select: { products: { where: { published: true } } } },
          products: { where: { published: true }, orderBy: [{ featured: "desc" }, { createdAt: "asc" }], take: 1, select: { images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } } } },
        },
      },
    },
  });
  const out = rows
    .map(({ categories, ...sec }) => ({
      ...sec,
      count: categories.reduce((n, c) => n + c._count.products, 0),
      image: categories.flatMap((c) => c.products.flatMap((p) => p.images.map((i) => i.url)))[0] ?? null,
    }))
    .filter((x) => x.count > 0);
  return out.length >= 2 ? out : [];
}

export async function trackVisit(storeId: string) {
  const day = new Date();
  day.setUTCHours(0, 0, 0, 0);
  await db.storeVisit.upsert({ where: { storeId_day: { storeId, day } }, update: { count: { increment: 1 } }, create: { storeId, day, count: 1 } }).catch(() => {});
}
