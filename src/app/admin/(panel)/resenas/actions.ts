"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import type { ActionResult } from "@/components/ui/action-form";
import { bool, str } from "@/lib/utils";

export async function saveReviewSettingsAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  await db.store.update({ where: { id: store.id }, data: { reviewsEnabled: bool(fd, "enabled"), reviewsAutoPublish: bool(fd, "autoPublish") } });
  revalidatePath("/admin/resenas");
  return { ok: true, message: "Guardado" };
}

export async function setReviewStatusAction(fd: FormData) {
  const { store } = await requireStore();
  const status = str(fd, "status");
  if (status !== "PUBLISHED" && status !== "HIDDEN") return;
  await db.review.updateMany({ where: { id: str(fd, "id"), storeId: store.id }, data: { status } });
  revalidatePath("/admin/resenas");
}
