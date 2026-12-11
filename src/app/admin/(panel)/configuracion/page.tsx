import { requireStore } from "@/lib/auth";
import { Card, CardHeader, Field, Input, PageHeader, Textarea } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { saveStoreInfoAction } from "../settings-actions";

export const metadata = { title: "Datos del local" };

export default async function StoreInfoPage() {
  const { store: s } = await requireStore();
  return (
    <>
      <PageHeader title="Datos del local" description="Se muestran en tu tienda para que te encuentren y te escriban." />
      <ActionForm action={saveStoreInfoAction} className="flex flex-col gap-6">
        <Card>
          <CardHeader title="Tu tienda" />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="Nombre" htmlFor="name">
              <Input id="name" name="name" defaultValue={s.name} required />
            </Field>
            <Field label="Dirección web" htmlFor="slug" hint="Si la cambiás, el link viejo deja de funcionar.">
              <div className="flex items-center overflow-hidden rounded-[4px] border border-filete-fuerte bg-white focus-within:border-verde">
                <span className="border-r border-filete bg-papel-2 px-3 py-2.5 text-[15px] text-tinta-2">/</span>
                <input id="slug" name="slug" defaultValue={s.slug} className="h-11 w-full min-w-0 px-3 outline-none" />
              </div>
            </Field>
            <Field label="Descripción corta" htmlFor="description" className="sm:col-span-2" hint="Aparece en Google y cuando compartís el link.">
              <Textarea id="description" name="description" defaultValue={s.description ?? ""} rows={2} />
            </Field>
          </div>
        </Card>
        <Card>
          <CardHeader title="Contacto" />
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <Field label="WhatsApp" htmlFor="whatsapp" hint="Con código de país y área: 54 9 341 555 1234">
              <Input id="whatsapp" name="whatsapp" defaultValue={s.whatsapp ?? ""} inputMode="tel" />
            </Field>
            <Field label="Teléfono" htmlFor="phone">
              <Input id="phone" name="phone" defaultValue={s.phone ?? ""} inputMode="tel" />
            </Field>
            <Field label="Email de contacto" htmlFor="email">
              <Input id="email" name="email" type="email" defaultValue={s.email ?? ""} />
            </Field>
            <Field label="Instagram" htmlFor="instagram">
              <Input id="instagram" name="instagram" defaultValue={s.instagram ? `@${s.instagram}` : ""} placeholder="@milocal" />
            </Field>
            <Field label="Facebook (link)" htmlFor="facebook">
              <Input id="facebook" name="facebook" defaultValue={s.facebook ?? ""} />
            </Field>
            <Field label="Dirección del local" htmlFor="address">
              <Input id="address" name="address" defaultValue={s.address ?? ""} />
            </Field>
            <Field label="Ciudad" htmlFor="city">
              <Input id="city" name="city" defaultValue={s.city ?? ""} />
            </Field>
          </div>
        </Card>
        <div className="flex justify-end">
          <SubmitButton size="lg">Guardar datos</SubmitButton>
        </div>
      </ActionForm>
    </>
  );
}
