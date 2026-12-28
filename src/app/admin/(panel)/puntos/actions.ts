"use server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import type { ActionResult } from "@/components/ui/action-form";
import { loyaltyConfig } from "@/lib/domain/loyalty";
import { parseARS } from "@/lib/domain/money";
import { adjustPoints, LoyaltyError } from "@/lib/loyalty";
import { bool, str } from "@/lib/utils";
import { planAllows } from "@/lib/domain/plan-features";
import { planError } from "@/components/admin/plan-notice";


const num = (fd: FormData, k: string) => (str(fd, k) === "" ? NaN : Number(str(fd, k)));

export async function saveLoyaltyAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  if (bool(fd, "enabled") && !planAllows(store, "loyalty")) return { error: planError("loyalty") };
  const raw = {
    enabled: bool(fd, "enabled"),
    earnPer100: num(fd, "earnPer100"),
    pointValueCents: parseARS(str(fd, "pointValue")) ?? NaN,
    minRedeem: num(fd, "minRedeem"),
    maxRedeemPercent: num(fd, "maxRedeemPercent"),
    expiryMonths: str(fd, "expiryMonths") === "" || str(fd, "expiryMonths") === "0" ? null : num(fd, "expiryMonths"),
    referralBonus: num(fd, "referralBonus"),
    referredDiscountPercent: num(fd, "referredDiscountPercent"),
  };
  const cfg = loyaltyConfig(raw);
  // loyaltyConfig descarta lo inválido: si algo cambió respecto de lo enviado, avisamos en vez de guardar otro valor.
  const bad = (Object.keys(raw) as (keyof typeof raw)[]).find((k) => cfg[k] !== raw[k]);
  if (bad) {
    const msg: Record<string, string> = {
      earnPer100: "Los puntos por cada $100 van de 0 a 100", pointValueCents: "Poné cuánto vale un punto", minRedeem: "Revisá el mínimo para canjear",
      maxRedeemPercent: "El tope tiene que estar entre 0 y 100%", expiryMonths: "El vencimiento va de 1 a 60 meses (vacío = no vencen)",
      referralBonus: "Revisá los puntos por invitar", referredDiscountPercent: "El descuento del invitado va de 0 a 50%",
    };
    return { error: msg[bad] ?? "Revisá los datos" };
  }
  await db.store.update({ where: { id: store.id }, data: { loyalty: { ...cfg } } });
  revalidatePath("/admin/puntos");
  return { ok: true, message: "Guardado" };
}

export async function adjustPointsAction(_: ActionResult, fd: FormData): Promise<ActionResult> {
  const { store } = await requireStore();
  const delta = parseInt(str(fd, "delta"), 10);
  try {
    await adjustPoints(store.id, str(fd, "accountId"), delta, str(fd, "note"));
  } catch (e) {
    if (e instanceof LoyaltyError) return { error: e.message };
    throw e;
  }
  revalidatePath("/admin/puntos");
  return { ok: true, message: delta > 0 ? `Se sumaron ${delta} puntos` : `Se restaron ${-delta} puntos` };
}
