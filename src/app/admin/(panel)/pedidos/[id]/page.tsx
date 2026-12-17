import { notFound } from "next/navigation";
import { CheckCircle2, MapPin, MessageCircle, Package, Printer, Truck, Wallet } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Badge, Card, CardHeader, Input, PageHeader, Select, Textarea, buttonClass } from "@/components/ui";
import { SubmitButton } from "@/components/ui/action-form";
import { FormAviso } from "@/components/ui/avisos";
import { CopyText } from "@/components/admin/copy-text";
import { CHANNEL } from "@/lib/domain/channels";
import { nextStep } from "@/lib/domain/next-step";
import { fullAddress } from "@/lib/domain/provinces";
import { CARRIERS, trackingPage } from "@/lib/domain/tracking";
import { formatWeight, orderWeight } from "@/lib/domain/weight";
import { ProductThumb } from "@/components/product-thumb";
import { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS } from "@/lib/order-status";
import { appUrl, formatDateTime, waLink } from "@/lib/utils";
import { markPaidAction, saveNoteAction, saveTrackingAction, updateOrderStatusAction } from "../actions";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Pedido" };

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { store } = await requireStore();
  const { id } = await params;
  const o = await db.order.findFirst({
    where: { id, storeId: store.id },
    include: { items: { include: { product: { select: { weightGrams: true } } } }, events: { orderBy: { createdAt: "desc" } } },
  });
  if (!o) notFound();

  const wa = waLink(o.contactPhone, `Hola ${o.contactName.split(" ")[0]}! Te escribimos de ${store.name} por tu pedido #${o.number}.${o.status === "PENDING" ? ` Acá tenés el detalle y cómo pagarlo: ${appUrl(`/${store.slug}/pedido/${o.publicToken}`)}` : ""}`);
  const next = nextStep(o);
  const NextIcon = next?.status === "PACKED" ? Package : next?.status === "SHIPPED" ? Truck : CheckCircle2;
  const weight = orderWeight(o.items.map((i) => ({ quantity: i.quantity, weightGrams: i.product?.weightGrams })), store.defaultWeightGrams);
  const ships = o.shippingType !== "PICKUP";
  const carriers = (
    <Select name="carrierName" defaultValue={o.carrierName ?? (store.carrierName && store.carrierName in CARRIERS ? store.carrierName : "Correo Argentino")} aria-label="Empresa">
      {Object.keys(CARRIERS).map((c) => <option key={c}>{c}</option>)}
    </Select>
  );

  return (
    <>
      <PageHeader
        title={`Pedido #${o.number}`}
        description={`${CHANNEL[o.channel] ?? "Tienda online"} · ${formatDateTime(o.createdAt)}`}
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
              <div className="mt-4 rounded-lg bg-warn-soft p-4">
                <p className="font-semibold text-warn">
                  Esperando el pago de {formatARS(o.total)} por {PAYMENT_METHOD[o.paymentMethod].toLowerCase()}.
                </p>
                {o.paymentMethod === "TRANSFER" && o.paymentRef ? (
                  <p className="mt-1 text-[14px] text-texto">
                    Buscá en tu cuenta una transferencia de <b className="tabular">{formatARS(o.total)}</b> con el código <b className="tabular">{o.paymentRef}</b> en el concepto.
                  </p>
                ) : null}
                {o.amountReceived > 0 ? <p className="mt-1 text-[14px]">Recibido hasta ahora: <b className="tabular">{formatARS(o.amountReceived)}</b></p> : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  <FormAviso action={markPaidAction} aviso="Pago confirmado">
                    <input type="hidden" name="id" value={o.id} />
                    <SubmitButton pendingText="Confirmando…"><Wallet className="h-4 w-4" /> Ya me pagó: confirmar pago</SubmitButton>
                  </FormAviso>
                  <form action={updateOrderStatusAction}>
                    <input type="hidden" name="id" value={o.id} />
                    <input type="hidden" name="status" value="CANCELED" />
                    <ConfirmButton message="¿Cancelar el pedido? Se repone el stock.">Cancelar pedido</ConfirmButton>
                  </form>
                </div>
              </div>
            ) : next ? (
              <FormAviso action={updateOrderStatusAction} aviso={next.done} className="mt-4 flex flex-wrap items-end gap-3">
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="status" value={next.status} />
                {next.status === "SHIPPED" ? (
                  <div className="grid w-full gap-3 sm:grid-cols-[200px_1fr]">
                    <label className="flex flex-col gap-1.5"><span className="text-sm font-semibold">Lo mandé por</span>{carriers}</label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-sm font-semibold">Código de seguimiento (opcional)</span>
                      <Input name="trackingCode" defaultValue={o.trackingCode ?? ""} placeholder="Ej: 360000012345678" maxLength={60} />
                    </label>
                  </div>
                ) : null}
                <SubmitButton size="lg" pendingText="Un segundo…"><NextIcon className="h-5 w-5" /> {next.label}</SubmitButton>
              </FormAviso>
            ) : o.status === "DELIVERED" ? (
              <p className="mt-3 flex items-center gap-2 font-semibold text-ok">
                <CheckCircle2 className="h-5 w-5" /> Pedido completado.
              </p>
            ) : null}
            {o.status !== "PENDING" && o.status !== "CANCELED" && o.status !== "DELIVERED" ? (
              <form action={updateOrderStatusAction} className="mt-4 border-t border-borde pt-4">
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
            <ul className="divide-y divide-borde">
              {o.items.map((it) => (
                <li key={it.id} className="flex items-center gap-3 px-5 py-3">
                  <ProductThumb url={it.imageUrl} name={it.name} className="w-12 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{it.name}</span>
                    {it.variantTitle ? <span className="text-[13px] text-texto-2">{it.variantTitle}</span> : null}
                  </span>
                  <span className="tabular text-[14px] text-texto-2">
                    {it.quantity} × {formatARS(it.unitPrice)}
                  </span>
                  <span className="tabular w-24 text-right font-semibold">{formatARS(it.unitPrice * it.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="tabular space-y-1.5 border-t border-borde px-5 py-4 text-[14.5px]">
              <Row k="Subtotal" v={formatARS(o.subtotal)} />
              {o.promoDiscount > 0 ? <Row k={`Promo: ${o.promoName ?? "descuento"}`} v={`− ${formatARS(o.promoDiscount)}`} /> : null}
              {o.discount - o.promoDiscount > 0 ? <Row k={`Descuento${o.couponCode ? ` (${o.couponCode})` : ""}`} v={`− ${formatARS(o.discount - o.promoDiscount)}`} /> : null}
              <Row k={o.shippingLabel} v={o.shippingCost ? formatARS(o.shippingCost) : "Gratis"} />
              <div className="flex justify-between border-t border-borde pt-2 text-[17px] font-extrabold">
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
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accion" />
                  <span>
                    <span className="block text-[14.5px] font-medium">{e.message}</span>
                    <span className="text-[13px] text-texto-2">{formatDateTime(e.createdAt)}</span>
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
              {o.contactEmail ? <p className="text-texto-2">{o.contactEmail}</p> : null}
              {o.contactPhone ? <p className="text-texto-2">{o.contactPhone}</p> : null}
              {o.customerNote ? <p className="mt-3 rounded-lg bg-relleno px-3 py-2 text-texto">“{o.customerNote}”</p> : null}
            </div>
          </Card>
          <Card>
            <CardHeader title="Entrega" />
            <div className="space-y-1 px-5 py-4 text-[14.5px]">
              <p className="flex items-center gap-2 font-semibold">
                <MapPin className="h-4 w-4 text-texto-2" /> {o.shippingLabel}
              </p>
              {o.shippingAddress ? <p className="text-texto-2">{fullAddress(o)}</p> : null}
              {o.shippingNotes ? <p className="text-texto-2">{o.shippingNotes}</p> : null}
              {ships ? <p className="text-texto-2">Peso estimado: <b className="tabular text-texto">{formatWeight(weight.grams)}</b>{weight.missing ? ". Hay productos sin peso cargado: usamos el de tu tienda." : ""}</p> : null}
              {ships && o.shippingAddress ? <div className="pt-2"><CopyText text={[o.contactName, fullAddress(o), o.contactPhone, o.shippingNotes].filter(Boolean).join("\n")} label="Copiar datos para la etiqueta" /></div> : null}
              {ships && (o.status === "SHIPPED" || o.status === "DELIVERED") ? (
                <FormAviso action={saveTrackingAction} aviso="Seguimiento guardado" className="mt-3 flex flex-col gap-2 border-t border-borde pt-4">
                  <input type="hidden" name="id" value={o.id} />
                  <p className="font-semibold">Seguimiento</p>
                  {carriers}
                  <Input name="trackingCode" defaultValue={o.trackingCode ?? ""} placeholder="Código de seguimiento" aria-label="Código de seguimiento" maxLength={60} />
                  <div className="flex items-center justify-between gap-3">
                    {o.trackingCode && trackingPage(o.carrierName) ? <a href={trackingPage(o.carrierName)!} target="_blank" rel="noreferrer" className="text-[14px] font-semibold underline underline-offset-4">Ver en {o.carrierName}</a> : <span />}
                    <button className={buttonClass("secondary", "sm")}>Guardar</button>
                  </div>
                </FormAviso>
              ) : null}
            </div>
          </Card>
          <Card>
            <CardHeader title="Pago" />
            <div className="space-y-1 px-5 py-4 text-[14.5px]">
              <p className="font-semibold">{PAYMENT_METHOD[o.paymentMethod]}</p>
              {o.paymentRef ? <p className="text-texto-2">Código de transferencia: {o.paymentRef}</p> : null}
              {o.cvu ? <p className="text-texto-2">CVU asignado: <span className="tabular">{o.cvu}</span></p> : null}
              {o.paidAt ? <p className="text-texto-2">Pagado el {formatDateTime(o.paidAt)}</p> : null}
            </div>
          </Card>
          <Card>
            <CardHeader title="Nota interna" description="Solo la ves vos." />
            <FormAviso action={saveNoteAction} aviso="Nota guardada" className="flex flex-col gap-2 p-5">
              <input type="hidden" name="id" value={o.id} />
              <Textarea name="notes" defaultValue={o.notes ?? ""} rows={3} placeholder="Ej: lo retira la hermana" />
              <button className={buttonClass("secondary", "sm", "self-end")}>Guardar nota</button>
            </FormAviso>
          </Card>
        </div>
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-texto-2">{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
