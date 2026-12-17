import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { CHANNEL } from "@/lib/domain/channels";
import { toCsv } from "@/lib/domain/csv";
import { ART_TZ } from "@/lib/domain/dates";
import { centsToInput } from "@/lib/domain/money";
import { asPeriod, periodRange } from "@/lib/domain/report";
import { csvResponse } from "@/lib/download";
import { ORDER_STATUS, PAYMENT_METHOD } from "@/lib/order-status";

/** Todas las ventas del período, también las sin cobrar y las canceladas: la columna Estado lo dice. */
export async function GET(req: Request) {
  const { store } = await requireStore();
  const days = asPeriod(new URL(req.url).searchParams.get("dias"));
  const orders = await db.order.findMany({
    where: { storeId: store.id, createdAt: { gte: periodRange(days, new Date()).from } },
    orderBy: { createdAt: "asc" },
    include: { items: { select: { name: true, variantTitle: true, quantity: true } } },
  });
  const date = new Intl.DateTimeFormat("es-AR", { dateStyle: "short", timeStyle: "short", timeZone: ART_TZ, hour12: false });
  return csvResponse(toCsv([
    ["Número", "Fecha", "Estado", "Cobrada", "Canal", "Cliente", "Email", "Teléfono", "Productos", "Subtotal", "Descuento", "Envío", "Total", "Medio de pago", "Entrega"],
    ...orders.map((o) => [
      o.number, date.format(o.createdAt).replace(",", ""), ORDER_STATUS[o.status].label, o.paymentStatus === "APPROVED" ? "Sí" : "No", CHANNEL[o.channel] ?? o.channel,
      o.contactName, o.contactEmail, o.contactPhone, o.items.map((i) => `${i.quantity} x ${i.name}${i.variantTitle ? ` (${i.variantTitle})` : ""}`).join(", "),
      centsToInput(o.subtotal), centsToInput(o.discount), centsToInput(o.shippingCost), centsToInput(o.total), PAYMENT_METHOD[o.paymentMethod], o.shippingLabel,
    ]),
  ]), `ventas-${store.slug}-${days}-dias`);
}
