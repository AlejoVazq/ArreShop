import { Award } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { loyaltyConfig } from "@/lib/domain/loyalty";
import { centsToInput } from "@/lib/domain/money";
import { Card, CardHeader, EmptyState, Field, Input, MoneyInput, PageHeader, Toggle } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { PlanNotice } from "@/components/admin/plan-notice";
import { formatDate } from "@/lib/utils";
import { adjustPointsAction, saveLoyaltyAction } from "./actions";

export const metadata = { title: "Puntos" };
export const dynamic = "force-dynamic";

const TYPE: Record<string, string> = { EARN: "Compra", REDEEM: "Canje", EXPIRE: "Vencimiento", ADJUST: "Ajuste", REFERRAL: "Invitación", REVERSAL: "Cancelación" };

export default async function LoyaltyPage() {
  const { store } = await requireStore();
  const cfg = loyaltyConfig(store.loyalty);
  const accounts = await db.loyaltyAccount.findMany({
    where: { storeId: store.id },
    orderBy: { balance: "desc" },
    take: 100,
    include: { customer: { select: { name: true, email: true } }, entries: { orderBy: { createdAt: "desc" }, take: 10 } },
  });
  return (
    <>
      <PageHeader title="Programa de puntos" description="Tus clientes suman puntos con cada compra y los usan como descuento. Los que invitan a alguien, suman más." />
      <PlanNotice store={store} feature="loyalty" />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="self-start">
          <CardHeader title="Clientes con puntos" description={accounts.length ? "Los 100 con más saldo." : undefined} />
          {accounts.length === 0 ? (
            <EmptyState icon={<Award className="h-6 w-6" />} title="Todavía nadie tiene puntos" text={cfg.enabled ? "Los clientes empiezan a sumar cuando un pedido pasa a pagado." : "Activá el programa para que tus clientes empiecen a sumar."} />
          ) : (
            <ul className="divide-y divide-filete">
              {accounts.map((a) => (
                <li key={a.id}>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5 hover:bg-papel-2">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{a.customer.name}</span>
                        <span className="block truncate text-[13px] text-tinta-2">{a.customer.email}</span>
                      </span>
                      <span className="tabular text-[17px] font-bold">{a.balance}</span>
                      <span className="text-[13px] text-tinta-2">pts</span>
                    </summary>
                    <div className="grid gap-4 border-t border-filete bg-papel-2/50 px-4 py-4 sm:grid-cols-[1fr_220px]">
                      <ul className="space-y-1.5 text-[14px]">
                        {a.entries.length === 0 ? <li className="text-tinta-2">Sin movimientos.</li> : null}
                        {a.entries.map((e) => (
                          <li key={e.id} className="flex gap-3">
                            <span className="w-20 shrink-0 text-tinta-2">{formatDate(e.createdAt)}</span>
                            <span className="flex-1">{TYPE[e.type]}{e.note ? <span className="text-tinta-2"> · {e.note}</span> : null}</span>
                            <span className={`tabular font-semibold ${e.delta > 0 ? "text-verde" : "text-tinta-2"}`}>{e.delta > 0 ? `+${e.delta}` : e.delta}</span>
                          </li>
                        ))}
                      </ul>
                      <ActionForm action={adjustPointsAction} resetOnSuccess className="flex flex-col gap-2">
                        <input type="hidden" name="accountId" value={a.id} />
                        <Field label="Ajustar puntos" htmlFor={`d-${a.id}`} hint="Negativo para restar.">
                          <Input id={`d-${a.id}`} name="delta" type="number" inputMode="numeric" required className="w-32" />
                        </Field>
                        <Input name="note" placeholder="Motivo" aria-label="Motivo del ajuste" maxLength={200} required />
                        <SubmitButton size="sm">Aplicar</SubmitButton>
                      </ActionForm>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="self-start">
          <CardHeader title="Cómo funciona" />
          <ActionForm action={saveLoyaltyAction} className="flex flex-col gap-4 px-5 pb-5">
            <Toggle name="enabled" defaultChecked={cfg.enabled} label="Programa activado" hint="Muestra “Mis puntos” en la tienda y el canje en el checkout." />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Puntos cada $100" htmlFor="earnPer100"><Input id="earnPer100" name="earnPer100" type="number" min={0} max={100} defaultValue={cfg.earnPer100} /></Field>
              <Field label="Valor de 1 punto" htmlFor="pointValue"><MoneyInput id="pointValue" name="pointValue" defaultValue={centsToInput(cfg.pointValueCents)} /></Field>
              <Field label="Mínimo para usar" htmlFor="minRedeem"><Input id="minRedeem" name="minRedeem" type="number" min={0} defaultValue={cfg.minRedeem} /></Field>
              <Field label="Tope por compra (%)" htmlFor="maxRedeemPercent"><Input id="maxRedeemPercent" name="maxRedeemPercent" type="number" min={0} max={100} defaultValue={cfg.maxRedeemPercent} /></Field>
              <Field label="Vencen a los (meses)" htmlFor="expiryMonths" hint="Vacío: no vencen."><Input id="expiryMonths" name="expiryMonths" type="number" min={0} max={60} defaultValue={cfg.expiryMonths ?? ""} /></Field>
            </div>
            <p className="border-t border-filete pt-4 text-[14px] font-semibold">Invitaciones</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Puntos al que invita" htmlFor="referralBonus"><Input id="referralBonus" name="referralBonus" type="number" min={0} defaultValue={cfg.referralBonus} /></Field>
              <Field label="Descuento al invitado (%)" htmlFor="referredDiscountPercent"><Input id="referredDiscountPercent" name="referredDiscountPercent" type="number" min={0} max={50} defaultValue={cfg.referredDiscountPercent} /></Field>
            </div>
            <SubmitButton>Guardar</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
