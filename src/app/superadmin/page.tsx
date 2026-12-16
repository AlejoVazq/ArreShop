import { ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Badge, Card, Input, PageHeader, Select } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { requireSuperadmin } from "@/lib/auth";
import { ResetLink } from "./reset-link";
import { changePlanAction, registerPaymentAction, toggleStoreAction } from "./actions";

const SUB = { TRIAL: { l: "Prueba", t: "kraft" }, ACTIVE: { l: "Al día", t: "ok" }, PAST_DUE: { l: "Vencido", t: "warn" }, CANCELED: { l: "Cancelado", t: "bad" } } as const;

export default async function SuperadminHome() {
  await requireSuperadmin();
  const [stores, plans, monthOrders] = await Promise.all([
    db.store.findMany({ include: { owner: true, subscription: { include: { plan: true } }, _count: { select: { products: true, orders: true } } }, orderBy: { createdAt: "desc" } }),
    db.plan.findMany({ orderBy: { sortOrder: "asc" } }),
    db.order.aggregate({ where: { createdAt: { gte: new Date(Date.now() - 30 * 86400_000) }, paymentStatus: "APPROVED" }, _sum: { total: true }, _count: true }),
  ]);
  const now = new Date();
  // Un abono vencido se marca al vuelo como vencido
  for (const s of stores) {
    const sub = s.subscription;
    if (sub?.status === "ACTIVE" && sub.currentPeriodEnd && sub.currentPeriodEnd < now) {
      await db.subscription.update({ where: { id: sub.id }, data: { status: "PAST_DUE" } });
      sub.status = "PAST_DUE";
    }
  }
  const paying = stores.filter((s) => s.subscription?.status === "ACTIVE");
  const mrr = paying.reduce((a, s) => a + (s.subscription?.plan.priceMonthly ?? 0), 0);

  return (
    <>
      <PageHeader title="Tiendas" description="Todas las tiendas de la plataforma y el estado de su abono." />
      <Card className="mb-6 grid grid-cols-2 divide-borde md:grid-cols-4 md:divide-x [&>div]:px-5 [&>div]:py-4">
        <div><p className="text-[13px] font-semibold text-texto-2">Tiendas</p><p className="tabular text-[24px] font-extrabold">{stores.length}</p></div>
        <div><p className="text-[13px] font-semibold text-texto-2">Pagando</p><p className="tabular text-[24px] font-extrabold">{paying.length}</p></div>
        <div><p className="text-[13px] font-semibold text-texto-2">Ingreso mensual (abonos)</p><p className="tabular text-[24px] font-extrabold">{formatARS(mrr)}</p></div>
        <div><p className="text-[13px] font-semibold text-texto-2">Vendido por las tiendas (30 d)</p><p className="tabular text-[24px] font-extrabold">{formatARS(monthOrders._sum.total ?? 0)}</p></div>
      </Card>
      <Card>
        <ul className="divide-y divide-borde">
          {stores.map((s) => {
            const sub = s.subscription;
            return (
              <li key={s.id} className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center">
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-bold">
                    {s.name}
                    {s.status === "SUSPENDED" ? <Badge tone="bad">Suspendida</Badge> : null}
                    {sub ? <Badge tone={SUB[sub.status].t}>{SUB[sub.status].l}</Badge> : null}
                    <a href={`/${s.slug}`} target="_blank" className="text-texto-2 hover:text-accion" aria-label="Abrir tienda"><ExternalLink className="h-4 w-4" /></a>
                  </p>
                  <p className="text-[13px] text-texto-2">
                    {s.owner.name} · {s.owner.email} · {s._count.products} productos · {s._count.orders} pedidos
                    {sub?.status === "TRIAL" && sub.trialEndsAt ? ` · prueba hasta ${formatDate(sub.trialEndsAt)}` : ""}
                    {sub?.currentPeriodEnd ? ` · pagado hasta ${formatDate(sub.currentPeriodEnd)}` : ""}
                  </p>
                </div>
                <form action={changePlanAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={s.id} />
                  <Select name="planId" defaultValue={sub?.planId} className="h-9 w-36 text-[14px]" aria-label="Plan">
                    {plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </Select>
                  <button className="h-9 rounded-lg bg-fondo px-3 text-[13px] font-semibold hover:bg-borde">Cambiar</button>
                </form>
                <form action={registerPaymentAction} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={s.id} />
                  <Input name="months" defaultValue="1" inputMode="numeric" className="h-9 w-14 text-center" aria-label="Meses" />
                  <span className="text-[13px] text-texto-2">mes/es</span>
                  <button className="h-9 rounded-lg bg-accion px-3 text-[13px] font-semibold text-white hover:bg-accion-fuerte">Registrar pago</button>
                </form>
                <ResetLink storeId={s.id} />
                <form action={toggleStoreAction}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="h-9 rounded-lg px-3 text-[13px] font-semibold text-texto-2 hover:bg-fondo hover:text-texto">{s.status === "ACTIVE" ? "Suspender" : "Reactivar"}</button>
                </form>
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
