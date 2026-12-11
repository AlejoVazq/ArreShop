import { TicketPercent, Trash2 } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Badge, Card, CardHeader, EmptyState, Field, Input, MoneyInput, PageHeader } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { formatDate } from "@/lib/utils";
import { createCouponAction, deleteCouponAction, toggleCouponAction } from "./actions";
import { CouponTypeFields } from "./type-fields";

export const metadata = { title: "Cupones" };

export default async function CouponsPage() {
  const { store } = await requireStore();
  const coupons = await db.coupon.findMany({ where: { storeId: store.id }, orderBy: { createdAt: "desc" } });
  const now = new Date();
  return (
    <>
      <PageHeader title="Cupones de descuento" description="Creá códigos para promociones, clientes frecuentes o redes sociales." />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card className="self-start">
          {coupons.length === 0 ? (
            <EmptyState icon={<TicketPercent className="h-6 w-6" />} title="No tenés cupones" text="Un cupón como BIENVENIDA10 es una buena forma de animar la primera compra." />
          ) : (
            <ul className="divide-y divide-filete">
              {coupons.map((c) => {
                const expired = c.expiresAt && c.expiresAt < now;
                const used = c.maxUses !== null && c.uses >= c.maxUses;
                return (
                  <li key={c.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5">
                    <span className="rounded-md border-2 border-dashed border-kraft-deep bg-plano px-2.5 py-1 font-mono text-[14px] font-bold tracking-wide text-tinta">{c.code}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">
                        {c.type === "PERCENT" ? `${c.value}% off` : c.type === "FIXED" ? `${formatARS(c.value)} off` : "Envío gratis"}
                        {c.minSubtotal ? <span className="font-normal text-tinta-2"> · desde {formatARS(c.minSubtotal)}</span> : null}
                      </span>
                      <span className="text-[13px] text-tinta-2">
                        {c.uses} usos{c.maxUses ? ` de ${c.maxUses}` : ""}
                        {c.expiresAt ? ` · vence ${formatDate(c.expiresAt)}` : ""}
                      </span>
                    </span>
                    {expired ? <Badge tone="bad">Vencido</Badge> : used ? <Badge>Agotado</Badge> : c.active ? <Badge tone="ok">Activo</Badge> : <Badge>Pausado</Badge>}
                    <form action={toggleCouponAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <button className="rounded-[4px] px-2.5 py-1.5 text-[13px] font-semibold text-verde hover:bg-zona">{c.active ? "Pausar" : "Activar"}</button>
                    </form>
                    <form action={deleteCouponAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <button className="grid h-9 w-9 place-items-center rounded-[4px] text-tinta-2 hover:bg-bad-soft hover:text-bad" aria-label={`Borrar cupón ${c.code}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        <Card className="self-start">
          <CardHeader title="Nuevo cupón" />
          <ActionForm action={createCouponAction} resetOnSuccess className="flex flex-col gap-4 p-5">
            <Field label="Código" htmlFor="code" hint="Lo que el cliente escribe al pagar.">
              <Input id="code" name="code" placeholder="BIENVENIDA10" className="uppercase" required />
            </Field>
            <CouponTypeFields />
            <Field label="Compra mínima (opcional)" htmlFor="min">
              <MoneyInput id="min" name="min" placeholder="0" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Límite de usos" htmlFor="maxUses">
                <Input id="maxUses" name="maxUses" inputMode="numeric" placeholder="Sin límite" />
              </Field>
              <Field label="Vence el" htmlFor="expires">
                <Input id="expires" name="expires" type="date" />
              </Field>
            </div>
            <SubmitButton>Crear cupón</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
