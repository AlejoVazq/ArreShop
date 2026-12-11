import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import type { OrderStatus } from "@prisma/client";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Badge, Card, EmptyState, Input, PageHeader, Table, Td, Th } from "@/components/ui";
import { ORDER_STATUS, PAYMENT_METHOD } from "@/lib/order-status";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Pedidos" };

const TABS: { key: string; label: string; statuses?: OrderStatus[] }[] = [
  { key: "", label: "Todos" },
  { key: "PENDING", label: "Esperando pago", statuses: ["PENDING"] },
  { key: "PAID", label: "Por preparar", statuses: ["PAID"] },
  { key: "PACKED", label: "Listos", statuses: ["PACKED"] },
  { key: "SHIPPED", label: "Enviados", statuses: ["SHIPPED"] },
  { key: "DONE", label: "Finalizados", statuses: ["DELIVERED", "CANCELED"] },
];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ estado?: string; q?: string }> }) {
  const { store } = await requireStore();
  const sp = await searchParams;
  const tab = TABS.find((t) => t.key === (sp.estado ?? "")) ?? TABS[0];
  const q = sp.q?.trim() || "";
  const num = parseInt(q.replace("#", ""), 10);
  const [orders, counts] = await Promise.all([
    db.order.findMany({
      where: {
        storeId: store.id,
        ...(tab.statuses ? { status: { in: tab.statuses } } : {}),
        ...(q ? { OR: [{ contactName: { contains: q, mode: "insensitive" as const } }, { contactEmail: { contains: q, mode: "insensitive" as const } }, ...(num ? [{ number: num }] : [])] } : {}),
      },
      include: { _count: { select: { items: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    db.order.groupBy({ by: ["status"], where: { storeId: store.id }, _count: true }),
  ]);
  const countOf = (s?: OrderStatus[]) => (s ? counts.filter((c) => s.includes(c.status)).reduce((a, c) => a + c._count, 0) : counts.reduce((a, c) => a + c._count, 0));

  return (
    <>
      <PageHeader title="Pedidos" description="Cuando confirmás un pago o cambiás el estado, le avisamos al cliente por email." />
      <div className="sin-barra -mx-4 mb-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex w-max border-b border-filete">
          {TABS.map((t) => {
            const n = countOf(t.statuses);
            return (
              <Link
                key={t.key}
                href={t.key ? `/admin/pedidos?estado=${t.key}` : "/admin/pedidos"}
                aria-current={tab.key === t.key ? "page" : undefined}
                className={cn("relative flex h-11 items-center gap-2 px-3.5 text-[14px] font-semibold transition-colors", tab.key === t.key ? "text-tinta after:absolute after:inset-x-2 after:-bottom-px after:h-[3px] after:bg-verde" : "text-tinta-2 hover:text-tinta")}
              >
                {t.label}
                <span className={cn("tabular rounded-[2px] px-1.5 text-[12px]", tab.key === t.key ? "bg-verde text-white" : "bg-manzana/70")}>{n}</span>
              </Link>
            );
          })}
        </div>
      </div>
      <Card>
        <form className="border-b border-filete p-3">
          {tab.key ? <input type="hidden" name="estado" value={tab.key} /> : null}
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-2" />
            <Input name="q" defaultValue={q} placeholder="Buscar por número, nombre o email" className="pl-9" />
          </div>
        </form>
        {orders.length === 0 ? (
          <EmptyState icon={<ShoppingBag className="h-6 w-6" />} title="No hay pedidos acá" text={q ? "Probá con otra búsqueda." : "Cuando entre un pedido con este estado lo vas a ver en esta lista."} />
        ) : (
          <>
            {/* Celular: tarjetas */}
            <ul className="divide-y divide-filete md:hidden">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/pedidos/${o.id}`} className="block px-4 py-3.5 active:bg-papel-2">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="min-w-0 truncate font-semibold">{o.contactName}</span>
                      <span className="tabular shrink-0 font-bold">{formatARS(o.total)}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] text-tinta-2">
                      <span className="tabular">#{o.number}</span> · {formatDateTime(o.createdAt)} · {o._count.items} {o._count.items === 1 ? "producto" : "productos"}
                    </span>
                    <span className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Badge>
                      <span className="text-[12.5px] text-tinta-2">{PAYMENT_METHOD[o.paymentMethod]} · {o.shippingLabel}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {/* Escritorio: tabla */}
            <div className="hidden px-5 pb-2 md:block">
              <Table>
                <thead>
                  <tr>
                    <Th>N°</Th>
                    <Th>Cliente</Th>
                    <Th>Pago y entrega</Th>
                    <Th>Estado</Th>
                    <Th numeric>Total</Th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id} className="group relative hover:bg-papel-2">
                      <Td className="font-semibold text-tinta-2">
                        <Link href={`/admin/pedidos/${o.id}`} className="after:absolute after:inset-0">#{o.number}</Link>
                      </Td>
                      <Td>
                        <span className="block font-semibold">{o.contactName}</span>
                        <span className="text-[13px] text-tinta-2">{formatDateTime(o.createdAt)} · {o._count.items} {o._count.items === 1 ? "producto" : "productos"}</span>
                      </Td>
                      <Td className="text-[13.5px] text-tinta-2">
                        {PAYMENT_METHOD[o.paymentMethod]}
                        <br />
                        {o.shippingLabel}
                      </Td>
                      <Td><Badge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Badge></Td>
                      <Td numeric className="font-bold">{formatARS(o.total)}</Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </>
        )}
      </Card>
    </>
  );
}
