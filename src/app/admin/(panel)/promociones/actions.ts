"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import { parseARS } from "@/lib/domain/money";
import type { ActionResult } from "@/components/ui/action-form";
import { str } from "@/lib/utils";

const ids = (fd: FormData, k: string) => [...new Set(fd.getAll(k).filter((x): x is string => typeof x === "string" && !!x))].slice(0, 500);
function done(slug: string) {
  revalidatePath("/admin/promociones");
  revalidatePath(`/${slug}`, "layout");
}

export async function createPromotionAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const name = str(fd, "name"), type = str(fd, "type");
  if (type !== "N_FOR_M" && type !== "N_FOR_PRICE") return { error: "Elegí el tipo de promo" };
  if (name.length < 2 || name.length > 60) return { error: "Poné un nombre de entre 2 y 60 letras" };
  const buyQty = Number(str(fd, "buyQty"));
  if (!Number.isInteger(buyQty) || buyQty < 2 || buyQty > 10) return { error: "La promo tiene que ser de entre 2 y 10 unidades" };
  let payQty: number | null = null, packPrice: number | null = null;
  if (type === "N_FOR_M") {
    payQty = Number(str(fd, "payQty"));
    if (!Number.isInteger(payQty) || payQty < 1 || payQty >= buyQty) return { error: `Si se llevan ${buyQty}, tienen que pagar entre 1 y ${buyQty - 1}` };
  } else {
    packPrice = parseARS(str(fd, "packPrice"));
    if (!packPrice || packPrice <= 0) return { error: "Poné el precio por todo el paquete" };
  }
  const [cats, products] = await Promise.all([
    db.category.findMany({ where: { storeId: store.id, id: { in: ids(fd, "categoryIds") } }, select: { id: true } }),
    db.product.findMany({ where: { storeId: store.id, kind: "SIMPLE", id: { in: ids(fd, "productIds") } }, select: { id: true } }),
  ]);
  if (!cats.length && !products.length) return { error: "Elegí al menos una categoría o un producto" };
  const ends = str(fd, "ends");
  const endsAt = ends ? new Date(`${ends}T23:59:59-03:00`) : null;
  if (endsAt && (isNaN(endsAt.getTime()) || endsAt < new Date())) return { error: "La fecha de fin tiene que ser de hoy en adelante" };
  const sortOrder = await db.promotion.count({ where: { storeId: store.id } });
  await db.promotion.create({ data: { storeId: store.id, name, type, buyQty, payQty, packPrice, categoryIds: cats.map((c) => c.id), productIds: products.map((p) => p.id), endsAt, sortOrder } });
  done(store.slug);
  return { ok: true, message: `“${name}” ya está activa en tu tienda` };
}

export async function togglePromotionAction(fd: FormData) {
  const { store } = await requireStore();
  const p = await db.promotion.findFirst({ where: { id: str(fd, "id"), storeId: store.id } });
  if (p) await db.promotion.update({ where: { id: p.id }, data: { active: !p.active } });
  done(store.slug);
}

export async function movePromotionAction(fd: FormData) {
  const { store } = await requireStore();
  const list = await db.promotion.findMany({ where: { storeId: store.id }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], select: { id: true } });
  const i = list.findIndex((p) => p.id === str(fd, "id"));
  const j = str(fd, "dir") === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  await db.$transaction(list.map((p, k) => db.promotion.update({ where: { id: p.id }, data: { sortOrder: k } })));
  done(store.slug);
}

export async function deletePromotionAction(fd: FormData) {
  const { store } = await requireStore();
  await db.promotion.deleteMany({ where: { id: str(fd, "id"), storeId: store.id } });
  done(store.slug);
}
