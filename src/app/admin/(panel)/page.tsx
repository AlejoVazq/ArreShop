import Link from "next/link";
import { ArrowRight, Check, PackagePlus, Palette, ShoppingBag, TicketPercent, Wallet } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Badge, Card, CardHeader, EmptyState } from "@/components/ui";
import { SalesChart } from "@/components/admin/sales-chart";
import { CopyLink } from "@/components/admin/copy-link";
import { ORDER_STATUS } from "@/lib/order-status";
import { appUrl, cn, formatDateTime } from "@/lib/utils";
import { dismissOnboardingAction } from "./settings-actions";

export const metadata = { title: "Inicio" };

function startOfDay(d: Date) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ bienvenida?: string }> }) {
  const { store } = await requireStore();
  const sp = await searchParams;
  const now = new Date();
  const today = startOfDay(now);
  const from30 = new Date(today.getTime() - 29 * 86400_000);
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const prevMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  // Mismo tramo del mes anterior (del 1 al día de hoy), para comparar parejo.
  const prevMonthSameDay = new Date(prevMonthStart.getFullYear(), prevMonthStart.getMonth(), Math.min(today.getDate(), new Date(today.getFullYear(), today.getMonth(), 0).getDate()) + 1);
  const since = prevMonthStart < from30 ? prevMonthStart : from30;

  const [paid, toPrepare, awaitingPayment, recent, productCount, visits30] = await Promise.all([
    db.order.findMany({
      where: { storeId: store.id, createdAt: { gte: since }, paymentStatus: "APPROVED", status: { not: "CANCELED" } },
      select: { total: true, createdAt: true },
    }),
    db.order.count({ where: { storeId: store.id, status: "PAID" } }),
    db.order.count({ where: { storeId: store.id, status: "PENDING" } }),
    db.order.findMany({ where: { storeId: store.id }, orderBy: { createdAt: "desc" }, take: 6 }),
    db.product.count({ where: { storeId: store.id } }),
    db.storeVisit.aggregate({ where: { storeId: store.id, day: { gte: from30 } }, _sum: { count: true } }),
  ]);

  const sum = (a: { total: number }[]) => a.reduce((s, o) => s + o.total, 0);
  const inRange = (a: Date, b?: Date) => paid.filter((o) => o.createdAt >= a && (!b || o.createdAt < b));
  const todayOrders = inRange(today);
  const monthOrders = inRange(monthStart);
  const prevMonthOrders = inRange(prevMonthStart, prevMonthSameDay);
  const last30 = inRange(from30);
  const visits = visits30._sum.count ?? 0;

  const byDay = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(from30.getTime() + i * 86400_000);
    const next = new Date(d.getTime() + 86400_000);
    const os = last30.filter((o) => o.createdAt >= d && o.createdAt < next);
    return { day: d.toISOString(), label: new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short" }).format(d), total: sum(os), orders: os.length };
  });

  const checklist = [
    { done: productCount > 0, label: "Cargá tu primer producto", href: "/admin/productos/nuevo" },
    { done: !!store.logoUrl, label: "Subí el logo de tu local", href: "/admin/diseno" },
    { done: !!(store.transferAlias || store.transferCbu) || store.mpEnabled || store.cvuEnabled, label: "Configurá cómo te pagan", href: "/admin/pagos" },
    { done: !!store.pickupAddress || store.carrierEnabled, label: "Definí cómo entregás", href: "/admin/envios" },
    { done: !!store.whatsapp, label: "Agregá tu WhatsApp", href: "/admin/configuracion" },
  ];
  const doneSteps = checklist.filter((c) => c.done).length;
  const showChecklist = !store.onboardingDone;
  const link = appUrl(`/${store.slug}`);
  const monthName = new Intl.DateTimeFormat("es-AR", { month: "long" }).format(today);
  const monthSales = sum(monthOrders), prevSales = sum(prevMonthOrders);
  const monthDiff = prevSales > 0 ? Math.round(((monthSales - prevSales) / prevSales) * 100) : null;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-[28px] leading-tight sm:text-[32px]">{sp.bienvenida ? "¡Tu tienda ya está online!" : store.name}</h1>
          <p className="mt-1 text-[15px] text-tinta-2">
            {sp.bienvenida ? "Compartí el link con tus clientes y empezá a vender." : `Hoy, ${new Intl.DateTimeFormat("es-AR", { weekday: "long", day: "numeric", month: "long" }).format(now)}`}
          </p>
        </div>
        <CopyLink url={link} />
      </header>

      {/* Qué hacer ahora */}
      <section aria-label="Qué hacer ahora" className="grid gap-3 sm:grid-cols-2">
        <Link
          href="/admin/pedidos?estado=PAID"
          className={cn(
            "flex items-center gap-4 rounded-[6px] border px-5 py-4 transition-colors",
            toPrepare > 0 ? "border-verde bg-verde text-white hover:bg-verde-osc" : "border-filete bg-papel hover:border-tinta",
          )}
        >
          <span className="tabular font-display text-[34px] leading-none">{toPrepare}</span>
          <span className="flex-1">
            <span className="block text-[16px] font-bold">{toPrepare === 1 ? "Pedido para preparar" : "Pedidos para preparar"}</span>
            <span className={cn("text-[14px]", toPrepare > 0 ? "text-white/85" : "text-tinta-2")}>{toPrepare > 0 ? "Ya están pagados: armalos y avisale al cliente" : "Nada pendiente por ahora"}</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0" />
        </Link>
        <Link href="/admin/pedidos?estado=PENDING" className="flex items-center gap-4 rounded-[6px] border border-filete bg-papel px-5 py-4 transition-colors hover:border-tinta">
          <span className={cn("tabular font-display text-[34px] leading-none", awaitingPayment > 0 ? "text-warn" : "text-tinta-2")}>{awaitingPayment}</span>
          <span className="flex-1">
            <span className="block text-[16px] font-bold">Esperando pago</span>
            <span className="text-[14px] text-tinta-2">{awaitingPayment > 0 ? "Revisá si te llegaron las transferencias" : "No hay pagos pendientes"}</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-tinta-2" />
        </Link>
      </section>

      <Card>
        <dl className="grid grid-cols-2 border-b border-filete md:grid-cols-4 [&>div]:px-5 [&>div]:py-4">
          <Stat label="Vendido hoy" value={formatARS(sum(todayOrders))} note={`${todayOrders.length} ${todayOrders.length === 1 ? "pedido" : "pedidos"}`} />
          <Stat
            label={`Vendido en ${monthName}`}
            value={formatARS(monthSales)}
            note={monthDiff === null ? "Sin ventas el mes pasado" : `${monthDiff >= 0 ? "+" : "−"}${Math.abs(monthDiff)}% vs. mismo tramo del mes pasado`}
            tone={monthDiff === null ? undefined : monthDiff >= 0 ? "ok" : "bad"}
            className="border-l border-filete"
          />
          <Stat label="Pedidos pagados" value={String(last30.length)} note="Últimos 30 días" className="border-t border-filete md:border-l md:border-t-0" />
          <Stat label="Visitas a la tienda" value={visits.toLocaleString("es-AR")} note="Últimos 30 días" className="border-l border-t border-filete md:border-t-0" />
        </dl>
        <div className="px-3 pb-3 pt-5 sm:px-5">
          <p className="font-rotulo mb-2 px-2 text-[12px] text-tinta-2">Ventas por día · últimos 30 días</p>
          <SalesChart data={byDay} />
        </div>
      </Card>

      <div className={cn("grid gap-6", showChecklist && "lg:grid-cols-[1fr_340px]")}>
        <Card>
          <CardHeader title="Últimos pedidos" action={<Link href="/admin/pedidos" className="text-[14px] font-semibold text-calle hover:underline">Ver todos</Link>} />
          {recent.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-6 w-6" />}
              title="Todavía no hay pedidos"
              text="Cuando alguien compre en tu tienda lo vas a ver acá. Compartí tu link por WhatsApp e Instagram para empezar."
            />
          ) : (
            <ul className="divide-y divide-filete">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/pedidos/${o.id}`} className="flex min-h-14 items-center gap-3 px-5 py-3 hover:bg-papel-2">
                    <span className="tabular w-14 shrink-0 text-[14px] font-semibold text-tinta-2">#{o.number}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{o.contactName}</span>
                      <span className="text-[13px] text-tinta-2">{formatDateTime(o.createdAt)}</span>
                    </span>
                    <Badge tone={ORDER_STATUS[o.status].tone} className="hidden sm:inline-flex">{ORDER_STATUS[o.status].label}</Badge>
                    <span className="tabular w-24 text-right font-semibold">{formatARS(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {showChecklist ? (
          <Card>
            <CardHeader title="Puesta en marcha" description={`${doneSteps} de ${checklist.length} pasos listos`} />
            <div className="px-5 pt-3" aria-hidden>
              <div className="flex gap-1">
                {checklist.map((c) => <span key={c.label} className={cn("h-1.5 flex-1", c.done ? "bg-verde" : "bg-manzana")} />)}
              </div>
            </div>
            <ul className="px-2 py-2">
              {checklist.map((c) => (
                <li key={c.label}>
                  <Link href={c.href} className="flex min-h-11 items-center gap-3 rounded-[4px] px-3 py-2 hover:bg-papel-2">
                    {c.done ? (
                      <span className="grid h-5 w-5 place-items-center rounded-[3px] bg-verde text-white"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>
                    ) : (
                      <span className="h-5 w-5 rounded-[3px] border-[1.5px] border-filete-fuerte" />
                    )}
                    <span className={c.done ? "text-tinta-2 line-through decoration-filete-fuerte" : "font-medium"}>{c.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <form action={dismissOnboardingAction} className="border-t border-filete px-5 py-3">
              <button className="h-10 text-[14px] font-semibold text-tinta-2 underline-offset-4 hover:text-tinta hover:underline">
                {doneSteps === checklist.length ? "Listo, ocultar esta lista" : "Ocultar esta lista"}
              </button>
            </form>
          </Card>
        ) : null}
      </div>

      <section aria-label="Accesos rápidos" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Quick href="/admin/productos/nuevo" icon={PackagePlus} label="Agregar producto" />
        <Quick href="/admin/cupones" icon={TicketPercent} label="Crear cupón" />
        <Quick href="/admin/diseno" icon={Palette} label="Cambiar diseño" />
        <Quick href="/admin/pagos" icon={Wallet} label="Medios de pago" />
      </section>
    </div>
  );
}

function Stat({ label, value, note, tone, className }: { label: string; value: string; note: string; tone?: "ok" | "bad"; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-[13px] font-semibold text-tinta-2 first-letter:uppercase">{label}</dt>
      <dd className="tabular mt-1 font-display text-[24px] leading-tight">{value}</dd>
      <dd className={cn("mt-0.5 text-[12.5px]", tone === "ok" ? "font-semibold text-ok" : tone === "bad" ? "font-semibold text-bad" : "text-tinta-2")}>{note}</dd>
    </div>
  );
}

function Quick({ href, icon: Icon, label }: { href: string; icon: typeof PackagePlus; label: string }) {
  return (
    <Link href={href} className="flex min-h-14 items-center gap-3 rounded-[6px] border border-filete bg-papel px-4 py-3 text-[14.5px] font-semibold transition-colors hover:border-tinta">
      <Icon className="h-5 w-5 shrink-0 text-verde" strokeWidth={1.9} />
      {label}
    </Link>
  );
}
