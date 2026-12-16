"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import { slugify } from "@/lib/domain/slug";
import { saveUpload } from "@/lib/upload";
import type { ActionResult } from "@/components/ui/action-form";
import { bool, optStr, str } from "@/lib/utils";

function done(slug: string) {
  revalidatePath("/admin/colecciones");
  revalidatePath(`/${slug}`, "layout");
}

export async function saveCollectionAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const id = str(fd, "id"), name = str(fd, "name");
  if (name.length < 2 || name.length > 60) return { error: "Poné un nombre de entre 2 y 60 letras" };
  const existing = id ? await db.collection.findFirst({ where: { id, storeId: store.id } }) : null;
  if (id && !existing) return { error: "Esa colección ya no existe" };
  const products = await db.product.findMany({ where: { storeId: store.id, id: { in: fd.getAll("productIds").filter((x): x is string => typeof x === "string") } }, select: { id: true } });
  if (!products.length) return { error: "Elegí al menos un producto" };
  let imageUrl = bool(fd, "imageRemove") ? null : (existing?.imageUrl ?? null);
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) {
    const r = await saveUpload(file, store.id);
    if ("error" in r) return r;
    imageUrl = r.url;
  }
  const data = { name, description: optStr(fd, "description")?.slice(0, 300) ?? null, imageUrl, showInHome: bool(fd, "showInHome"), showInMenu: bool(fd, "showInMenu") };
  if (existing) {
    // El link no cambia al renombrar: puede estar compartido en redes.
    await db.collection.update({ where: { id: existing.id }, data: { ...data, products: { set: products } } });
  } else {
    const base = slugify(name) || "coleccion";
    let slug = base;
    for (let i = 2; await db.collection.findUnique({ where: { storeId_slug: { storeId: store.id, slug } }, select: { id: true } }); i++) slug = `${base}-${i}`;
    await db.collection.create({ data: { ...data, storeId: store.id, slug, sortOrder: await db.collection.count({ where: { storeId: store.id } }), products: { connect: products } } });
  }
  done(store.slug);
  return { ok: true, message: `Colección “${name}” guardada` };
}

export async function moveCollectionAction(fd: FormData) {
  const { store } = await requireStore();
  const list = await db.collection.findMany({ where: { storeId: store.id }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], select: { id: true } });
  const i = list.findIndex((c) => c.id === str(fd, "id"));
  const j = str(fd, "dir") === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  await db.$transaction(list.map((c, k) => db.collection.update({ where: { id: c.id }, data: { sortOrder: k } })));
  done(store.slug);
}

export async function deleteCollectionAction(fd: FormData) {
  const { store } = await requireStore();
  await db.collection.deleteMany({ where: { id: str(fd, "id"), storeId: store.id } });
  done(store.slug);
  redirect("/admin/colecciones");
}
