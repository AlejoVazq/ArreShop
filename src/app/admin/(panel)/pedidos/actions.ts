"use server";
import { revalidatePath } from "next/cache";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { requireStore } from "@/lib/auth";
import { addEvent, markOrderPaid, setOrderStatus } from "@/lib/orders";
import { str } from "@/lib/utils";

const STATUSES: OrderStatus[] = ["PENDING", "PAID", "PACKED", "SHIPPED", "DELIVERED", "CANCELED"];

export async function updateOrderStatusAction(fd: FormData) {
  const { store } = await requireStore();
  const id = str(fd, "id");
  const status = str(fd, "status") as OrderStatus;
  if (!STATUSES.includes(status)) return;
  const tracking = fd.has("trackingCode") ? str(fd, "trackingCode") || null : undefined;
  await setOrderStatus(store.id, id, status, { trackingCode: tracking });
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
