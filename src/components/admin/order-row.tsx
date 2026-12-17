import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import type { OrderStatus, PaymentMethod, ShippingType } from "@prisma/client";
import { Badge, buttonClass } from "@/components/ui";
import { FormAviso } from "@/components/ui/avisos";
import { SubmitButton } from "@/components/ui/action-form";
import { CHANNEL } from "@/lib/domain/channels";
import { formatARS } from "@/lib/domain/money";
import { nextStep } from "@/lib/domain/next-step";
import { ORDER_STATUS, PAYMENT_METHOD } from "@/lib/order-status";
import { formatDateTime } from "@/lib/utils";
import { ConfirmButton } from "./confirm-button";
import { markPaidAction, updateOrderStatusAction } from "@/app/admin/(panel)/pedidos/actions";

export type OrderRowData = {
  id: string; number: number; status: OrderStatus; contactName: string; createdAt: Date; total: number; channel: string;
  paymentMethod: PaymentMethod; shippingType: ShippingType; shippingLabel: string;
  items: { id: string; name: string; variantTitle: string | null; imageUrl: string | null; quantity: number }[];
};

/** Un pedido en la lista: qué hay que juntar, de quién es, y lo que sigue a un toque. */
export function OrderRow({ o }: { o: OrderRowData }) {
  const step = nextStep(o);
  // Por correo hace falta el código de seguimiento: se carga adentro del pedido.
  const dispatch = step?.status === "SHIPPED" && o.shippingType === "CARRIER";
  const href = `/admin/pedidos/${o.id}`;
  return (
    <li className="relative flex flex-wrap items-start gap-x-4 gap-y-3 px-4 py-4 hover:bg-fondo sm:flex-nowrap sm:px-5">
      <Photo items={o.items} />
      <div className="min-w-0 flex-1 basis-40">
        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <Link href={href} className="min-w-0 truncate text-[17px] font-bold after:absolute after:inset-0">{o.contactName}</Link>
          <Badge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Badge>
        </p>
        <p className="mt-1 line-clamp-2 text-[15px]">{o.items.map((i) => `${i.quantity > 1 ? `${i.quantity} × ` : ""}${i.name}${i.variantTitle ? ` (${i.variantTitle})` : ""}`).join(", ")}</p>
        <p className="mt-1 text-[14px] text-texto-2">
          <span className="tabular">#{o.number}</span> · {formatDateTime(o.createdAt)} · {o.channel === "ONLINE" ? o.shippingLabel : CHANNEL[o.channel]}
        </p>
      </div>
      <div className="flex w-full flex-row-reverse items-baseline justify-between gap-3 sm:ml-auto sm:block sm:w-auto sm:shrink-0 sm:text-right">
        <p className="tabular text-[18px] font-bold">{formatARS(o.total)}</p>
        <p className="text-[14px] text-texto-2">{PAYMENT_METHOD[o.paymentMethod]}</p>
      </div>
        <div className="relative z-[1] w-full empty:hidden sm:flex sm:w-40 sm:shrink-0 sm:justify-end sm:empty:block">
          {o.status === "PENDING" ? (
            <FormAviso action={markPaidAction} aviso={`Pago de ${o.contactName.split(" ")[0]} confirmado`} className="[&>button]:w-full sm:[&>button]:w-auto">
              <input type="hidden" name="id" value={o.id} />
              <ConfirmButton variant="secondary" message={`¿Ya te entraron ${formatARS(o.total)}?`}>Ya me pagó</ConfirmButton>
            </FormAviso>
          ) : dispatch ? (
            <Link href={href} className={buttonClass("primary", "md", "w-full sm:w-auto")}>Despachar</Link>
          ) : step ? (
            <FormAviso action={updateOrderStatusAction} aviso={`Pedido #${o.number}: ${step.done.toLowerCase()}`}>
              <input type="hidden" name="id" value={o.id} />
              <input type="hidden" name="status" value={step.status} />
              <SubmitButton pendingText="Un segundo…" className="w-full sm:w-auto">{step.label}</SubmitButton>
            </FormAviso>
          ) : null}
        </div>
    </li>
  );
}

/** La foto de lo primero que hay que juntar y cuántas unidades son en total. */
function Photo({ items }: { items: OrderRowData["items"] }) {
  const units = items.reduce((n, i) => n + i.quantity, 0);
  const url = items.find((i) => i.imageUrl)?.imageUrl;
  return (
    <div className="relative shrink-0">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" loading="lazy" className="h-16 w-16 rounded-lg bg-fondo object-cover" />
      ) : (
        <span className="grid h-16 w-16 place-items-center rounded-lg bg-fondo text-texto-2"><ShoppingBag className="h-5 w-5" strokeWidth={1.6} /></span>
      )}
      {units > 1 ? <span className="tabular absolute -right-2 -top-2 grid h-6 min-w-6 place-items-center rounded-full bg-accion px-1.5 text-[13px] font-bold text-white ring-2 ring-superficie"><span className="sr-only">Unidades: </span>{units}</span> : null}
    </div>
  );
}
