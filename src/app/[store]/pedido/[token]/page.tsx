import { notFound } from "next/navigation";
import { Check, Clock, MessageCircle, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { ORDER_STATUS, PAYMENT_METHOD } from "@/lib/order-status";
import { ProductThumb } from "@/components/product-thumb";
import { CopyField } from "@/components/store/copy-field";
import { AutoRefresh } from "@/components/store/auto-refresh";
import { simulationAllowed } from "@/lib/payments/cvu";
import { cn, formatDateTime, waLink } from "@/lib/utils";
import { payWithMpAction, retryCvuAction, simulateCvuTransferAction } from "./actions";

export const metadata = { title: "Tu pedido", robots: { index: false } };

const STEPS = ["PENDING", "PAID", "PACKED", "SHIPPED", "DELIVERED"] as const;

export default async function OrderStatusPage({ params }: { params: Promise<{ store: string; token: string }> }) {
  const { store: slug, token } = await params;
  const o = await db.order.findUnique({ where: { publicToken: token }, include: { store: true, items: true } });
  if (!o || o.store.slug !== slug) notFound();
  const s = o.store;
  const pending = o.paymentStatus !== "APPROVED" && o.status === "PENDING";
  const steps: readonly string[] = o.shippingType === "PICKUP" ? STEPS.filter((x) => x !== "SHIPPED") : STEPS;
  const idx = steps.indexOf(o.status);
  const wa = waLink(s.whatsapp, `Hola! Hice el pedido #${o.number} por ${formatARS(o.total)}.${o.paymentMethod === "TRANSFER" ? " Te paso el comprobante de la transferencia." : ""}`);
  const simulated = simulationAllowed(s.slug);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      {(o.paymentMethod === "CVU" || o.paymentMethod === "MERCADOPAGO") && pending ? <AutoRefresh /> : null}
      <div className="text-center">
        <span className={cn("mx-auto grid h-14 w-14 place-items-center rounded-full", pending ? "bg-[#fbf0dd] text-[#a35c08]" : "bg-[#e4f3ea] text-[#1f7a4d]")}>
          {pending ? <Clock className="h-7 w-7" /> : <Check className="h-7 w-7" strokeWidth={3} />}
        </span>
        <h1 className="mt-4 text-[28px] font-bold tracking-[-0.02em]">{pending ? "¡Pedido recibido!" : o.status === "CANCELED" ? "Pedido cancelado" : "¡Gracias por tu compra!"}</h1>
        <p className="mt-1 text-black/60">
          Pedido #{o.number} · {formatDateTime(o.createdAt)}
        </p>
      </div>

      {o.status !== "CANCELED" ? (
        <ol className="mt-8 flex items-start">
          {steps.map((st, i) => (
            <li key={st} className="flex flex-1 flex-col items-center text-center">
              <div className="flex w-full items-center">
                <span className={cn("h-0.5 flex-1", i === 0 ? "opacity-0" : i <= idx ? "bg-[var(--brand)]" : "bg-black/10")} />
                <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full text-[13px] font-bold", i <= idx ? "bg-[var(--brand)] text-[var(--brand-contrast)]" : "bg-black/[0.06] text-black/40")}>
                  {i < idx || (i === idx && st === "DELIVERED") ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                </span>
                <span className={cn("h-0.5 flex-1", i === steps.length - 1 ? "opacity-0" : i < idx ? "bg-[var(--brand)]" : "bg-black/10")} />
              </div>
              <span className={cn("mt-2 px-1 text-[12px] leading-tight", i === idx ? "font-bold" : "text-black/50")}>
                {st === "PENDING" ? "Pago" : st === "PAID" ? "Preparando" : st === "PACKED" ? (o.shippingType === "PICKUP" ? "Listo para retirar" : "Listo") : st === "SHIPPED" ? "En camino" : "Entregado"}
              </span>
            </li>
          ))}
        </ol>
      ) : null}

      {pending ? (
        <section className="mt-8 rounded-2xl bg-[#f6f4f0] p-5 sm:p-6">
          {o.paymentMethod === "CVU" && o.cvu ? (
            <>
              <h2 className="text-[19px] font-bold">Transferí a este CVU</h2>
              <p className="mt-1 text-[14.5px] text-black/60">Es exclusivo para tu pedido. Cuando llegue la transferencia, el pago se confirma solo, no hace falta mandar comprobante.</p>
              <div className="mt-4 flex flex-col gap-2">
                <CopyField label="Monto exacto" value={((o.total - o.amountReceived) / 100).toFixed(2).replace(".", ",")} display={formatARS(o.total - o.amountReceived)} big />
                <CopyField label="CVU" value={o.cvu} />
                {o.cvuAlias ? <CopyField label="Alias" value={o.cvuAlias} /> : null}
              </div>
              {o.cvuExpiresAt ? <p className="mt-3 text-[13.5px] text-black/55">Válido hasta el {formatDateTime(o.cvuExpiresAt)}. Esta página se actualiza sola.</p> : null}
              {simulated ? (
                <form action={simulateCvuTransferAction} className="mt-4 rounded-xl border-2 border-dashed border-[#a35c08]/40 bg-[#fbf0dd] p-4">
                  <input type="hidden" name="token" value={o.publicToken} />
                  <p className="flex items-center gap-2 text-[14px] font-semibold text-[#a35c08]"><Sparkles className="h-4 w-4" /> Modo demostración</p>
                  <p className="mt-1 text-[13.5px] text-black/65">Este CVU es de prueba. Tocá el botón para simular que llegó la transferencia y ver cómo se aprueba el pedido solo.</p>
                  <button className="mt-3 rounded-full bg-[#a35c08] px-4 py-2 text-[14px] font-bold text-white">Simular transferencia recibida</button>
                </form>
              ) : null}
            </>
          ) : o.paymentMethod === "CVU" ? (
            <form action={retryCvuAction}>
              <input type="hidden" name="token" value={o.publicToken} />
              <h2 className="text-[19px] font-bold">Estamos generando tus datos de pago</h2>
              <p className="mt-1 text-[14.5px] text-black/60">Hubo una demora al crear el CVU de tu pedido. Tu pedido ya está reservado.</p>
              <button className="mt-4 h-12 rounded-full px-6 font-bold" style={{ background: "var(--brand)", color: "var(--brand-contrast)" }}>Obtener CVU</button>
            </form>
          ) : o.paymentMethod === "TRANSFER" ? (
            <>
              <h2 className="text-[19px] font-bold">Transferí para confirmar tu pedido</h2>
              <p className="mt-1 text-[14.5px] text-black/60">Transferí el monto exacto, con los centavos: así {s.name} identifica tu pago al instante.</p>
              <div className="mt-4 flex flex-col gap-2">
                <CopyField label="Monto exacto" value={(o.total / 100).toFixed(2).replace(".", ",")} display={formatARS(o.total)} big />
                {s.transferAlias ? <CopyField label="Alias" value={s.transferAlias} /> : null}
                {s.transferCbu ? <CopyField label="CBU / CVU" value={s.transferCbu} /> : null}
              </div>
              <p className="mt-3 text-[14px] text-black/60">
                {s.transferHolder ? <>Titular: <b>{s.transferHolder}</b>. </> : null}
                {s.transferBank ? <>Cuenta en {s.transferBank}. </> : null}
                Referencia: <b>{o.paymentRef}</b>
              </p>
            </>
          ) : o.paymentMethod === "MERCADOPAGO" ? (
            <>
              <h2 className="text-[19px] font-bold">Pagá con Mercado Pago</h2>
              <p className="mt-1 text-[14.5px] text-black/60">Si cerraste la ventana de pago, podés volver a intentarlo.</p>
              <form action={payWithMpAction} className="mt-4">
                <input type="hidden" name="token" value={o.publicToken} />
                <button className="h-12 rounded-full bg-[#009ee3] px-6 font-bold text-white">Ir a pagar {formatARS(o.total)}</button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-[19px] font-bold">Pagás en efectivo</h2>
              <p className="mt-1 text-[14.5px] text-black/60">Tené listos {formatARS(o.total)} para cuando {o.shippingType === "PICKUP" ? "retires" : "recibas"} tu pedido. {s.name} te va a contactar para coordinar.</p>
            </>
          )}
          {wa && o.paymentMethod !== "CVU" ? (
            <a href={wa} target="_blank" className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#1f9d55] px-4 py-2.5 text-[14px] font-bold text-white">
              <MessageCircle className="h-4 w-4" /> {o.paymentMethod === "TRANSFER" ? "Enviar comprobante por WhatsApp" : "Escribir a la tienda"}
            </a>
          ) : null}
        </section>
      ) : o.status !== "CANCELED" ? (
        <p className="mt-8 rounded-2xl bg-[#e4f3ea] p-5 text-center font-semibold text-[#1f7a4d]">{ORDER_STATUS[o.status].customer}{o.trackingCode ? ` · Seguimiento: ${o.trackingCode}` : ""}</p>
      ) : null}

      <section className="mt-8">
        <h2 className="text-[17px] font-bold">Resumen</h2>
        <ul className="mt-3 divide-y divide-black/[0.08]">
          {o.items.map((it) => (
            <li key={it.id} className="flex items-center gap-3 py-3">
              <ProductThumb url={it.imageUrl} name={it.name} className="w-14 shrink-0" rounded="rounded-lg" />
              <span className="min-w-0 flex-1 text-[14.5px]">
                <span className="block font-medium">{it.name}</span>
                <span className="text-black/55">{it.variantTitle ? `${it.variantTitle} · ` : ""}{it.quantity} u.</span>
              </span>
              <span className="tabular font-semibold">{formatARS(it.unitPrice * it.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="tabular space-y-1.5 border-t border-black/[0.08] pt-3 text-[15px]">
          <div className="flex justify-between"><dt className="text-black/60">Subtotal</dt><dd>{formatARS(o.subtotal)}</dd></div>
          {o.discount ? <div className="flex justify-between"><dt className="text-black/60">Descuentos</dt><dd>− {formatARS(o.discount)}</dd></div> : null}
          <div className="flex justify-between"><dt className="text-black/60">{o.shippingLabel}</dt><dd>{o.shippingCost ? formatARS(o.shippingCost) : "Gratis"}</dd></div>
          <div className="flex justify-between text-[18px] font-bold"><dt>Total</dt><dd>{formatARS(o.total)}</dd></div>
        </dl>
        <div className="mt-6 grid gap-4 rounded-2xl border border-black/[0.08] p-5 text-[14.5px] sm:grid-cols-2">
          <div>
            <p className="font-bold">Entrega</p>
            <p className="text-black/65">{o.shippingLabel}</p>
            {o.shippingAddress ? <p className="text-black/65">{o.shippingAddress}{o.shippingCity ? `, ${o.shippingCity}` : ""}</p> : null}
            {o.shippingType === "PICKUP" && s.pickupHours ? <p className="text-black/65">{s.pickupHours}</p> : null}
          </div>
          <div>
            <p className="font-bold">Pago</p>
            <p className="text-black/65">{PAYMENT_METHOD[o.paymentMethod]}</p>
          </div>
        </div>
        <p className="mt-4 text-center text-[13.5px] text-black/50">Guardá este link para seguir tu pedido. También te lo mandamos por email.</p>
      </section>
    </div>
  );
}
