import { Check, MessageCircle } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Badge, Card, PageHeader, buttonClass } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import { cn, formatDate, waLink } from "@/lib/utils";

export const metadata = { title: "Mi plan" };

const SUB_STATUS = { TRIAL: { l: "Prueba gratis", t: "kraft" }, ACTIVE: { l: "Al día", t: "ok" }, PAST_DUE: { l: "Vencido", t: "warn" }, CANCELED: { l: "Cancelado", t: "bad" } } as const;

export default async function PlanPage() {
  const { store } = await requireStore();
  const plans = await db.plan.findMany({ orderBy: { sortOrder: "asc" } });
  const sub = store.subscription;
  const payments = sub ? await db.subscriptionPayment.findMany({ where: { subscriptionId: sub.id }, orderBy: { paidAt: "desc" }, take: 12 }) : [];
  const contact = (plan: string) => waLink(BRAND.supportWhatsapp, `Hola! Quiero el plan ${plan} para mi tienda ${store.name} (${store.slug}).`);
  return (
    <>
      <PageHeader title="Mi plan" description="Pagás un abono fijo por mes. Nunca cobramos comisión por tus ventas." />
      {sub ? (
        <Card className="mb-6 flex flex-wrap items-center gap-4 p-5">
          <div className="flex-1">
            <p className="text-sm font-semibold text-tinta-2">Tu plan actual</p>
            <p className="mt-0.5 text-[22px] font-extrabold">{sub.plan.name}</p>
            <p className="text-[14px] text-tinta-2">
              {sub.status === "TRIAL" && sub.trialEndsAt ? `La prueba termina el ${formatDate(sub.trialEndsAt)}` : sub.currentPeriodEnd ? `Pagado hasta el ${formatDate(sub.currentPeriodEnd)}` : ""}
            </p>
          </div>
          <Badge tone={SUB_STATUS[sub.status].t}>{SUB_STATUS[sub.status].l}</Badge>
        </Card>
      ) : null}
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const current = sub?.planId === p.id;
          const wa = contact(p.name);
          return (
            <Card key={p.id} className={cn("flex flex-col p-5", p.highlighted && "ring-2 ring-verde")}>
              <div className="flex items-center justify-between">
                <h2 className="text-[18px] font-extrabold">{p.name}</h2>
                {current ? <Badge tone="ink">Tu plan</Badge> : p.highlighted ? <Badge tone="kraft">El más elegido</Badge> : null}
              </div>
              <p className="mt-3">
                <span className="tabular text-[30px] font-extrabold tracking-[-0.02em]">{formatARS(p.priceMonthly)}</span>
                <span className="text-tinta-2"> /mes</span>
              </p>
              <ul className="mt-4 flex flex-1 flex-col gap-2 text-[14.5px]">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" /> {f}
                  </li>
                ))}
              </ul>
              {!current ? (
                wa ? (
                  <a href={wa} target="_blank" className={buttonClass(p.highlighted ? "primary" : "secondary", "md", "mt-5")}>
                    <MessageCircle className="h-4 w-4" /> Quiero este plan
                  </a>
                ) : (
                  <p className="mt-5 rounded-[4px] bg-papel-2 px-3 py-2 text-center text-[13.5px] text-tinta-2">Pedíselo a quien te dio de alta la tienda.</p>
                )
              ) : null}
            </Card>
          );
        })}
      </div>
      {payments.length ? (
        <Card className="mt-6">
          <h2 className="border-b border-filete px-5 py-4 text-[17px] font-bold">Pagos del abono</h2>
          <ul className="divide-y divide-filete">
            {payments.map((p) => (
              <li key={p.id} className="flex justify-between px-5 py-3 text-[14.5px]">
                <span>{formatDate(p.paidAt)} · {p.months} {p.months === 1 ? "mes" : "meses"}</span>
                <span className="tabular font-semibold">{formatARS(p.amount)}</span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </>
  );
}
