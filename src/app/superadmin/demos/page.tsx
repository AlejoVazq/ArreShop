import Link from "next/link";
import { db } from "@/lib/db";
import { requireSuperadmin } from "@/lib/auth";
import { listVerticals } from "@/lib/verticals";
import { Badge, Card, CardHeader, EmptyState, Field, Input, PageHeader, Select, Textarea, buttonClass } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { formatDateTime } from "@/lib/utils";
import { createDemoAction, deleteDemoAction, impersonateDemoAction, resetDemoAction } from "./actions";
import { ConfirmButton } from "./confirm-button";

export const metadata = { title: "Demos" };

export default async function DemosPage() {
  await requireSuperadmin();
  const demos = await db.store.findMany({
    where: { isDemo: true },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { products: true, orders: true } } },
  });
  const verticals = listVerticals();
  return (
    <>
      <PageHeader title="Demos" description="Tiendas de muestra para llevar a reuniones. Los pedidos no son reales y el CVU se puede simular." />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          {demos.length ? (
            <ul className="divide-y divide-filete">
              {demos.map((d) => (
                <li key={d.id} className="flex flex-col gap-3 p-4 sm:p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[17px] font-bold">{d.name}</p>
                      <p className="text-[13.5px] text-tinta-2">
                        <Link href={`/${d.slug}`} className="font-semibold text-verde underline-offset-4 hover:underline" target="_blank">/{d.slug}</Link>
                        {" · "}{d.category ?? "General"}{" · "}<span className="tabular">{d._count.products} productos · {d._count.orders} pedidos</span>
                      </p>
                      {d.demoNote ? <p className="mt-1 text-[14px]">{d.demoNote}</p> : null}
                    </div>
                    <Badge tone="kraft">Creada {formatDateTime(d.createdAt)}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <form action={impersonateDemoAction}>
                      <input type="hidden" name="id" value={d.id} />
                      <button className={buttonClass("primary", "sm")}>Entrar al panel</button>
                    </form>
                    <form action={resetDemoAction}>
                      <input type="hidden" name="id" value={d.id} />
                      <ConfirmButton label="Resetear" confirmLabel="Sí, resetear" question="¿Borrar pedidos y cambios y volver a las muestras?" />
                    </form>
                    <form action={deleteDemoAction}>
                      <input type="hidden" name="id" value={d.id} />
                      <ConfirmButton label="Borrar" confirmLabel="Sí, borrar" question="¿Borrar la demo para siempre?" danger />
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="Todavía no hay demos" text="Creá la primera con el formulario. Tarda unos segundos." />
          )}
        </Card>

        <Card>
          <CardHeader title="Nueva demo" description="Al entrar al panel de una demo salís del superadmin." />
          <ActionForm action={createDemoAction} resetOnSuccess className="flex flex-col gap-4 p-5">
            <Field label="Nombre de la tienda" htmlFor="d-name"><Input id="d-name" name="name" required placeholder="Ej: Vivero Las Rosas" /></Field>
            <Field label="Dirección web" htmlFor="d-slug" hint="Vacío = se arma con el nombre."><Input id="d-slug" name="slug" placeholder="vivero-las-rosas" /></Field>
            <Field label="Rubro" htmlFor="d-vertical">
              <Select id="d-vertical" name="vertical" defaultValue="vivero-growshop">
                {verticals.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </Select>
            </Field>
            <div className="grid grid-cols-[auto_1fr] items-end gap-3">
              <Field label="Color" htmlFor="d-color"><input id="d-color" type="color" name="primaryColor" defaultValue="#1F6F5C" className="h-11 w-14 cursor-pointer rounded-[4px] border border-filete-fuerte bg-white p-1" /></Field>
              <Field label="Logo" htmlFor="d-logo"><Input id="d-logo" type="file" name="logo" accept="image/png,image/jpeg,image/webp" className="py-2" /></Field>
            </div>
            <Field label="WhatsApp" htmlFor="d-wa"><Input id="d-wa" name="whatsapp" inputMode="tel" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Dirección del local" htmlFor="d-addr"><Input id="d-addr" name="address" /></Field>
              <Field label="Ciudad" htmlFor="d-city"><Input id="d-city" name="city" /></Field>
            </div>
            <Field label="Nota" htmlFor="d-note" hint="Para qué reunión es."><Textarea id="d-note" name="note" rows={2} /></Field>
            <SubmitButton pendingText="Creando demo…">Crear demo</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
