import { db } from "./db";
import { slugify } from "./domain/slug";

/** Pone una categoría en una sección (o la saca con null). Ignora categorías o secciones de otra tienda. */
export async function setCategorySection(storeId: string, categoryId: string, sectionId: string | null): Promise<void> {
  const section = sectionId ? await db.section.findFirst({ where: { id: sectionId, storeId }, select: { id: true } }) : null;
  await db.category.updateMany({ where: { id: categoryId, storeId }, data: { sectionId: section?.id ?? null } });
}

export async function uniqueSectionSlug(storeId: string, name: string, excludeId?: string): Promise<string> {
  const base = slugify(name) || "seccion";
  let s = base;
  for (let i = 2; await db.section.findFirst({ where: { storeId, slug: s, NOT: excludeId ? { id: excludeId } : undefined } }); i++) s = `${base}-${i}`;
  return s;
}
