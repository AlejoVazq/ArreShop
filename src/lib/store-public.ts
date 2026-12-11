import "server-only";
import { cache } from "react";
import { db } from "./db";

export const getPublicStore = cache(async (slug: string) => {
  return db.store.findUnique({
    where: { slug },
    include: {
      categories: { orderBy: { sortOrder: "asc" } },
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

export async function trackVisit(storeId: string) {
  const day = new Date();
  day.setUTCHours(0, 0, 0, 0);
  await db.storeVisit.upsert({ where: { storeId_day: { storeId, day } }, update: { count: { increment: 1 } }, create: { storeId, day, count: 1 } }).catch(() => {});
}
