import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import type { OrderStatus } from "@prisma/client";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Badge, Card, EmptyState, Input, PageHeader } from "@/components/ui";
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
      <div className="-mx-4 mb-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex w-max gap-1 rounded-[12px] bg-white p-1 shadow-[var(--shadow-card)]">
          {TABS.map((t) => {
            const n = countOf(t.statuses);
            return (
              <Link
                key={t.key}
                href={t.key ? `/admin/pedidos?estado=${t.key}` : "/admin/pedidos"}
                className={cn("flex items-center gap-2 rounded-[9px] px-3.5 py-2 text-[14px] font-semibold transition-colors", tab.key === t.key ? "bg-ink text-white" : "text-muted hover:bg-paper-2 hover:text-char")}
              >
                {t.label}
                <span className={cn("tabular rounded-full px-1.5 text-[12px]", tab.key === t.key ? "bg-white/20" : "bg-paper-2")}>{n}</span>
              </Link>
            );
          })}
        </div>
      </div>
      <Card>
        <form className="border-b border-line p-3">
          {tab.key ? <input type="hidden" name="estado" value={tab.key} /> : null}
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input name="q" defaultValue={q} placeholder="Buscar por número, nombre o email" className="pl-9" />
          </div>
        </form>
        {orders.length === 0 ? (
          <EmptyState icon={<ShoppingBag className="h-6 w-6" />} title="No hay pedidos acá" text={q ? "Probá con otra búsqueda." : "Cuando entre un pedido con este estado lo vas a ver en esta lista."} />
        ) : (
          <ul className="divide-y divide-line">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/pedidos/${o.id}`} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-3.5 hover:bg-paper sm:grid-cols-[64px_1fr_180px_170px_110px]">
                  <span className="tabular text-[14px] font-bold text-muted">#{o.number}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{o.contactName}</span>
                    <span className="block truncate text-[13px] text-muted">
                      {formatDateTime(o.createdAt)} · {o._count.items} {o._count.items === 1 ? "producto" : "productos"}
                    </span>
                  </span>
                  <span className="hidden text-[13.5px] text-muted sm:block">
                    {PAYMENT_METHOD[o.paymentMethod]}
                    <br />
                    {o.shippingLabel}
                  </span>
                  <span className="col-start-2 row-start-2 sm:col-auto sm:row-auto">
                    <Badge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Badge>
                  </span>
                  <span className="tabular row-span-2 text-right font-bold sm:row-span-1">{formatARS(o.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
