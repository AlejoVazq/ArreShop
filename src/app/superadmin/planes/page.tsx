import { db } from "@/lib/db";
import { requireSuperadmin } from "@/lib/auth";
import { centsToInput } from "@/lib/domain/money";
import { Card, Field, Input, MoneyInput, PageHeader, Textarea } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { savePlanAction } from "../actions";

export default async function PlansAdmin() {
  await requireSuperadmin();
  const plans = await db.plan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHeader title="Planes" description="Los cambios se ven en la portada y en el panel de cada comercio." />
      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((p) => (
          <Card key={p.id} className="p-5">
            <ActionForm action={savePlanAction} className="flex flex-col gap-4">
              <input type="hidden" name="id" value={p.id} />
              <Field label="Nombre" htmlFor={`n${p.id}`}><Input id={`n${p.id}`} name="name" defaultValue={p.name} /></Field>
              <Field label="Precio mensual" htmlFor={`p${p.id}`}><MoneyInput id={`p${p.id}`} name="price" defaultValue={centsToInput(p.priceMonthly)} /></Field>
              <Field label="Máximo de productos" htmlFor={`m${p.id}`} hint="Vacío = ilimitado"><Input id={`m${p.id}`} name="maxProducts" defaultValue={p.maxProducts ?? ""} inputMode="numeric" /></Field>
              <Field label="Beneficios (uno por línea)" htmlFor={`f${p.id}`}><Textarea id={`f${p.id}`} name="features" rows={6} defaultValue={p.features.join("\n")} /></Field>
              <SubmitButton>Guardar</SubmitButton>
            </ActionForm>
          </Card>
        ))}
      </div>
    </>
  );
}
