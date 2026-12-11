"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { applyCvuCredit, getCvuProvider, simulationAllowed } from "@/lib/payments/cvu";
import { addEvent } from "@/lib/orders";
import { createMpPreference } from "@/lib/payments/mercadopago";
import { token } from "@/lib/token";
import { safeReadSecret } from "@/lib/crypto";

/** Solo en modo demostración: simula que el cliente transfirió al CVU del pedido. */
export async function simulateCvuTransferAction(fd: FormData) {
  const t = String(fd.get("token"));
  const o = await db.order.findUnique({ where: { publicToken: t }, include: { store: true } });
  if (!o?.cvu || o.paymentStatus === "APPROVED" || !simulationAllowed(o.store.slug)) return;
  await applyCvuCredit("simulated", { creditId: `simcredit_${token(8)}`, cvu: o.cvu, amount: o.total - o.amountReceived });
  revalidatePath(`/${o.store.slug}/pedido/${t}`);
}

export async function payWithMpAction(fd: FormData) {
  const t = String(fd.get("token"));
  const o = await db.order.findUnique({ where: { publicToken: t }, include: { store: true } });
  if (!o || o.paymentStatus === "APPROVED" || !o.store.mpAccessToken) return;
  const mpToken = safeReadSecret(o.store.mpAccessToken, `mp pedido ${o.id}`);
  if (!mpToken) return;
  const pref = await createMpPreference({
    accessToken: mpToken, orderId: o.id, storeId: o.storeId, storeSlug: o.store.slug, publicToken: o.publicToken,
    title: `${o.store.name} · Pedido #${o.number}`, total: o.total, payerEmail: o.contactEmail,
  });
  if (pref) redirect(pref.initPoint);
}

/** Si no se pudo generar el CVU al crear el pedido, lo reintenta. */
export async function retryCvuAction(fd: FormData) {
  const t = String(fd.get("token"));
  const o = await db.order.findUnique({ where: { publicToken: t }, include: { store: true } });
  if (!o || o.paymentMethod !== "CVU" || o.cvu || o.paymentStatus === "APPROVED") return;
  try {
    const c = await getCvuProvider().createCharge({ orderId: o.id, amount: o.total, holder: o.store.name, description: `Pedido #${o.number}` });
    await db.order.update({ where: { id: o.id }, data: { cvu: c.cvu, cvuAlias: c.alias, cvuExpiresAt: c.expiresAt, cvuExternalId: c.externalId } });
  } catch (e) {
    console.error("[cvu] reintento", e);
    await addEvent(o.id, "payment", "No se pudo generar el CVU (reintento)");
  }
  revalidatePath(`/${o.store.slug}/pedido/${t}`);
}
