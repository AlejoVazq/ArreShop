import { Prisma, type Section } from "@prisma/client";
import { db } from "./db";
import { token } from "./token";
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

/** Crea una sección al final. Si otra con el mismo link se crea al mismo tiempo, prueba con el siguiente. */
export async function createSection(storeId: string, name: string): Promise<Section> {
  for (let attempt = 0; ; attempt++) {
    const last = await db.section.aggregate({ where: { storeId }, _max: { sortOrder: true } });
    const base = await uniqueSectionSlug(storeId, name);
    const slug = attempt < 4 ? base : `${base}-${token(4).toLowerCase()}`;
    try {
      return await db.section.create({ data: { storeId, name, slug, sortOrder: (last._max.sortOrder ?? -1) + 1 } });
    } catch (e) {
      const taken = e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
      if (!taken || attempt >= 5) throw e;
    }
  }
}

/** Cambia nombre y descripción. El link (?seccion=) no cambia, así los links compartidos siguen andando. */
export async function renameSection(storeId: string, id: string, name: string, description: string | null): Promise<void> {
  await db.section.updateMany({ where: { id, storeId }, data: { name, description } });
}

/** Sube o baja una sección un lugar y deja el orden prolijo (0, 1, 2…). */
export async function moveSection(storeId: string, id: string, dir: "up" | "down"): Promise<void> {
  const list = await db.section.findMany({ where: { storeId }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true } });
  const i = list.findIndex((x) => x.id === id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  await db.$transaction(list.map((x, k) => db.section.update({ where: { id: x.id }, data: { sortOrder: k } })));
}
