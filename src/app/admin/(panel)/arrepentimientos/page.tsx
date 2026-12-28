import Link from "next/link";
import { Undo2 } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Card, EmptyState, PageHeader, buttonClass } from "@/components/ui";
import { formatDateTime, waLink } from "@/lib/utils";
import { resolveWithdrawalAction } from "./actions";

export const metadata = { title: "Arrepentimientos" };

export default async function WithdrawalsPage() {
  const { store } = await requireStore();
  const list = await db.withdrawal.findMany({ where: { storeId: store.id }, orderBy: [{ resolvedAt: { sort: "asc", nulls: "first" } }, { createdAt: "desc" }], take: 200 });
  const orders = await db.order.findMany({ where: { storeId: store.id, number: { in: list.flatMap((w) => w.orderNumber ?? []) } }, select: { id: true, number: true } });
  return (
    <>
      <PageHeader title="Arrepentimientos" description="Quien compra online tiene 10 días desde que lo recibe para devolverlo. Contactalo, coordiná la devolución y marcalo como resuelto." />
      <Card>
        {list.length === 0 ? (
          <EmptyState icon={<Undo2 className="h-7 w-7" strokeWidth={1.6} />} title="Nadie pidió una devolución" text="Si alguien usa el botón de arrepentimiento de tu tienda, lo vas a ver acá y en el inicio." />
        ) : (
          <ul className="divide-y divide-borde">
            {list.map((w) => {
              const order = orders.find((o) => o.number === w.orderNumber);
              const wa = waLink(w.phone, `Hola ${w.name.split(" ")[0]}! Te escribimos de ${store.name} por tu devolución (${w.code}).`);
              return (
                <li key={w.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="flex flex-wrap items-center gap-2 text-[16px] font-bold">{w.name} {w.resolvedAt ? <Badge tone="ok">Resuelto</Badge> : <Badge tone="warn">Por resolver</Badge>}</p>
                    <p className="mt-0.5 break-words text-[14.5px] text-texto-2">{w.email}{w.phone ? ` · ${w.phone}` : ""}</p>
                    <p className="text-[14.5px] text-texto-2">
                      {w.code} · {formatDateTime(w.createdAt)}
                      {w.orderNumber ? <> · {order ? <Link href={`/admin/pedidos/${order.id}`} className="font-semibold text-texto underline underline-offset-4">Pedido #{w.orderNumber}</Link> : `Dice ser el pedido #${w.orderNumber} (no existe)`}</> : null}
                    </p>
                    {w.reason ? <p className="mt-2 whitespace-pre-line break-words text-[15px]">{w.reason}</p> : null}
                  </div>
                  {w.resolvedAt ? null : (
                    <div className="flex flex-wrap gap-2">
                      {wa ? <a href={wa} target="_blank" rel="noreferrer" className={buttonClass("secondary")}>Escribirle</a> : <a href={`mailto:${w.email}`} className={buttonClass("secondary")}>Mandarle un mail</a>}
                      <form action={resolveWithdrawalAction}><input type="hidden" name="id" value={w.id} /><button className={buttonClass("primary")}>Marcar resuelto</button></form>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
