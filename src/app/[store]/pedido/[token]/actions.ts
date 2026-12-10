"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { applyCvuCredit, getCvuProvider } from "@/lib/payments/cvu";
import { createMpPreference } from "@/lib/payments/mercadopago";
import { token } from "@/lib/utils";

/** Solo en modo demostración: simula que el cliente transfirió al CVU del pedido. */
export async function simulateCvuTransferAction(fd: FormData) {
  if (!getCvuProvider().simulated) return;
  const t = String(fd.get("token"));
  const o = await db.order.findUnique({ where: { publicToken: t }, include: { store: true } });
  if (!o?.cvu || o.paymentStatus === "APPROVED") return;
  await applyCvuCredit("simulated", { creditId: `simcredit_${token(8)}`, cvu: o.cvu, amount: o.total - o.amountReceived });
  revalidatePath(`/${o.store.slug}/pedido/${t}`);
}

export async function payWithMpAction(fd: FormData) {
  const t = String(fd.get("token"));
  const o = await db.order.findUnique({ where: { publicToken: t }, include: { store: true } });
  if (!o || o.paymentStatus === "APPROVED" || !o.store.mpAccessToken) return;
  const pref = await createMpPreference({
    accessToken: o.store.mpAccessToken, orderId: o.id, storeId: o.storeId, storeSlug: o.store.slug, publicToken: o.publicToken,
    title: `${o.store.name} · Pedido #${o.number}`, total: o.total, payerEmail: o.contactEmail,
  });
  if (pref) redirect(pref.initPoint);
}
