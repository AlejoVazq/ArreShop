"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireSuperadmin } from "@/lib/auth";
import { parseARS } from "@/lib/domain/money";
import type { ActionResult } from "@/components/ui/action-form";
import { createResetLink } from "@/lib/password-reset";
import { str } from "@/lib/utils";

export async function toggleStoreAction(fd: FormData) {
  await requireSuperadmin();
  const s = await db.store.findUnique({ where: { id: str(fd, "id") } });
  if (s) await db.store.update({ where: { id: s.id }, data: { status: s.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" } });
  revalidatePath("/superadmin");
}

export async function changePlanAction(fd: FormData) {
  await requireSuperadmin();
  const storeId = str(fd, "id"), planId = str(fd, "planId");
  if (await db.plan.findUnique({ where: { id: planId } })) await db.subscription.update({ where: { storeId }, data: { planId } });
  revalidatePath("/superadmin");
}

export async function registerPaymentAction(fd: FormData) {
  await requireSuperadmin();
  const sub = await db.subscription.findUnique({ where: { storeId: str(fd, "id") }, include: { plan: true } });
  if (!sub) return;
  const months = Math.max(1, Math.min(24, parseInt(str(fd, "months") || "1", 10) || 1));
  const amount = parseARS(str(fd, "amount")) ?? sub.plan.priceMonthly * months;
  const base = sub.currentPeriodEnd && sub.currentPeriodEnd > new Date() ? sub.currentPeriodEnd : new Date();
  const end = new Date(base);
  end.setMonth(end.getMonth() + months);
  await db.$transaction([
    db.subscriptionPayment.create({ data: { subscriptionId: sub.id, amount, months, note: str(fd, "note") || null } }),
    db.subscription.update({ where: { id: sub.id }, data: { status: "ACTIVE", currentPeriodEnd: end } }),
  ]);
  revalidatePath("/superadmin");
}

export async function savePlanAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireSuperadmin();
  const id = str(fd, "id");
  const price = parseARS(str(fd, "price"));
  if (price === null) return { error: "Precio inválido" };
  const max = str(fd, "maxProducts");
  await db.plan.update({
    where: { id },
    data: {
      name: str(fd, "name"), priceMonthly: price, maxProducts: max ? parseInt(max, 10) : null,
      features: str(fd, "features").split("\n").map((s) => s.trim()).filter(Boolean),
    },
  });
  revalidatePath("/superadmin/planes");
  revalidatePath("/");
  return { ok: true, message: "Plan guardado" };
}

/** Enlace para que el dueño de una tienda elija otra contraseña. Queda registrado quién lo generó. */
export async function resetLinkAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const sa = await requireSuperadmin();
  const s = await db.store.findUnique({ where: { id: str(fd, "id") }, include: { owner: true } });
  if (!s) return { error: "La tienda no existe" };
  if (s.owner.role === "SUPERADMIN") return { error: "Esta tienda es de un superadmin" };
  const link = await createResetLink(s.ownerId, { limited: false });
  await db.auditLog.create({ data: { actorId: sa.id, action: "owner.reset-link", storeId: s.id } });
  return { ok: true, message: link ?? undefined };
}
