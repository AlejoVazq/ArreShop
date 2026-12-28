"use server";
import { revalidatePath } from "next/cache";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import { addEvent, markOrderPaid, setOrderStatus } from "@/lib/orders";
import { CARRIERS } from "@/lib/domain/tracking";
import { str } from "@/lib/utils";

const STATUSES: OrderStatus[] = ["PENDING", "PAID", "PACKED", "SHIPPED", "DELIVERED", "CANCELED"];

export async function updateOrderStatusAction(fd: FormData) {
  const { store } = await requireStore();
  const id = str(fd, "id");
  const status = str(fd, "status") as OrderStatus;
  if (!STATUSES.includes(status)) return;
  const tracking = fd.has("trackingCode") ? str(fd, "trackingCode") || null : undefined;
  const carrier = fd.has("carrierName") ? (str(fd, "carrierName") in CARRIERS ? str(fd, "carrierName") : null) : undefined;
  await setOrderStatus(store.id, id, status, { trackingCode: tracking, carrierName: tracking ? carrier : undefined });
  revalidatePath(`/admin/pedidos/${id}`);
  revalidatePath("/admin/pedidos");
}

export async function markPaidAction(fd: FormData) {
  const { store } = await requireStore();
  const id = str(fd, "id");
  const o = await db.order.findFirst({ where: { id, storeId: store.id } });
  if (o) await markOrderPaid(o.id, "marcado a mano");
  revalidatePath(`/admin/pedidos/${id}`);
  revalidatePath("/admin/pedidos");
}

export async function saveNoteAction(fd: FormData) {
  const { store } = await requireStore();
  const id = str(fd, "id");
  const o = await db.order.findFirst({ where: { id, storeId: store.id } });
  if (!o) return;
  await db.order.update({ where: { id }, data: { notes: str(fd, "notes") || null } });
  await addEvent(id, "note", "Nota interna actualizada");
  revalidatePath(`/admin/pedidos/${id}`);
}

/** Cargar o corregir el seguimiento de un pedido que ya salió. No vuelve a mandar el mail. */
export async function saveTrackingAction(fd: FormData) {
  const { store } = await requireStore();
  const id = str(fd, "id"), code = str(fd, "trackingCode").slice(0, 60), carrier = str(fd, "carrierName");
  const r = await db.order.updateMany({
    where: { id, storeId: store.id, status: { in: ["SHIPPED", "DELIVERED"] } },
    data: { trackingCode: code || null, carrierName: code && carrier in CARRIERS ? carrier : null },
  });
  if (r.count) await addEvent(id, "note", code ? `Seguimiento: ${code}` : "Se sacó el código de seguimiento");
  revalidatePath(`/admin/pedidos/${id}`);
}
