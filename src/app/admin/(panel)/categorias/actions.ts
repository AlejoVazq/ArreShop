"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import { slugify } from "@/lib/domain/slug";
import type { ActionResult } from "@/components/ui/action-form";
import { str } from "@/lib/utils";
import { setCategorySection, uniqueSectionSlug } from "@/lib/sections";

function refresh(slug: string) {
  revalidatePath("/admin/categorias");
  revalidatePath(`/${slug}`, "layout");
}

export async function createSectionAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const name = str(fd, "name");
  if (!name) return { error: "Escribí el nombre de la sección" };
  const count = await db.section.count({ where: { storeId: store.id } });
  await db.section.create({ data: { storeId: store.id, name, slug: await uniqueSectionSlug(store.id, name), sortOrder: count } });
  refresh(store.slug);
  return { ok: true, message: `Sección "${name}" creada` };
}

export async function renameSectionAction(fd: FormData) {
  const { store } = await requireStore();
  const id = str(fd, "id"), name = str(fd, "name");
  if (!name) return;
  const s = await db.section.findFirst({ where: { id, storeId: store.id } });
  if (s) await db.section.update({ where: { id }, data: { name, slug: await uniqueSectionSlug(store.id, name, id), description: str(fd, "description") || null } });
  refresh(store.slug);
}

/** Marca o desmarca la sección entera como solo para mayores de 18. */
export async function toggleAdultSectionAction(fd: FormData) {
  const { store } = await requireStore();
  const s = await db.section.findFirst({ where: { id: str(fd, "id"), storeId: store.id } });
  if (s) await db.section.update({ where: { id: s.id }, data: { ageRestricted: !s.ageRestricted } });
  refresh(store.slug);
}

/** Borra la sección: sus categorías quedan sin sección. */
export async function deleteSectionAction(fd: FormData) {
  const { store } = await requireStore();
  await db.section.deleteMany({ where: { id: str(fd, "id"), storeId: store.id } });
  refresh(store.slug);
}

export async function setCategorySectionAction(fd: FormData) {
  const { store } = await requireStore();
  await setCategorySection(store.id, str(fd, "id"), str(fd, "sectionId") || null);
  refresh(store.slug);
}

async function uniqueCatSlug(storeId: string, name: string, excludeId?: string) {
  const base = slugify(name) || "categoria";
  let s = base;
  for (let i = 2; await db.category.findFirst({ where: { storeId, slug: s, NOT: excludeId ? { id: excludeId } : undefined } }); i++) s = `${base}-${i}`;
  return s;
}

export async function createCategoryAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const name = str(fd, "name");
  if (!name) return { error: "Escribí el nombre de la categoría" };
  const count = await db.category.count({ where: { storeId: store.id } });
  await db.category.create({ data: { storeId: store.id, name, slug: await uniqueCatSlug(store.id, name), sortOrder: count } });
  revalidatePath("/admin/categorias");
  return { ok: true, message: `Categoría "${name}" creada` };
}

export async function renameCategoryAction(fd: FormData) {
  const { store } = await requireStore();
  const id = str(fd, "id"), name = str(fd, "name");
  if (!name) return;
  const c = await db.category.findFirst({ where: { id, storeId: store.id } });
  if (c) await db.category.update({ where: { id }, data: { name, slug: await uniqueCatSlug(store.id, name, id) } });
  revalidatePath("/admin/categorias");
}

/** Marca o desmarca la categoría como solo para mayores de 18. */
export async function toggleAdultCategoryAction(fd: FormData) {
  const { store } = await requireStore();
  const c = await db.category.findFirst({ where: { id: str(fd, "id"), storeId: store.id } });
  if (c) await db.category.update({ where: { id: c.id }, data: { ageRestricted: !c.ageRestricted } });
  revalidatePath("/admin/categorias");
  revalidatePath(`/${store.slug}`, "layout");
}

export async function moveCategoryAction(fd: FormData) {
  const { store } = await requireStore();
  const id = str(fd, "id"), dir = str(fd, "dir");
  const cats = await db.category.findMany({ where: { storeId: store.id }, orderBy: { sortOrder: "asc" } });
  const i = cats.findIndex((c) => c.id === id);
  const j = dir === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= cats.length) return;
  [cats[i], cats[j]] = [cats[j], cats[i]];
  await db.$transaction(cats.map((c, k) => db.category.update({ where: { id: c.id }, data: { sortOrder: k } })));
  revalidatePath("/admin/categorias");
}

export async function deleteCategoryAction(fd: FormData) {
  const { store } = await requireStore();
  await db.category.deleteMany({ where: { id: str(fd, "id"), storeId: store.id } });
  revalidatePath("/admin/categorias");
}
