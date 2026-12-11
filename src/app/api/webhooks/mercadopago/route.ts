import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getMpPayment } from "@/lib/payments/mercadopago";
import { markOrderPaid } from "@/lib/orders";
import { safeReadSecret } from "@/lib/crypto";

export async function POST(req: Request) {
  const url = new URL(req.url);
  const storeId = url.searchParams.get("store");
  const body = await req.json().catch(() => ({}));
  const paymentId = body?.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id");
  const type = body?.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  if (!storeId || !paymentId || (type && type !== "payment")) return NextResponse.json({ ok: true });
  const store = await db.store.findUnique({ where: { id: storeId } });
  if (!store?.mpAccessToken) return NextResponse.json({ ok: true });
  // Nunca confiamos en el body: consultamos el pago a Mercado Pago con el token del comercio.
  const mpToken = safeReadSecret(store.mpAccessToken, `mp webhook ${store.id}`);
  if (!mpToken) return NextResponse.json({ ok: true });
  const p = await getMpPayment(mpToken, String(paymentId));
  if (p?.status === "approved") {
    const order = await db.order.findFirst({ where: { id: p.external_reference, storeId } });
    if (order && Math.round(p.transaction_amount * 100) >= order.total) await markOrderPaid(order.id, "Mercado Pago");
  }
  return NextResponse.json({ ok: true });
}
