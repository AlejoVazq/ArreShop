"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import type { ActionResult } from "@/components/ui/action-form";
import { bool, str } from "@/lib/utils";
import { planAllows } from "@/lib/domain/plan-features";
import { planError } from "@/components/admin/plan-notice";


export async function saveReviewSettingsAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  if (bool(fd, "enabled") && !planAllows(store, "reviews")) return { error: planError("reviews") };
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
