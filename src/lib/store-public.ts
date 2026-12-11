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

export const productCardInclude = {
  images: { orderBy: { sortOrder: "asc" as const }, take: 2 },
  variants: { select: { stock: true, price: true } },
  category: { select: { ageRestricted: true } },
};

export async function trackVisit(storeId: string) {
  const day = new Date();
  day.setUTCHours(0, 0, 0, 0);
  await db.storeVisit.upsert({ where: { storeId_day: { storeId, day } }, update: { count: { increment: 1 } }, create: { storeId, day, count: 1 } }).catch(() => {});
}
