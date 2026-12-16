import { notFound } from "next/navigation";
import { CheckCircle2, MapPin, MessageCircle, Package, Printer, Truck, Wallet } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Badge, Card, CardHeader, Input, PageHeader, Textarea, buttonClass } from "@/components/ui";
import { ProductThumb } from "@/components/product-thumb";
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from "@/lib/order-status";
import { formatDateTime, waLink } from "@/lib/utils";
import { markPaidAction, saveNoteAction, updateOrderStatusAction } from "../actions";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Pedido" };

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { store } = await requireStore();
  const { id } = await params;
  const o = await db.order.findFirst({
    where: { id, storeId: store.id },
    include: { items: true, events: { orderBy: { createdAt: "desc" } } },
  });
  if (!o) notFound();

  const wa = waLink(o.contactPhone, `Hola ${o.contactName.split(" ")[0]}! Te escribimos de ${store.name} por tu pedido #${o.number}.`);
  const next: { status: string; label: string; icon: typeof Package } | null =
    o.status === "PAID"
      ? { status: "PACKED", label: o.shippingType === "PICKUP" ? "Marcar listo para retirar" : "Marcar como empaquetado", icon: Package }
      : o.status === "PACKED"
        ? o.shippingType === "PICKUP"
          ? { status: "DELIVERED", label: "Marcar como retirado", icon: CheckCircle2 }
          : { status: "SHIPPED", label: "Marcar como enviado", icon: Truck }
        : o.status === "SHIPPED"
          ? { status: "DELIVERED", label: "Marcar como entregado", icon: CheckCircle2 }
          : null;

  return (
    <>
      <PageHeader
        title={`Pedido #${o.number}`}
        description={`Creado el ${formatDateTime(o.createdAt)}`}
        back={{ href: "/admin/pedidos", label: "Pedidos" }}
        actions={
          <>
            {wa ? (
              <a href={wa} target="_blank" className={buttonClass("secondary")}>
                <MessageCircle className="h-4 w-4 text-ok" /> Escribirle
              </a>
            ) : null}
            <a href={`/${store.slug}/pedido/${o.publicToken}`} target="_blank" className={buttonClass("secondary")}>
              <Printer className="h-4 w-4" /> Comprobante
            </a>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          {/* Próximo paso */}
          <Card className="p-5">
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone={ORDER_STATUS[o.status].tone} className="text-[14px]">
                {ORDER_STATUS[o.status].label}
              </Badge>
              <Badge tone={PAYMENT_STATUS[o.paymentStatus].tone}>{PAYMENT_STATUS[o.paymentStatus].label}</Badge>
            </div>
            {o.status === "PENDING" ? (
              <div className="mt-4 rounded-[4px] bg-warn-soft p-4">
                <p className="font-semibold text-warn">
                  Esperando el pago de {formatARS(o.total)} por {PAYMENT_METHOD[o.paymentMethod].toLowerCase()}.
                </p>
                {o.paymentMethod === "TRANSFER" && o.paymentRef ? (
                  <p className="mt-1 text-[14px] text-tinta">
                    Buscá en tu cuenta una transferencia de <b className="tabular">{formatARS(o.total)}</b> con el código <b className="tabular">{o.paymentRef}</b> en el concepto.
                  </p>
                ) : null}
                {o.amountReceived > 0 ? <p className="mt-1 text-[14px]">Recibido hasta ahora: <b className="tabular">{formatARS(o.amountReceived)}</b></p> : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  <form action={markPaidAction}>
                    <input type="hidden" name="id" value={o.id} />
                    <button className={buttonClass("primary")}>
                      <Wallet className="h-4 w-4" /> Ya me pagó: confirmar pago
                    </button>
                  </form>
                  <form action={updateOrderStatusAction}>
                    <input type="hidden" name="id" value={o.id} />
                    <input type="hidden" name="status" value="CANCELED" />
                    <ConfirmButton message="¿Cancelar el pedido? Se repone el stock.">Cancelar pedido</ConfirmButton>
                  </form>
                </div>
              </div>
            ) : next ? (
              <form action={updateOrderStatusAction} className="mt-4 flex flex-wrap items-end gap-3">
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="status" value={next.status} />
                {next.status === "SHIPPED" ? (
                  <label className="flex min-w-52 flex-1 flex-col gap-1.5">
                    <span className="text-sm font-semibold">Código de seguimiento (opcional)</span>
                    <Input name="trackingCode" defaultValue={o.trackingCode ?? ""} placeholder="Ej: 360000012345678" />
                  </label>
                ) : null}
                <button className={buttonClass("primary", "lg")}>
                  <next.icon className="h-5 w-5" /> {next.label}
                </button>
              </form>
            ) : o.status === "DELIVERED" ? (
              <p className="mt-3 flex items-center gap-2 font-semibold text-ok">
                <CheckCircle2 className="h-5 w-5" /> Pedido completado.
              </p>
            ) : null}
            {o.status !== "PENDING" && o.status !== "CANCELED" && o.status !== "DELIVERED" ? (
              <form action={updateOrderStatusAction} className="mt-4 border-t border-filete pt-4">
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="status" value="CANCELED" />
                <ConfirmButton variant="secondary" message="¿Cancelar el pedido? Se repone el stock. Si ya te pagó, acordate de devolver el dinero.">
                  Cancelar pedido
                </ConfirmButton>
              </form>
            ) : null}
          </Card>

          <Card>
            <CardHeader title="Productos" />
            <ul className="divide-y divide-filete">
              {o.items.map((it) => (
                <li key={it.id} className="flex items-center gap-3 px-5 py-3">
                  <ProductThumb url={it.imageUrl} name={it.name} className="w-12 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{it.name}</span>
                    {it.variantTitle ? <span className="text-[13px] text-tinta-2">{it.variantTitle}</span> : null}
                  </span>
                  <span className="tabular text-[14px] text-tinta-2">
                    {it.quantity} × {formatARS(it.unitPrice)}
                  </span>
                  <span className="tabular w-24 text-right font-semibold">{formatARS(it.unitPrice * it.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="tabular space-y-1.5 border-t border-filete px-5 py-4 text-[14.5px]">
              <Row k="Subtotal" v={formatARS(o.subtotal)} />
              {o.promoDiscount > 0 ? <Row k={`Promo: ${o.promoName ?? "descuento"}`} v={`− ${formatARS(o.promoDiscount)}`} /> : null}
              {o.discount - o.promoDiscount > 0 ? <Row k={`Descuento${o.couponCode ? ` (${o.couponCode})` : ""}`} v={`− ${formatARS(o.discount - o.promoDiscount)}`} /> : null}
              <Row k={o.shippingLabel} v={o.shippingCost ? formatARS(o.shippingCost) : "Gratis"} />
              <div className="flex justify-between border-t border-filete pt-2 text-[17px] font-extrabold">
                <dt>Total</dt>
                <dd>{formatARS(o.total)}</dd>
              </div>
            </dl>
          </Card>

          <Card>
            <CardHeader title="Historial" />
            <ol className="px-5 py-4">
              {o.events.map((e) => (
                <li key={e.id} className="relative flex gap-3 pb-4 last:pb-0">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-verde" />
                  <span>
                    <span className="block text-[14.5px] font-medium">{e.message}</span>
                    <span className="text-[13px] text-tinta-2">{formatDateTime(e.createdAt)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Cliente" />
            <div className="space-y-1 px-5 py-4 text-[14.5px]">
              <p className="font-semibold">{o.contactName}</p>
              <p className="text-tinta-2">{o.contactEmail}</p>
              {o.contactPhone ? <p className="text-tinta-2">{o.contactPhone}</p> : null}
              {o.customerNote ? <p className="mt-3 rounded-[4px] bg-plano px-3 py-2 text-tinta">“{o.customerNote}”</p> : null}
            </div>
          </Card>
          <Card>
            <CardHeader title="Entrega" />
            <div className="space-y-1 px-5 py-4 text-[14.5px]">
              <p className="flex items-center gap-2 font-semibold">
                <MapPin className="h-4 w-4 text-tinta-2" /> {o.shippingLabel}
              </p>
              {o.shippingAddress ? <p className="text-tinta-2">{o.shippingAddress}{o.shippingCity ? `, ${o.shippingCity}` : ""}</p> : null}
              {o.shippingNotes ? <p className="text-tinta-2">{o.shippingNotes}</p> : null}
              {o.trackingCode ? <p>Seguimiento: <b>{o.trackingCode}</b></p> : null}
            </div>
          </Card>
          <Card>
            <CardHeader title="Pago" />
            <div className="space-y-1 px-5 py-4 text-[14.5px]">
              <p className="font-semibold">{PAYMENT_METHOD[o.paymentMethod]}</p>
              {o.paymentRef ? <p className="text-tinta-2">Código de transferencia: {o.paymentRef}</p> : null}
              {o.cvu ? <p className="text-tinta-2">CVU asignado: <span className="tabular">{o.cvu}</span></p> : null}
              {o.paidAt ? <p className="text-tinta-2">Pagado el {formatDateTime(o.paidAt)}</p> : null}
            </div>
          </Card>
          <Card>
            <CardHeader title="Nota interna" description="Solo la ves vos." />
            <form action={saveNoteAction} className="flex flex-col gap-2 p-5">
              <input type="hidden" name="id" value={o.id} />
              <Textarea name="notes" defaultValue={o.notes ?? ""} rows={3} placeholder="Ej: lo retira la hermana" />
              <button className={buttonClass("secondary", "sm", "self-end")}>Guardar nota</button>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-tinta-2">{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
