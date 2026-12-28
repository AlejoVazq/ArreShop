import Link from "next/link";
import { Check, Plus, ShoppingBag } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { ART_TZ, salesWindows } from "@/lib/domain/dates";
import { Badge, Card, CardHeader, EmptyState, LinkButton } from "@/components/ui";
import { SalesChart } from "@/components/admin/sales-chart";
import { Persiana } from "@/components/admin/persiana";
import { CopyLink } from "@/components/admin/copy-link";
import { ORDER_STATUS } from "@/lib/order-status";
import { appUrl, cn, formatDateTime } from "@/lib/utils";
import { dismissOnboardingAction } from "./settings-actions";

export const metadata = { title: "Inicio" };

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ bienvenida?: string }> }) {
  const { store } = await requireStore();
  const sp = await searchParams;
  const now = new Date();
  const { today, from30, monthStart, prevMonthStart, prevMonthSameDay } = salesWindows(now);
  const since = prevMonthStart < from30 ? prevMonthStart : from30;

  const [paid, toPrepare, next, awaitingPayment, recent, productCount, visits30, withdrawals] = await Promise.all([
    db.order.findMany({
      where: { storeId: store.id, createdAt: { gte: since }, paymentStatus: "APPROVED", status: { not: "CANCELED" } },
      select: { total: true, createdAt: true },
    }),
    db.order.count({ where: { storeId: store.id, status: "PAID" } }),
    db.order.findFirst({ where: { storeId: store.id, status: "PAID" }, orderBy: { createdAt: "asc" }, select: { id: true, contactName: true } }),
    db.order.count({ where: { storeId: store.id, status: "PENDING" } }),
    db.order.findMany({ where: { storeId: store.id }, orderBy: { createdAt: "desc" }, take: 6, include: { items: { select: { imageUrl: true, quantity: true } } } }),
    db.product.count({ where: { storeId: store.id } }),
    db.storeVisit.aggregate({ where: { storeId: store.id, day: { gte: from30 } }, _sum: { count: true } }),
    db.withdrawal.count({ where: { storeId: store.id, resolvedAt: null } }),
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
    return { day: d.toISOString(), label: new Intl.DateTimeFormat("es-AR", { day: "numeric", month: "short", timeZone: ART_TZ }).format(d), total: sum(os), orders: os.length };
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
  const monthName = new Intl.DateTimeFormat("es-AR", { month: "long", timeZone: ART_TZ }).format(today);
  const monthSales = sum(monthOrders), prevSales = sum(prevMonthOrders);
  const monthDiff = prevSales > 0 ? Math.round(((monthSales - prevSales) / prevSales) * 100) : null;

  const salesDays = byDay.filter((d) => d.total > 0).length;
  const headline = sp.bienvenida
    ? "Tu tienda está abierta"
    : toPrepare > 0
      ? `Hay ${toPrepare} ${toPrepare === 1 ? "pedido" : "pedidos"} para preparar`
      : awaitingPayment > 0
        ? `${awaitingPayment} ${awaitingPayment === 1 ? "pedido espera" : "pedidos esperan"} el pago`
        : "Estás al día";
  const action = toPrepare > 0 && next
    ? { href: `/admin/pedidos/${next.id}`, label: `Empezar por el de ${next.contactName.trim().split(/\s+/)[0]}` }
    : awaitingPayment > 0
      ? { href: "/admin/pedidos?estado=PENDING", label: "Ver si ya pagaron" }
      : { href: "/admin/productos/nuevo", label: "Agregar un producto" };

  return (
    <div className="flex flex-col gap-6">
      {/* Qué hacer ahora, con el color de la tienda */}
      <section className="relative overflow-hidden -mx-4 -mt-6 bg-[var(--brand)] px-4 pb-7 pt-8 text-[var(--brand-contrast)] sm:-mx-8 sm:-mt-8 sm:px-8 lg:mx-0 lg:mt-0 lg:rounded-[14px] lg:px-9 lg:py-9">
        {sp.bienvenida ? <Persiana /> : null}
        <h1 className="max-w-[16ch] font-display text-[42px] leading-[0.98] sm:text-[56px]">{headline}</h1>
        {sp.bienvenida ? (
          <div className="mt-4">
            <p className="max-w-[46ch] text-[18px] leading-relaxed">Este es el enlace de {store.name}. Pasalo por WhatsApp o ponelo en tu Instagram.</p>
            <div className="mt-4 text-texto"><CopyLink url={link} /></div>
          </div>
        ) : null}
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link href={action.href} className="inline-flex min-h-13 max-w-full items-center justify-center rounded-[10px] bg-[var(--brand-contrast)] px-6 py-3 text-center text-[17px] font-bold text-[var(--brand)] transition-transform active:scale-[0.97] max-sm:w-full">
            {action.label}
          </Link>
          {toPrepare > 0 && awaitingPayment > 0 ? (
            <Link href="/admin/pedidos?estado=PENDING" className="flex min-h-11 items-center text-[16px] font-semibold underline underline-offset-4">
              {awaitingPayment} {awaitingPayment === 1 ? "espera" : "esperan"} el pago
            </Link>
          ) : null}
        </div>
      </section>

      {withdrawals > 0 ? (
        <Link href="/admin/arrepentimientos" className="flex min-h-14 items-center justify-between gap-4 rounded-[14px] bg-warn-soft px-5 py-3 text-[16px] font-semibold text-warn">
          {withdrawals === 1 ? "Un cliente quiere devolver una compra" : `${withdrawals} clientes quieren devolver una compra`}
          <span className="shrink-0 underline underline-offset-4">Ver</span>
        </Link>
      ) : null}

      <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-[auto_auto_1fr] sm:gap-x-14">
        <Stat label="Vendiste hoy" value={formatARS(sum(todayOrders))} note={`${todayOrders.length} ${todayOrders.length === 1 ? "pedido" : "pedidos"}`} />
        <Stat
          label={`En ${monthName}`}
          value={formatARS(monthSales)}
          note={monthDiff === null ? `${monthOrders.length} ${monthOrders.length === 1 ? "pedido" : "pedidos"}` : `${Math.abs(monthDiff)}% ${monthDiff >= 0 ? "más" : "menos"} que el mes pasado a esta altura`}
          tone={monthDiff === null ? undefined : monthDiff >= 0 ? "ok" : "bad"}
        />
        <Stat label="Visitas" value={visits.toLocaleString("es-AR")} note="en los últimos 30 días" />
      </dl>

      <div className={cn("grid grid-cols-[minmax(0,1fr)] items-start gap-6", showChecklist && "lg:grid-cols-[minmax(0,1fr)_340px]")}>
        <Card>
          <CardHeader title="Últimos pedidos" action={<Link href="/admin/pedidos" className="text-[15px] font-semibold underline underline-offset-4">Ver todos</Link>} />
          {recent.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-8 w-8" strokeWidth={1.6} />}
              title="Todavía no hay pedidos"
              text="Cuando alguien compre en tu tienda lo vas a ver acá. Compartí tu link por WhatsApp e Instagram para empezar."
            />
          ) : (
            <ul className="divide-y divide-borde">
              {recent.map((o) => {
                const photo = o.items.find((i) => i.imageUrl)?.imageUrl;
                const units = o.items.reduce((n, i) => n + i.quantity, 0);
                return (
                  <li key={o.id}>
                    <Link href={`/admin/pedidos/${o.id}`} className="flex items-center gap-3.5 px-4 py-3 hover:bg-fondo sm:px-5">
                      {photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={photo} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-lg bg-fondo object-cover" />
                      ) : (
                        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-fondo text-texto-2" aria-hidden><ShoppingBag className="h-5 w-5" strokeWidth={1.6} /></span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[16px] font-bold">{o.contactName}</span>
                        <span className="block truncate text-[14px] text-texto-2">{units} {units === 1 ? "producto" : "productos"} · {formatDateTime(o.createdAt)}</span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="tabular block text-[16px] font-bold">{formatARS(o.total)}</span>
                        <Badge tone={ORDER_STATUS[o.status].tone} className="mt-1">{SHORT_STATUS[o.status]}</Badge>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        {showChecklist ? (
          <Card>
            <CardHeader title="Puesta en marcha" description={`${doneSteps} de ${checklist.length} pasos listos`} />
            <div className="px-5 pt-3" aria-hidden>
              <div className="flex gap-1">
                {checklist.map((c) => <span key={c.label} className={cn("h-1.5 flex-1", c.done ? "bg-accion" : "bg-relleno")} />)}
              </div>
            </div>
            <ul className="px-2 py-2">
              {checklist.map((c) => (
                <li key={c.label}>
                  <Link href={c.href} className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 hover:bg-fondo">
                    {c.done ? (
                      <span className="grid h-5 w-5 place-items-center rounded-md bg-accion text-white"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>
                    ) : (
                      <span className="h-5 w-5 rounded-md border-[1.5px] border-borde-fuerte" />
                    )}
                    <span className={c.done ? "text-texto-2 line-through decoration-borde-fuerte" : "font-medium"}>{c.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <form action={dismissOnboardingAction} className="border-t border-borde px-5 py-3">
              <button className="h-10 text-[14px] font-semibold text-texto-2 underline-offset-4 hover:text-texto hover:underline">
                {doneSteps === checklist.length ? "Listo, ocultar esta lista" : "Ocultar esta lista"}
              </button>
            </form>
          </Card>
        ) : null}
      </div>

      {/* Con uno o dos días de ventas el gráfico no compara nada */}
      {salesDays >= 3 ? (
        <Card>
          <CardHeader title="Ventas por día" description={<><span className="sm:hidden">Últimas 2 semanas</span><span className="max-sm:hidden">Últimos 30 días</span></>} />
          <div className="px-3 pb-4 pt-5 sm:hidden"><SalesChart data={byDay.slice(-14)} width={340} /></div>
          <div className="px-5 pb-4 pt-5 max-sm:hidden"><SalesChart data={byDay} /></div>
          <p className="border-t border-borde px-5 py-3.5"><Link href="/admin/reportes" className="font-semibold underline underline-offset-4">Ver reportes</Link></p>
        </Card>
      ) : null}

      <section className="flex flex-wrap items-center justify-between gap-4" aria-label="Compartir tu tienda">
        <CopyLink url={link} />
        <LinkButton href="/admin/productos/nuevo" variant="secondary"><Plus className="h-4 w-4" /> Agregar producto</LinkButton>
      </section>
    </div>
  );
}

const SHORT_STATUS: Record<string, string> = { PENDING: "Sin pagar", PAID: "Preparar", PACKED: "Listo", SHIPPED: "En camino", DELIVERED: "Entregado", CANCELED: "Cancelado" };

function Stat({ label, value, note, tone }: { label: string; value: string; note: string; tone?: "ok" | "bad" }) {
  return (
    <div className="min-w-0">
      <dt className="text-[15px] text-texto-2">{label}</dt>
      <dd className="tabular font-display text-[28px] leading-tight sm:text-[36px]">{value}</dd>
      <dd className={cn("text-[14px]", tone === "ok" ? "font-semibold text-ok" : tone === "bad" ? "font-semibold text-bad" : "text-texto-2")}>{note}</dd>
    </div>
  );
}
