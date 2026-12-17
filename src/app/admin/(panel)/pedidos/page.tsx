import Link from "next/link";
import { Plus, Search, ShoppingBag } from "lucide-react";
import type { OrderStatus } from "@prisma/client";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, EmptyState, Input, LinkButton, PageHeader } from "@/components/ui";
import { OrderRow } from "@/components/admin/order-row";
import { cn } from "@/lib/utils";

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
      include: { items: { select: { id: true, name: true, variantTitle: true, imageUrl: true, quantity: true } } },
      // Lo que hay que preparar o cobrar: primero lo que espera hace más.
      orderBy: { createdAt: tab.statuses && tab.key !== "DONE" ? "asc" : "desc" },
      take: 200,
    }),
    db.order.groupBy({ by: ["status"], where: { storeId: store.id }, _count: true }),
  ]);
  const countOf = (s?: OrderStatus[]) => (s ? counts.filter((c) => s.includes(c.status)).reduce((a, c) => a + c._count, 0) : counts.reduce((a, c) => a + c._count, 0));

  return (
    <>
      <PageHeader title="Pedidos" description="Cuando confirmás un pago o cambiás el estado, le avisamos al cliente por email." actions={<LinkButton href="/admin/vender"><Plus className="h-4 w-4" /> Cargar una venta</LinkButton>} />
      <div className="sin-barra -mx-4 mb-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex w-max border-b border-borde">
          {TABS.map((t) => {
            const n = countOf(t.statuses);
            return (
              <Link
                key={t.key}
                href={t.key ? `/admin/pedidos?estado=${t.key}` : "/admin/pedidos"}
                aria-current={tab.key === t.key ? "page" : undefined}
                className={cn("relative flex h-11 items-center gap-2 px-3.5 text-[14px] font-semibold transition-colors", tab.key === t.key ? "text-texto after:absolute after:inset-x-2 after:-bottom-px after:h-[3px] after:bg-accion" : "text-texto-2 hover:text-texto")}
              >
                {t.label}
                <span className={cn("tabular rounded-md px-1.5 text-[12px]", tab.key === t.key ? "bg-accion text-white" : "bg-relleno/70")}>{n}</span>
              </Link>
            );
          })}
        </div>
      </div>
      <Card>
        <form className="border-b border-borde p-3">
          {tab.key ? <input type="hidden" name="estado" value={tab.key} /> : null}
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-2" />
            <Input name="q" defaultValue={q} placeholder="Buscar por número, nombre o email" className="pl-9" />
          </div>
        </form>
        {orders.length === 0 ? (
          <EmptyState icon={<ShoppingBag className="h-6 w-6" />} title="No hay pedidos acá" text={q ? "Probá con otra búsqueda." : "Cuando entre un pedido con este estado lo vas a ver en esta lista."} />
        ) : (
          <ul className="divide-y divide-borde">{orders.map((o) => <OrderRow key={o.id} o={o} />)}</ul>
        )}
      </Card>
    </>
  );
}
