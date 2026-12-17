import { notFound } from "next/navigation";
import { Check, MessageCircle, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { fullAddress } from "@/lib/domain/provinces";
import { trackingPage } from "@/lib/domain/tracking";
import { ORDER_STATUS, PAYMENT_METHOD } from "@/lib/order-status";
import { ProductThumb } from "@/components/product-thumb";
import { CopyField } from "@/components/store/copy-field";
import { AutoRefresh } from "@/components/store/auto-refresh";
import { simulationAllowed } from "@/lib/payments/cvu";
import { cn, formatDateTime, waLink } from "@/lib/utils";
import { conNovedades } from "@/lib/novedades";
import { brandBtn } from "@/components/store/styles";
import { payWithMpAction, retryCvuAction, simulateCvuTransferAction } from "./actions";

export const metadata = { title: "Tu pedido", robots: { index: false }, referrer: "origin" as const };

const STEPS = ["PENDING", "PAID", "PACKED", "SHIPPED", "DELIVERED"] as const;

export default async function OrderStatusPage({ params }: { params: Promise<{ store: string; token: string }> }) {
  const { store: slug, token } = await params;
  const o = await db.order.findUnique({ where: { publicToken: token }, include: { store: true, items: true } });
  if (!o || o.store.slug !== slug) notFound();
  const s = o.store;
  const pending = o.paymentStatus !== "APPROVED" && o.status === "PENDING";
  const steps: readonly string[] = o.shippingType === "PICKUP" ? STEPS.filter((x) => x !== "SHIPPED") : STEPS;
  const idx = steps.indexOf(o.status);
  const wa = waLink(s.whatsapp, `Hola! Hice el pedido #${o.number} por ${formatARS(o.total)}.${o.paymentMethod === "TRANSFER" ? ` Te paso el comprobante de la transferencia${o.paymentRef ? ` (código ${o.paymentRef})` : ""}.` : ""}`);
  const simulated = simulationAllowed(s);

  const stepLabel = (st: string) =>
    st === "PENDING" ? "Pedido recibido" : st === "PAID" ? "Pago confirmado, en preparación" : st === "PACKED" ? (o.shippingType === "PICKUP" ? "Listo para retirar" : "Listo para enviar") : st === "SHIPPED" ? "En camino" : "Entregado";

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      {(o.paymentMethod === "CVU" || o.paymentMethod === "MERCADOPAGO") && pending ? <AutoRefresh /> : null}
      {conNovedades(s.slug) && o.status !== "CANCELED" && Date.now() - o.createdAt.getTime() < 10 * 60_000 ? (
        <div className="mb-7 flex items-center gap-5 rounded-[6px] bg-[var(--brand)] p-5 text-[var(--brand-contrast)] sm:p-7">
          <svg viewBox="0 0 48 48" className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M8 25.5 19 36.5 40 12" pathLength={1} className="tilde" /></svg>
          <p className="text-[21px] font-bold leading-tight sm:text-[26px]">Listo, {o.contactName.trim().split(/\s+/)[0]}. {s.name} ya tiene tu pedido.</p>
        </div>
      ) : null}
      <div className="border-b border-t-line pb-6">
        <p className="tabular text-[14px] text-t-ink-2">Pedido #{o.number} · {formatDateTime(o.createdAt)}</p>
        <h1 className="mt-1 text-[30px] font-bold leading-tight tracking-[-0.02em]">{pending ? "¡Pedido recibido!" : o.status === "CANCELED" ? "Pedido cancelado" : "¡Gracias por tu compra!"}</h1>
        {pending ? <p className="mt-1 text-t-ink-2">Falta un paso: {o.paymentMethod === "CASH" || o.paymentMethod === "CARD" ? "pagarlo al recibirlo." : "el pago. Abajo tenés los datos."}</p> : null}
      </div>

      {o.status !== "CANCELED" ? (
        <ol className="mt-6" aria-label="Estado del pedido">
          {steps.map((st, i) => {
            const done = i < idx || (i === idx && (st === "DELIVERED" || !pending));
            const current = i === idx;
            return (
              <li key={st} className="relative flex gap-4 pb-5 last:pb-0">
                {i < steps.length - 1 ? <span className={cn("absolute left-[11px] top-7 h-[calc(100%-24px)] w-0.5", i < idx ? "bg-t-ink" : "bg-t-line")} aria-hidden /> : null}
                <span
                  className={cn(
                    "relative z-[1] mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2",
                    done ? "border-t-ink bg-t-ink text-white" : current ? "border-t-ink bg-white" : "border-t-line bg-white",
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : current ? <span className="h-2 w-2 rounded-full bg-t-ink" /> : null}
                </span>
                <span className={cn("text-[15.5px] leading-snug", current ? "font-bold" : done ? "" : "text-t-ink-2")}>
                  {stepLabel(st)}
                  {current && st === "SHIPPED" && o.trackingCode ? <span className="tabular block text-[14px] font-normal text-t-ink-2">Seguimiento: {o.trackingCode}</span> : null}
                  {current && st === "PACKED" && o.shippingType === "PICKUP" && s.pickupHours ? <span className="block text-[14px] font-normal text-t-ink-2">{s.pickupHours}</span> : null}
                </span>
              </li>
            );
          })}
        </ol>
      ) : null}

      {o.trackingCode && (o.status === "SHIPPED" || o.status === "DELIVERED") && conNovedades(s.slug) ? (
        <div className="mt-6">
          <CopyField label={`Seguimiento${o.carrierName ? ` de ${o.carrierName}` : ""}`} value={o.trackingCode} />
          {trackingPage(o.carrierName) ? <a href={trackingPage(o.carrierName)!} target="_blank" rel="noreferrer" className="mt-3 inline-block text-[15px] font-semibold underline underline-offset-4">Ver dónde está, en la página de {o.carrierName}</a> : null}
        </div>
      ) : null}

      {pending ? (
        <section className="mt-8 rounded-[6px] border border-t-line bg-t-soft p-5 sm:p-6">
          {o.paymentMethod === "CVU" && o.cvu ? (
            <>
              <h2 className="text-[19px] font-bold">Transferí a este CVU</h2>
              <p className="mt-1 text-[14.5px] text-t-ink-2">Es exclusivo para tu pedido. Cuando llegue la transferencia, el pago se confirma solo, no hace falta mandar comprobante.</p>
              <div className="mt-4 flex flex-col gap-2">
                <CopyField label="Monto exacto" value={((o.total - o.amountReceived) / 100).toFixed(2).replace(".", ",")} display={formatARS(o.total - o.amountReceived)} big />
                <CopyField label="CVU" value={o.cvu} />
                {o.cvuAlias ? <CopyField label="Alias" value={o.cvuAlias} /> : null}
              </div>
              {o.cvuExpiresAt ? <p className="mt-3 text-[13.5px] text-t-ink-2">Válido hasta el {formatDateTime(o.cvuExpiresAt)}. Esta página se actualiza sola.</p> : null}
              {simulated ? (
                <form action={simulateCvuTransferAction} className="mt-4 rounded-[6px] border-2 border-dashed border-warn/40 bg-warn-soft p-4">
                  <input type="hidden" name="token" value={o.publicToken} />
                  <p className="flex items-center gap-2 text-[14px] font-semibold text-warn"><Sparkles className="h-4 w-4" /> Modo demostración</p>
                  <p className="mt-1 text-[13.5px] text-t-ink-2">Este CVU es de prueba. Tocá el botón para simular que llegó la transferencia y ver cómo se aprueba el pedido solo.</p>
                  <button className="mt-3 h-11 rounded-[6px] bg-warn px-4 text-[14px] font-bold text-white">Simular transferencia recibida</button>
                </form>
              ) : null}
            </>
          ) : o.paymentMethod === "CVU" ? (
            <form action={retryCvuAction}>
              <input type="hidden" name="token" value={o.publicToken} />
              <h2 className="text-[19px] font-bold">Estamos generando tus datos de pago</h2>
              <p className="mt-1 text-[14.5px] text-t-ink-2">Hubo una demora al crear el CVU de tu pedido. Tu pedido ya está reservado.</p>
              <button className={cn(brandBtn, "mt-4")}>Obtener CVU</button>
            </form>
          ) : o.paymentMethod === "TRANSFER" ? (
            <>
              <h2 className="text-[19px] font-bold">Transferí para confirmar tu pedido</h2>
              <p className="mt-1 text-[14.5px] text-t-ink-2">
                {o.paymentRef ? <>Poné este código en el <b>concepto o motivo</b> de la transferencia: así {s.name} identifica tu pago al instante.</> : <>Transferí el total a esta cuenta.</>}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                {o.paymentRef ? <CopyField label="Código para el concepto" value={o.paymentRef} big /> : null}
                <CopyField label="Monto" value={(o.total / 100).toFixed(2).replace(".", ",")} display={formatARS(o.total)} />
                {s.transferAlias ? <CopyField label="Alias" value={s.transferAlias} /> : null}
                {s.transferCbu ? <CopyField label="CBU / CVU" value={s.transferCbu} /> : null}
              </div>
              <p className="mt-3 text-[14px] text-t-ink-2">
                {s.transferHolder ? <>Titular: <b>{s.transferHolder}</b>. </> : null}
                {s.transferBank ? <>Cuenta en {s.transferBank}. </> : null}
              </p>
            </>
          ) : o.paymentMethod === "MERCADOPAGO" ? (
            <>
              <h2 className="text-[19px] font-bold">Pagá con Mercado Pago</h2>
              <p className="mt-1 text-[14.5px] text-t-ink-2">Si cerraste la ventana de pago, podés volver a intentarlo.</p>
              <form action={payWithMpAction} className="mt-4">
                <input type="hidden" name="token" value={o.publicToken} />
                <button className="h-12 rounded-[6px] bg-[#009ee3] px-6 font-bold text-white">Ir a pagar {formatARS(o.total)}</button>
              </form>
            </>
          ) : o.paymentMethod === "CARD" ? (
            <>
              <h2 className="text-[19px] font-bold">Pagás con tarjeta o QR</h2>
              <p className="mt-1 text-[14.5px] text-t-ink-2">Son {formatARS(o.total)}. Coordiná el pago con {s.name}.</p>
            </>
          ) : (
            <>
              <h2 className="text-[19px] font-bold">Pagás en efectivo</h2>
              <p className="mt-1 text-[14.5px] text-t-ink-2">Tené listos {formatARS(o.total)} para cuando {o.shippingType === "PICKUP" ? "retires" : "recibas"} tu pedido. {s.name} te va a contactar para coordinar.</p>
            </>
          )}
          {wa && o.paymentMethod !== "CVU" ? (
            <a href={wa} target="_blank" className="mt-4 inline-flex h-11 items-center gap-2 rounded-[6px] bg-[#1f8a4c] px-4 text-[14px] font-bold text-white">
              <MessageCircle className="h-4 w-4" /> {o.paymentMethod === "TRANSFER" ? "Enviar comprobante por WhatsApp" : "Escribir a la tienda"}
            </a>
          ) : null}
        </section>
      ) : o.status !== "CANCELED" ? (
        <p className="sr-only">{ORDER_STATUS[o.status].customer}</p>
      ) : null}

      <section className="mt-10">
        <h2 className="border-b border-t-line pb-3 text-[19px] font-bold">Resumen</h2>
        <ul className="divide-y divide-t-line">
          {o.items.map((it) => (
            <li key={it.id} className="flex items-center gap-3 py-3">
              <ProductThumb url={it.imageUrl} name={it.name} className="w-14 shrink-0" rounded="rounded-[4px]" />
              <span className="min-w-0 flex-1 text-[14.5px]">
                <span className="block font-medium">{it.name}</span>
                <span className="text-t-ink-2">{it.variantTitle ? `${it.variantTitle} · ` : ""}{it.quantity} u.</span>
              </span>
              <span className="tabular font-semibold">{formatARS(it.unitPrice * it.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="tabular space-y-1.5 border-t border-t-line pt-3 text-[15px]">
          <div className="flex justify-between"><dt className="text-t-ink-2">Subtotal</dt><dd>{formatARS(o.subtotal)}</dd></div>
          {o.promoDiscount ? <div className="flex justify-between gap-4"><dt className="text-t-ink-2">{o.promoName ?? "Promo"}</dt><dd className="shrink-0">− {formatARS(o.promoDiscount)}</dd></div> : null}
          {o.discount - o.promoDiscount > 0 ? <div className="flex justify-between"><dt className="text-t-ink-2">{o.promoDiscount ? "Otros descuentos" : "Descuentos"}</dt><dd>− {formatARS(o.discount - o.promoDiscount)}</dd></div> : null}
          <div className="flex justify-between"><dt className="text-t-ink-2">{o.shippingLabel}</dt><dd>{o.shippingCost ? formatARS(o.shippingCost) : "Gratis"}</dd></div>
          <div className="flex justify-between border-t border-t-line pt-2 text-[18px] font-bold"><dt>Total</dt><dd>{formatARS(o.total)}</dd></div>
        </dl>
        <div className="mt-6 grid gap-4 rounded-[6px] border border-t-line p-5 text-[14.5px] sm:grid-cols-2">
          <div>
            <p className="font-bold">Entrega</p>
            <p className="text-t-ink-2">{o.shippingLabel}</p>
            {o.shippingAddress ? <p className="text-t-ink-2">{fullAddress(o)}</p> : null}
            {o.shippingType === "PICKUP" && s.pickupHours ? <p className="text-t-ink-2">{s.pickupHours}</p> : null}
          </div>
          <div>
            <p className="font-bold">Pago</p>
            <p className="text-t-ink-2">{PAYMENT_METHOD[o.paymentMethod]}</p>
          </div>
        </div>
        <p className="mt-4 text-center text-[13.5px] text-t-ink-2">Guardá este link para seguir tu pedido.{o.channel === "ONLINE" ? " También te lo mandamos por email." : ""}</p>
      </section>
    </div>
  );
}
