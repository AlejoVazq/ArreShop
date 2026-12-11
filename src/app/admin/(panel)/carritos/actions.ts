"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import type { ActionResult } from "@/components/ui/action-form";
import { bool, str } from "@/lib/utils";
import { planAllows } from "@/lib/domain/plan-features";
import { planError } from "@/components/admin/plan-notice";


export async function saveCartRecoveryAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const raw = str(fd, "percent");
  const percent = raw === "" ? 0 : parseInt(raw, 10);
  if (bool(fd, "enabled") && !planAllows(store, "cartRecovery")) return { error: planError("cartRecovery") };
  if (!(percent >= 0 && percent <= 50)) return { error: "El descuento del cupón tiene que estar entre 0 y 50%" };
  await db.store.update({ where: { id: store.id }, data: { cartRecoveryEnabled: bool(fd, "enabled"), cartRecoveryCouponPercent: percent } });
  revalidatePath("/admin/carritos");
  return { ok: true, message: "Guardado" };
}
