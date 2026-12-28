import "server-only";
import { cache } from "react";
import { db } from "./db";

export const getPublicStore = cache(async (slug: string) => {
  return db.store.findUnique({
    where: { slug },
    include: {
      categories: { orderBy: { sortOrder: "asc" } },
      sections: { orderBy: { sortOrder: "asc" } },
      // Una colección sin nada publicado no se muestra ni en el menú ni en la portada.
      collections: { where: { products: { some: { published: true } } }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], select: { id: true, name: true, slug: true, description: true, imageUrl: true, showInHome: true, showInMenu: true } },
      pages: { where: { published: true }, orderBy: { title: "asc" }, select: { title: true, slug: true } },
      _count: { select: { shippingZones: { where: { active: true } } } },
    },
  });
});

const adultCategory = { select: { ageRestricted: true, sectionId: true, section: { select: { ageRestricted: true } } } };

/** Lo que `isAdultProduct` necesita de un producto: el propio, su categoría y sección, y lo mismo de cada ítem si es combo. */
export const adultSelect = {
  ageRestricted: true,
  category: adultCategory,
  bundleItems: { select: { variant: { select: { product: { select: { ageRestricted: true, category: adultCategory } } } } } },
} as const;

export const productCardInclude = {
  images: { orderBy: { sortOrder: "asc" as const }, take: 2 },
  options: { orderBy: { sortOrder: "asc" as const }, select: { name: true, values: true } },
  variants: { select: { id: true, title: true, stock: true, price: true } },
  category: adultCategory,
  bundleItems: adultSelect.bundleItems,
};

/** Productos que se pueden mostrar sin pedir la edad: ni +18 propio ni combos con algo +18 adentro. */
const notAdultProduct = {
  ageRestricted: false,
  bundleItems: { none: { variant: { product: { OR: [{ ageRestricted: true }, { category: { ageRestricted: true } }, { category: { section: { ageRestricted: true } } }] } } } },
};

/** Fuente de las miniaturas de la portada: el primer producto publicado (destacados primero). En una tienda +18 al entrar vale cualquiera. */
const thumbSource = (adultOnly: boolean) => ({
  where: { published: true, ...(adultOnly ? {} : notAdultProduct) },
  orderBy: [{ featured: "desc" as const }, { createdAt: "asc" as const }],
  take: 1,
  select: { name: true, images: { orderBy: { sortOrder: "asc" as const }, take: 1, select: { url: true } } },
});

/** Categorías de la portada con su cantidad de productos y su miniatura. */
export function homeCategories(storeId: string, adultOnly: boolean) {
  return db.category.findMany({
    where: { storeId },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true, name: true, slug: true, ageRestricted: true, sectionId: true,
      _count: { select: { products: { where: { published: true } } } },
      products: thumbSource(adultOnly),
    },
  });
}

/** Combos de la portada: además de lo de la tarjeta, qué incluye cada uno y a qué precio sueltos. */
export const comboInclude = {
  ...productCardInclude,
  bundleItems: { select: { qty: true, variant: { select: { price: true, product: { select: { name: true, price: true, ageRestricted: true, category: adultCategory } } } } } },
};

export type HomeSection = { id: string; name: string; slug: string; description: string | null; ageRestricted: boolean; image: string | null; count: number };

/** Tarjetas de sección de la portada: solo si hay 2 o más secciones con productos publicados (con una sola no aporta nada). */
export async function homeSections(storeId: string, adultOnly = false): Promise<HomeSection[]> {
  const rows = await db.section.findMany({
    where: { storeId },
    orderBy: { sortOrder: "asc" },
    select: {
      id: true, name: true, slug: true, description: true, ageRestricted: true,
      categories: {
        orderBy: { sortOrder: "asc" },
        select: {
          ageRestricted: true,
          _count: { select: { products: { where: { published: true } } } },
          products: thumbSource(adultOnly),
        },
      },
    },
  });
  const out = rows
    .map(({ categories, ...sec }) => ({
      ...sec,
      count: categories.reduce((n, c) => n + c._count.products, 0),
      // La foto sale de una categoría común (salvo en tiendas +18 al entrar), nunca de una categoría +18.
      image: categories.filter((c) => adultOnly || !c.ageRestricted).flatMap((c) => c.products.flatMap((p) => p.images.map((i) => i.url)))[0] ?? null,
    }))
    .filter((x) => x.count > 0);
  return out.length >= 2 ? out : [];
}

export async function trackVisit(storeId: string) {
  const day = new Date();
  day.setUTCHours(0, 0, 0, 0);
  await db.storeVisit.upsert({ where: { storeId_day: { storeId, day } }, update: { count: { increment: 1 } }, create: { storeId, day, count: 1 } }).catch(() => {});
}
