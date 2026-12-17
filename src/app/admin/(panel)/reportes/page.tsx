import Link from "next/link";
import { Download } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardHeader, EmptyState, LinkButton, PageHeader, buttonClass } from "@/components/ui";
import { SalesChart } from "@/components/admin/sales-chart";
import { CHANNEL } from "@/lib/domain/channels";
import { ART_TZ } from "@/lib/domain/dates";
import { formatARS } from "@/lib/domain/money";
import { PERIODS, asPeriod, buildReport, periodRange } from "@/lib/domain/report";
import { PAYMENT_METHOD } from "@/lib/order-status";
import { cn } from "@/lib/utils";

export const metadata = { title: "Reportes" };

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  const { store } = await requireStore();
  const days = asPeriod((await searchParams).dias);
  const { from, prevFrom } = periodRange(days, new Date());
  const [orders, visits, online] = await Promise.all([
    db.order.findMany({
      where: { storeId: store.id, createdAt: { gte: prevFrom }, paymentStatus: "APPROVED", status: { not: "CANCELED" } },
      select: { total: true, createdAt: true, channel: true, paymentMethod: true, items: { select: { productId: true, name: true, quantity: true, unitPrice: true } } },
    }),
    db.storeVisit.aggregate({ where: { storeId: store.id, day: { gte: from } }, _sum: { count: true } }),
    db.order.count({ where: { storeId: store.id, createdAt: { gte: from }, channel: "ONLINE", status: { not: "CANCELED" } } }),
  ]);
  const r = buildReport(orders, from);
  const seen = visits._sum.count ?? 0;
  const fmt = new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: ART_TZ });
  const byDay = Array.from({ length: days }, (_, i) => {
    const a = new Date(from.getTime() + i * 86400_000), b = new Date(a.getTime() + 86400_000);
    const os = orders.filter((o) => o.createdAt >= a && o.createdAt < b);
    return { day: a.toISOString(), label: fmt.format(a), total: os.reduce((s, o) => s + o.total, 0), orders: os.length };
  });

  return (
    <>
      <PageHeader title="Reportes" description="Cuánto vendiste, qué se vende más y por dónde. Cuenta las ventas ya cobradas." actions={<a href={`/admin/exportar/ventas?dias=${days}`} download className={buttonClass("secondary")}><Download className="h-4 w-4" /> Bajar ventas a Excel</a>} />
      <nav aria-label="Período" className="mb-5 flex gap-2">
        {PERIODS.map((p) => (
          <Link key={p} href={`/admin/reportes?dias=${p}`} aria-current={p === days ? "page" : undefined} className={cn("flex h-11 items-center rounded-[var(--radius-control)] px-4 text-[15px] font-semibold transition-colors", p === days ? "bg-accion text-white" : "bg-relleno hover:bg-borde")}>{p} días</Link>
        ))}
      </nav>

      <div className="flex flex-col gap-6">
        <Card>
          <div className="grid gap-x-10 gap-y-5 p-5 sm:grid-cols-[auto_1fr] sm:items-end">
            <div>
              <p className="text-[15px] text-texto-2">Vendiste</p>
              <p className="tabular font-display text-[44px] leading-none">{formatARS(r.total)}</p>
              <p className="mt-2 text-[15px] text-texto-2">
                {r.change === null ? "No hay ventas en los días anteriores para comparar" : r.change === 0 ? `Igual que en los ${days} días anteriores` : r.change > 300 ? <><b className="text-ok">{Math.round(r.change / 100) + 1} veces</b> lo de los {days} días anteriores</> : <><b className={r.change > 0 ? "text-ok" : "text-bad"}>{Math.abs(r.change)} % {r.change > 0 ? "más" : "menos"}</b> que en los {days} días anteriores</>}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:justify-self-end">
              <Figure label="Ventas" value={String(r.orders)} />
              <Figure label="Promedio por venta" value={formatARS(Math.round(r.average / 100) * 100)} />
              <Figure label="Visitas a tu portada" value={seen.toLocaleString("es-AR")} />
              <Figure label="Pedidos online cada 100 visitas" value={seen ? ((online / seen) * 100).toLocaleString("es-AR", { maximumFractionDigits: 1 }) : "Sin datos"} />
            </dl>
          </div>
        </Card>

        {r.orders ? (
          <>
            <Card>
              <CardHeader title="Ventas por día" />
              <div className="px-3 pb-4 pt-5 sm:hidden"><SalesChart data={byDay} width={340} /></div>
              <div className="px-5 pb-4 pt-5 max-sm:hidden"><SalesChart data={byDay} /></div>
            </Card>
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
              <Card>
                <CardHeader title="Lo que más se vende" />
                <ol className="divide-y divide-borde">
                  {r.products.map((p, i) => (
                    <li key={i} className="flex items-baseline justify-between gap-4 px-5 py-3">
                      <span className="min-w-0"><span className="block truncate font-semibold">{p.name}</span><span className="tabular text-[14px] text-texto-2">{p.qty} {p.qty === 1 ? "unidad" : "unidades"}</span></span>
                      <span className="tabular shrink-0 font-semibold">{formatARS(p.total)}</span>
                    </li>
                  ))}
                </ol>
              </Card>
              <div className="flex flex-col gap-6">
                <Split title="Por dónde vendés" total={r.total} rows={r.channels.map((c) => ({ ...c, label: CHANNEL[c.key] ?? c.key }))} />
                <Split title="Cómo te pagan" total={r.total} rows={r.payments.map((c) => ({ ...c, label: PAYMENT_METHOD[c.key as keyof typeof PAYMENT_METHOD] ?? c.key }))} />
              </div>
            </div>
          </>
        ) : (
          <EmptyState title={`Sin ventas cobradas en ${days} días`} text="Cuando entre la primera la vas a ver acá. Las del local también cuentan, si las cargás." action={<LinkButton href="/admin/vender">Cargar una venta</LinkButton>} />
        )}
      </div>
    </>
  );
}

function Figure({ label, value }: { label: string; value: string }) {
  return <div><dt className="text-[14px] text-texto-2">{label}</dt><dd className="tabular mt-0.5 text-[22px] font-bold">{value}</dd></div>;
}

function Split({ title, total, rows }: { title: string; total: number; rows: { key: string; label: string; total: number; orders: number }[] }) {
  return (
    <Card>
      <CardHeader title={title} />
      <ul className="flex flex-col gap-4 p-5">
        {rows.map((r) => {
          const pct = total ? Math.round((r.total / total) * 100) : 0;
          return (
            <li key={r.key}>
              <p className="flex justify-between gap-4"><span className="font-semibold">{r.label}</span><span className="tabular">{formatARS(r.total)}</span></p>
              <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-relleno" aria-hidden><span className="block h-full rounded-full bg-accion" style={{ width: `${Math.max(2, pct)}%` }} /></span>
              <p className="tabular mt-1 text-[14px] text-texto-2">{pct} % · {r.orders} {r.orders === 1 ? "venta" : "ventas"}</p>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
