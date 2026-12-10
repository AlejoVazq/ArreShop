import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Check, Circle, PackagePlus, ShoppingBag } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Badge, Card, CardHeader, EmptyState, LinkButton } from "@/components/ui";
import { SalesChart } from "@/components/admin/sales-chart";
import { CopyLink } from "@/components/admin/copy-link";
import { ORDER_STATUS } from "@/lib/order-status";
import { appUrl, formatDateTime } from "@/lib/utils";

export const metadata = { title: "Inicio" };

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ bienvenida?: string }> }) {
  const { store } = await requireStore();
  const sp = await searchParams;
  const today = startOfDay(new Date());
  const from30 = new Date(today.getTime() - 29 * 86400_000);
  const from60 = new Date(today.getTime() - 59 * 86400_000);

  const [orders60, toPrepare, awaitingPayment, recent, productCount, visits30, visitsPrev] = await Promise.all([
    db.order.findMany({
      where: { storeId: store.id, createdAt: { gte: from60 }, paymentStatus: "APPROVED", status: { not: "CANCELED" } },
      select: { total: true, createdAt: true },
    }),
    db.order.count({ where: { storeId: store.id, status: "PAID" } }),
    db.order.count({ where: { storeId: store.id, status: "PENDING" } }),
    db.order.findMany({ where: { storeId: store.id }, orderBy: { createdAt: "desc" }, take: 6 }),
    db.product.count({ where: { storeId: store.id } }),
    db.storeVisit.aggregate({ where: { storeId: store.id, day: { gte: from30 } }, _sum: { count: true } }),
    db.storeVisit.aggregate({ where: { storeId: store.id, day: { gte: from60, lt: from30 } }, _sum: { count: true } }),
  ]);

  const cur = orders60.filter((o) => o.createdAt >= from30);
  const prev = orders60.filter((o) => o.createdAt < from30);
  const sum = (a: { total: number }[]) => a.reduce((s, o) => s + o.total, 0);
  const sales = sum(cur), salesPrev = sum(prev);
  const avg = cur.length ? Math.round(sales / cur.length) : 0;
  const avgPrev = prev.length ? Math.round(salesPrev / prev.length) : 0;
  const visits = visits30._sum.count ?? 0, visitsP = visitsPrev._sum.count ?? 0;

  const byDay = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(from30.getTime() + i * 86400_000);
    const next = new Date(d.getTime() + 86400_000);
    const os = cur.filter((o) => o.createdAt >= d && o.createdAt < next);
    return {
      day: d.toISOString(),
      label: new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short" }).format(d),
      total: sum(os),
      orders: os.length,
    };
  });

  const checklist = [
    { done: productCount > 0, label: "Cargá tu primer producto", href: "/admin/productos/nuevo" },
    { done: !!store.logoUrl, label: "Subí el logo de tu local", href: "/admin/diseno" },
    { done: !!(store.transferAlias || store.transferCbu) || store.mpEnabled || store.cvuEnabled, label: "Configurá cómo te pagan", href: "/admin/pagos" },
    { done: !!store.pickupAddress || store.carrierEnabled, label: "Definí cómo entregás", href: "/admin/envios" },
    { done: !!store.whatsapp, label: "Agregá tu WhatsApp", href: "/admin/configuracion" },
  ];
  const pendingSteps = checklist.filter((c) => !c.done).length;
  const link = appUrl(`/${store.slug}`);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-semiwide text-[28px] font-extrabold leading-tight tracking-[-0.02em]">
            {sp.bienvenida ? "¡Tu tienda ya está online!" : `Hola, ${store.name}`}
          </h1>
          <p className="mt-1 text-[15px] text-muted">
            {sp.bienvenida ? "Compartí el link con tus clientes y empezá a vender." : "Esto es lo que pasó en los últimos 30 días."}
          </p>
        </div>
        <CopyLink url={link} />
      </header>

      {(toPrepare > 0 || awaitingPayment > 0) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {toPrepare > 0 && (
            <Link href="/admin/pedidos?estado=PAID" className="flex items-center gap-4 rounded-[14px] bg-ink px-5 py-4 text-white shadow-[var(--shadow-card)] transition-colors hover:bg-ink-dark">
              <ShoppingBag className="h-6 w-6 shrink-0" />
              <span className="flex-1">
                <span className="block text-[17px] font-bold">
                  {toPrepare} {toPrepare === 1 ? "pedido pagado" : "pedidos pagados"} para preparar
                </span>
                <span className="text-[14px] text-white/80">Armalos y avisale al cliente</span>
              </span>
              <ArrowUpRight className="h-5 w-5" />
            </Link>
          )}
          {awaitingPayment > 0 && (
            <Link href="/admin/pedidos?estado=PENDING" className="flex items-center gap-4 rounded-[14px] bg-white px-5 py-4 shadow-[var(--shadow-card)] transition-colors hover:bg-paper">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-warn-soft text-[13px] font-bold text-warn">{awaitingPayment}</span>
              <span className="flex-1">
                <span className="block text-[17px] font-bold">Esperando pago</span>
                <span className="text-[14px] text-muted">Revisá si te llegaron las transferencias</span>
              </span>
              <ArrowUpRight className="h-5 w-5 text-muted" />
            </Link>
          )}
        </div>
      )}

      <Card>
        <div className="grid grid-cols-2 divide-line border-b border-line md:grid-cols-4 md:divide-x [&>*]:px-5 [&>*]:py-4">
          <Stat label="Ventas" value={formatARS(sales)} cur={sales} prev={salesPrev} />
          <Stat label="Pedidos pagados" value={String(cur.length)} cur={cur.length} prev={prev.length} />
          <Stat label="Ticket promedio" value={formatARS(avg)} cur={avg} prev={avgPrev} />
          <Stat label="Visitas a la tienda" value={visits.toLocaleString("es-AR")} cur={visits} prev={visitsP} />
        </div>
        <div className="px-3 pb-3 pt-5 sm:px-5">
          <p className="mb-2 px-2 text-sm font-semibold text-muted">Ventas por día</p>
          <SalesChart data={byDay} />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card>
          <CardHeader title="Últimos pedidos" action={<Link href="/admin/pedidos" className="text-sm font-semibold text-ink hover:underline">Ver todos</Link>} />
          {recent.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" />}
              title="Todavía no hay pedidos"
              text="Cuando alguien compre en tu tienda lo vas a ver acá. Compartí tu link por WhatsApp e Instagram para empezar."
            />
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/pedidos/${o.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-paper">
                    <span className="tabular w-14 shrink-0 text-[14px] font-semibold text-muted">#{o.number}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{o.contactName}</span>
                      <span className="text-[13px] text-muted">{formatDateTime(o.createdAt)}</span>
                    </span>
                    <Badge tone={ORDER_STATUS[o.status].tone} className="hidden sm:inline-flex">{ORDER_STATUS[o.status].label}</Badge>
                    <span className="tabular w-24 text-right font-semibold">{formatARS(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader title="Puesta a punto" description={pendingSteps ? `Te faltan ${pendingSteps} de ${checklist.length} pasos` : "¡Completaste todo!"} />
          <ul className="px-2 py-2">
            {checklist.map((c) => (
              <li key={c.label}>
                <Link href={c.href} className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 hover:bg-paper">
                  {c.done ? (
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-ok text-white">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </span>
                  ) : (
                    <Circle className="h-5 w-5 text-line-strong" />
                  )}
                  <span className={c.done ? "text-muted line-through decoration-line-strong" : "font-medium"}>{c.label}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-line p-4">
            <LinkButton href="/admin/productos/nuevo" className="w-full" variant="secondary">
              <PackagePlus className="h-4 w-4" /> Agregar producto
            </LinkButton>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value, cur, prev }: { label: string; value: string; cur: number; prev: number }) {
  const diff = prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null;
  return (
    <div>
      <p className="text-[13px] font-semibold text-muted">{label}</p>
      <p className="tabular mt-1 text-[24px] font-extrabold tracking-[-0.02em]">{value}</p>
      <p className="mt-0.5 flex items-center gap-1 text-[12.5px] text-muted">
        {diff === null ? (
          "Sin datos del mes anterior"
        ) : (
          <>
            {diff >= 0 ? <ArrowUpRight className="h-3.5 w-3.5 text-ok" /> : <ArrowDownRight className="h-3.5 w-3.5 text-bad" />}
            <span className={diff >= 0 ? "font-semibold text-ok" : "font-semibold text-bad"}>{Math.abs(diff)}%</span> vs. 30 días anteriores
          </>
        )}
      </p>
    </div>
  );
}
