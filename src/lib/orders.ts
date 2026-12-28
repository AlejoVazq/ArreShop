import "server-only";
import type { OrderStatus } from "@prisma/client";
import { db } from "./db";
import { applyStockChange } from "./stock";
import { sendEmail, storeSender } from "./email";
import { formatARS } from "./domain/money";
import { appUrl } from "./utils";
import { ORDER_STATUS } from "./order-status";
import { trackingPage } from "./domain/tracking";
import { earnForOrder, reverseForOrder } from "./loyalty";

export async function addEvent(orderId: string, type: string, message: string) {
  await db.orderEvent.create({ data: { orderId, type, message } });
}

export async function markOrderPaid(orderId: string, by: string) {
  const o = await db.order.findUnique({ where: { id: orderId }, include: { store: true } });
  if (!o || o.paymentStatus === "APPROVED" || o.status === "CANCELED") return;
  // Solo el primero que confirma manda el aviso (evita emails duplicados si llegan dos confirmaciones juntas)
  const r = await db.order.updateMany({
    where: { id: orderId, paymentStatus: { not: "APPROVED" }, status: { not: "CANCELED" } },
    data: { paymentStatus: "APPROVED", paidAt: new Date(), status: o.status === "PENDING" ? "PAID" : o.status, amountReceived: Math.max(o.amountReceived, o.total) },
  });
  if (r.count !== 1) return;
  await addEvent(orderId, "paid", `Pago confirmado (${by})`);
  // Los puntos nunca frenan la confirmación del pago.
  await db.$transaction((tx) => earnForOrder(tx, orderId)).catch((e) => console.error("[puntos] earnForOrder", orderId, e));
  await sendEmail(
    o.contactEmail,
    `${o.store.name}: recibimos tu pago del pedido #${o.number}`,
    `¡Hola ${o.contactName}!\n\nRecibimos tu pago de ${formatARS(o.total)}. Ya estamos preparando tu pedido.\n\nSeguilo acá: ${appUrl(`/${o.store.slug}/pedido/${o.publicToken}`)}\n\n${o.store.name}`,
    storeSender(o.store),
  );
}

export async function setOrderStatus(storeId: string, orderId: string, status: OrderStatus, extra?: { trackingCode?: string | null; carrierName?: string | null }) {
  const o = await db.order.findFirst({ where: { id: orderId, storeId }, include: { store: true } });
  if (!o || o.status === status) return;
  if (o.status === "CANCELED") return; // un pedido cancelado no se reabre
  const data = { status, ...(status === "DELIVERED" ? { deliveredAt: new Date() } : {}), ...(extra?.trackingCode !== undefined ? { trackingCode: extra.trackingCode } : {}), ...(extra?.carrierName !== undefined ? { carrierName: extra.carrierName } : {}) };
  // La transición es condicional: si dos cancelaciones llegan juntas, solo la primera repone stock y cupón.
  const changed = await db.$transaction(async (tx) => {
    const r = await tx.order.updateMany({ where: { id: orderId, storeId, status: { notIn: ["CANCELED", status] } }, data });
    if (r.count !== 1) return false;
    if (status === "CANCELED") {
      const items = await tx.orderItem.findMany({ where: { orderId } });
      for (const it of items)
        if (it.variantId && (await tx.variant.findUnique({ where: { id: it.variantId }, select: { id: true } })))
          await applyStockChange(tx, { storeId, variantId: it.variantId, delta: it.quantity, reason: "ORDER_CANCELED", refId: orderId });
      // Componentes de combos: se repone exactamente lo que se descontó al vender.
      const bundled = await tx.stockMovement.findMany({ where: { storeId, refId: orderId, reason: "BUNDLE", delta: { lt: 0 } } });
      for (const m of bundled)
        if (await tx.variant.findUnique({ where: { id: m.variantId }, select: { id: true } }))
          await applyStockChange(tx, { storeId, variantId: m.variantId, delta: -m.delta, reason: "ORDER_CANCELED", refId: orderId });
      await reverseForOrder(tx, orderId);
      if (o.couponCode)
        await tx.coupon.updateMany({ where: { storeId, code: o.couponCode, uses: { gt: 0 } }, data: { uses: { decrement: 1 } } });
    }
    return true;
  });
  if (!changed) return;
  await addEvent(orderId, "status", ORDER_STATUS[status].label + (extra?.trackingCode ? ` · seguimiento ${extra.trackingCode}` : ""));
  const link = appUrl(`/${o.store.slug}/pedido/${o.publicToken}`);
  const msg: Partial<Record<OrderStatus, string>> = {
    PACKED: o.shippingType === "PICKUP" ? `Tu pedido #${o.number} ya está listo para retirar.` : `Tu pedido #${o.number} está listo y sale pronto.`,
    SHIPPED: `Tu pedido #${o.number} está en camino.${extra?.trackingCode ? ` Código de seguimiento${extra.carrierName ? ` de ${extra.carrierName}` : ""}: ${extra.trackingCode}.${trackingPage(extra.carrierName) ? ` Seguilo en ${trackingPage(extra.carrierName)}` : ""}` : ""}`,
    DELIVERED: `Tu pedido #${o.number} fue entregado. ¡Gracias por tu compra!`,
    CANCELED: `Tu pedido #${o.number} fue cancelado. Si tenés dudas, escribinos.`,
  };
  if (msg[status]) await sendEmail(o.contactEmail, `${o.store.name}: novedades de tu pedido #${o.number}`, `¡Hola ${o.contactName}!\n\n${msg[status]}\n\nDetalle: ${link}\n\n${o.store.name}`, storeSender(o.store));
}
