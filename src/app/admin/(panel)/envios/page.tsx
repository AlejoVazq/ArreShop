import { MapPinned, Store, Trash2, Truck } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { CARRIERS } from "@/lib/domain/tracking";
import { centsToInput, formatARS } from "@/lib/domain/money";
import { Card, CardHeader, Field, Input, MoneyInput, PageHeader, Select, Toggle } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { addZoneAction, deleteZoneAction, saveShippingAction } from "../settings-actions";

export const metadata = { title: "Envíos" };

export default async function ShippingPage() {
  const { store: s } = await requireStore();
  const zones = await db.shippingZone.findMany({ where: { storeId: s.id }, orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHeader title="Envíos y retiro" description="Definí cómo les llegan los pedidos a tus clientes." />
      <div className="flex flex-col gap-6">
        <ActionForm action={saveShippingAction} className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Retiro en el local" />
            <div className="flex flex-col gap-4 p-5">
              <Toggle name="pickupEnabled" defaultChecked={s.pickupEnabled} label="Permitir retirar en el local" hint="Gratis para el cliente." />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Dirección de retiro" htmlFor="pickupAddress">
                  <Input id="pickupAddress" name="pickupAddress" defaultValue={s.pickupAddress ?? s.address ?? ""} placeholder="San Martín 1234" />
                </Field>
                <Field label="Horarios" htmlFor="pickupHours">
                  <Input id="pickupHours" name="pickupHours" defaultValue={s.pickupHours ?? ""} placeholder="Lun a Sáb de 9 a 20 h" />
                </Field>
              </div>
            </div>
          </Card>
          <Card>
            <CardHeader title="Envío gratis" />
            <div className="p-5">
              <Field label="Envío gratis en compras desde" htmlFor="freeShippingFrom" hint="Dejalo vacío si no querés ofrecerlo. Aplica a zonas y correo.">
                <MoneyInput id="freeShippingFrom" name="freeShippingFrom" defaultValue={centsToInput(s.freeShippingFrom)} className="max-w-xs" />
              </Field>
            </div>
          </Card>
          <Card>
            <CardHeader title="Envíos por correo a todo el país" />
            <div className="flex flex-col gap-4 p-5">
              <Toggle name="carrierEnabled" defaultChecked={s.carrierEnabled} label="Enviar por correo" hint="Por ahora con tarifa fija. La cotización automática se activa cuando la plataforma conecte la cuenta del correo." />
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Empresa" htmlFor="carrierName">
                  <Select id="carrierName" name="carrierName" defaultValue={s.carrierName ?? "Correo Argentino"}>
                    {Object.keys(CARRIERS).map((c) => <option key={c}>{c}</option>)}
                  </Select>
                </Field>
                <Field label="Costo fijo" htmlFor="carrierFlatRate">
                  <MoneyInput id="carrierFlatRate" name="carrierFlatRate" defaultValue={centsToInput(s.carrierFlatRate)} />
                </Field>
                <Field label="Demora" htmlFor="carrierDays">
                  <Input id="carrierDays" name="carrierDays" defaultValue={s.carrierDays ?? ""} placeholder="3 a 6 días hábiles" />
                </Field>
                <Field label="Código postal de donde despachás" htmlFor="originPostalCode">
                  <Input id="originPostalCode" name="originPostalCode" defaultValue={s.originPostalCode ?? ""} placeholder="2740" maxLength={8} className="tabular" />
                </Field>
                <Field label="Peso por defecto (gramos)" htmlFor="defaultWeightGrams" hint="Para los productos que no tienen su peso cargado.">
                  <Input id="defaultWeightGrams" name="defaultWeightGrams" inputMode="numeric" defaultValue={s.defaultWeightGrams} className="tabular" />
                </Field>
              </div>
            </div>
          </Card>
          <div className="flex justify-end">
            <SubmitButton size="lg">Guardar envíos</SubmitButton>
          </div>
        </ActionForm>

        <Card>
          <CardHeader title="Envío propio por zonas" description="Ideal si repartís vos o con un cadete. Cada zona tiene su precio." />
          {zones.length ? (
            <ul className="divide-y divide-borde">
              {zones.map((z) => (
                <li key={z.id} className="flex items-center gap-3 px-5 py-3">
                  <MapPinned className="h-5 w-5 text-texto-2" />
                  <span className="flex-1">
                    <span className="block font-semibold">{z.name}</span>
                    {z.eta ? <span className="text-[13px] text-texto-2">{z.eta}</span> : null}
                  </span>
                  <span className="tabular font-semibold">{z.price ? formatARS(z.price) : "Gratis"}</span>
                  <form action={deleteZoneAction}>
                    <input type="hidden" name="id" value={z.id} />
                    <button className="grid h-9 w-9 place-items-center rounded-lg text-texto-2 hover:bg-bad-soft hover:text-bad" aria-label={`Borrar zona ${z.name}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          ) : null}
          <ActionForm action={addZoneAction} resetOnSuccess className="grid gap-3 border-t border-borde p-5 sm:grid-cols-[1fr_160px_1fr_auto] sm:items-end">
            <Field label="Zona" htmlFor="zname">
              <Input id="zname" name="name" placeholder="Ej: Centro, Fisherton…" />
            </Field>
            <Field label="Costo" htmlFor="zprice">
              <MoneyInput id="zprice" name="price" placeholder="0" />
            </Field>
            <Field label="Demora (opcional)" htmlFor="zeta">
              <Input id="zeta" name="eta" placeholder="En el día" />
            </Field>
            <SubmitButton variant="secondary">Agregar zona</SubmitButton>
          </ActionForm>
        </Card>
        <p className="flex items-center gap-2 text-[13.5px] text-texto-2">
          <Store className="h-4 w-4" /> <Truck className="h-4 w-4" /> En el checkout el cliente ve solo las opciones que activaste.
        </p>
      </div>
    </>
  );
}
