"use server";
import { revalidatePath } from "next/cache";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ActionResult } from "@/components/ui/action-form";
import { str } from "@/lib/utils";

export async function saveMeasureAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const pixel = str(fd, "metaPixelId").replace(/\s/g, ""), google = str(fd, "googleTagId").replace(/\s/g, "").toUpperCase();
  if (pixel && !/^\d{8,20}$/.test(pixel)) return { error: "El identificador del píxel son solo números, entre 8 y 20. Copiá el número, no el código entero." };
  if (google && !/^G-[A-Z0-9]{4,15}$/.test(google)) return { error: "El identificador de Google Analytics empieza con G-, por ejemplo G-AB12CD34EF." };
  await db.store.update({ where: { id: store.id }, data: { metaPixelId: pixel || null, googleTagId: google || null } });
  revalidatePath("/admin/difusion");
  revalidatePath(`/${store.slug}`, "layout");
  return { ok: true, message: pixel || google ? "Guardado. Ya se miden las visitas y las compras." : "Guardado. No se mide nada." };
}
