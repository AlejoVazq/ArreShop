import { MessageCircle, ShoppingCart } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { salesWindows } from "@/lib/domain/dates";
import { recoveryLink, recoveryMessage } from "@/lib/jobs/abandoned-carts";
import { Badge, Card, CardHeader, EmptyState, Field, Input, PageHeader, Toggle } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { PlanNotice } from "@/components/admin/plan-notice";
import { waLink } from "@/lib/utils";
import { saveCartRecoveryAction } from "./actions";
import { CopyLink } from "./copy-link";

export const metadata = { title: "Carritos abandonados" };
export const dynamic = "force-dynamic";

function ago(d: Date, now: Date) {
  const min = Math.round((now.getTime() - d.getTime()) / 60000);
  if (min < 60) return `hace ${Math.max(min, 1)} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `hace ${h} h`;
  return `hace ${Math.round(h / 24)} días`;
}

export default async function AbandonedCartsPage() {
  const { store } = await requireStore();
  const now = new Date();
  const { monthStart } = salesWindows(now);
  const [carts, recovered] = await Promise.all([
    db.cart.findMany({
      where: { storeId: store.id, status: { in: ["ACTIVE", "RECOVERED"] }, lastActivityAt: { lt: new Date(now.getTime() - 3600_000) }, OR: [{ email: { not: null } }, { phone: { not: null } }] },
      orderBy: { lastActivityAt: "desc" },
      take: 100,
    }),
    db.cart.findMany({
      where: { storeId: store.id, status: "CONVERTED", lastActivityAt: { gte: monthStart }, OR: [{ remindersSent: { gt: 0 } }, { recoveredAt: { not: null } }] },
      select: { subtotal: true },
    }),
  ]);
  const variantIds = [...new Set(carts.flatMap((c) => (Array.isArray(c.items) ? (c.items as { variantId: string }[]).map((i) => i.variantId) : [])))];
  const variants = await db.variant.findMany({ where: { id: { in: variantIds }, product: { storeId: store.id } }, select: { id: true, title: true, product: { select: { name: true } } } });
  const vName = new Map(variants.map((v) => [v.id, v.product.name + (v.title ? ` (${v.title})` : "")]));

  return (
    <>
      <PageHeader title="Carritos abandonados" description="Gente que empezó a comprar y no terminó. Un mensaje a tiempo recupera muchas ventas." />
      <PlanNotice store={store} feature="cartRecovery" />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="self-start">
          {carts.length === 0 ? (
            <EmptyState icon={<ShoppingCart className="h-6 w-6" />} title="No hay carritos abandonados" text="Cuando alguien deje sus datos en el checkout y no termine la compra, lo vas a ver acá." />
          ) : (
            <ul className="divide-y divide-borde">
              {carts.map((c) => {
                const items = Array.isArray(c.items) ? (c.items as { variantId: string; qty: number }[]) : [];
                const link = recoveryLink(store.slug, c.token);
                const wa = waLink(c.phone, recoveryMessage({ storeName: store.name, name: c.name, link, subtotal: c.subtotal, coupon: c.recoveryCoupon ? { code: c.recoveryCoupon, percent: store.cartRecoveryCouponPercent } : null }));
                return (
                  <li key={c.id} className="flex flex-col gap-2 px-4 py-4">
                    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="font-semibold">{c.name || c.email || c.phone}</span>
                      <span className="tabular font-semibold">{formatARS(c.subtotal)}</span>
                      <span className="text-[13px] text-texto-2">{ago(c.lastActivityAt, now)}</span>
                      {c.status === "RECOVERED" ? <Badge tone="ok">Abrió el link</Badge> : c.remindersSent ? <Badge>{c.remindersSent === 1 ? "1 aviso enviado" : "2 avisos enviados"}</Badge> : null}
                    </div>
                    <p className="text-[13px] text-texto-2">{[c.email, c.phone].filter(Boolean).join(" · ")}</p>
                    <p className="text-[14px]">{items.map((i) => `${i.qty} × ${vName.get(i.variantId) ?? "producto borrado"}`).join(", ")}</p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {wa ? (
                        <a href={wa} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accion px-3 text-[13px] font-semibold text-white hover:bg-accion-fuerte">
                          <MessageCircle className="h-4 w-4" /> Enviar por WhatsApp
                        </a>
                      ) : null}
                      <CopyLink url={link} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        <div className="flex flex-col gap-6 self-start">
          <Card>
            <CardHeader title="Recuperados este mes" />
            <div className="px-5 pb-5">
              <p className="tabular text-[28px] font-bold leading-none">{formatARS(recovered.reduce((s, c) => s + c.subtotal, 0))}</p>
              <p className="mt-1.5 text-[14px] text-texto-2">{recovered.length === 1 ? "1 compra" : `${recovered.length} compras`} que volvieron por un aviso o el link.</p>
            </div>
          </Card>
          <Card>
            <CardHeader title="Avisos por email" description="Uno a la hora y otro al día siguiente, solo a quien dejó su email." />
            <ActionForm action={saveCartRecoveryAction} className="flex flex-col gap-4 px-5 pb-5">
              <Toggle name="enabled" defaultChecked={store.cartRecoveryEnabled} label="Mandar avisos automáticos" />
              <Field label="Cupón en el segundo aviso (%)" htmlFor="percent" hint="0 = sin cupón. Es de un solo uso y vence a los 7 días.">
                <Input id="percent" name="percent" type="number" inputMode="numeric" min={0} max={50} defaultValue={store.cartRecoveryCouponPercent} className="w-28" />
              </Field>
              <SubmitButton>Guardar</SubmitButton>
            </ActionForm>
          </Card>
        </div>
      </div>
    </>
  );
}
