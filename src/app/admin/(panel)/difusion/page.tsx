import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardHeader, Field, Input, PageHeader } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { CopyText } from "@/components/admin/copy-text";
import { appUrl } from "@/lib/utils";
import { saveMeasureAction } from "./actions";

export const metadata = { title: "Google y redes" };

export default async function SpreadPage() {
  const { store: s } = await requireStore();
  const noPhoto = await db.product.count({ where: { storeId: s.id, published: true, images: { none: {} } } });
  const feed = appUrl(`/${s.slug}/catalogo.xml`);
  return (
    <>
      <PageHeader title="Google y redes" description="Mostrá tus productos en Google, Instagram y Facebook, y sabé qué publicidad te trae ventas." />
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader title="Tu catálogo" description="Un enlace con todos tus productos, precios y stock. Se actualiza solo." />
          {s.adultOnly ? (
            <p className="p-5 text-texto-2">Tu tienda es para mayores de 18. Google y Meta no aceptan catálogos de estos productos, así que no armamos uno.</p>
          ) : (
            <div className="flex flex-col gap-5 p-5">
              <div className="flex flex-wrap items-center gap-3">
                <code className="min-w-0 flex-1 basis-60 break-all rounded-lg bg-fondo px-3.5 py-3 text-[14.5px]">{feed}</code>
                <CopyText text={feed} label="Copiar enlace" done="Enlace copiado" />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="font-semibold">En Instagram y Facebook</p>
                  <p className="mt-1 text-texto-2">Entrá al Administrador de ventas de Meta, abrí tu catálogo, elegí agregar productos con una lista de datos y pegá el enlace.</p>
                  <a href="https://business.facebook.com/commerce" target="_blank" rel="noreferrer" className="mt-2 inline-block font-semibold underline underline-offset-4">Abrir Meta</a>
                </div>
                <div>
                  <p className="font-semibold">En Google Shopping</p>
                  <p className="mt-1 text-texto-2">Entrá a Google Merchant Center, agregá productos desde un archivo y pegá el enlace.</p>
                  <a href="https://merchants.google.com" target="_blank" rel="noreferrer" className="mt-2 inline-block font-semibold underline underline-offset-4">Abrir Merchant Center</a>
                </div>
              </div>
              <p className="text-[14.5px] text-texto-2">
                No incluye los productos ocultos, los que son para mayores de 18 ni los que no tienen foto.
                {noPhoto ? ` Hoy quedan afuera ${noPhoto} sin foto.` : ""}
              </p>
            </div>
          )}
        </Card>

        <Card>
          <CardHeader title="Medir visitas y ventas" description="Si hacés publicidad, acá conectás tus cuentas para saber qué anuncio termina en una compra. Es opcional." />
          <ActionForm action={saveMeasureAction} className="flex flex-col gap-4 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Píxel de Meta" htmlFor="metaPixelId" hint="Solo el número. Está en el Administrador de eventos de Meta.">
                <Input id="metaPixelId" name="metaPixelId" inputMode="numeric" defaultValue={s.metaPixelId ?? ""} placeholder="123456789012345" className="tabular" />
              </Field>
              <Field label="Google Analytics" htmlFor="googleTagId" hint="El ID de medición, empieza con G-. Está en Administrar, Flujos de datos.">
                <Input id="googleTagId" name="googleTagId" defaultValue={s.googleTagId ?? ""} placeholder="G-AB12CD34EF" autoCapitalize="characters" />
              </Field>
            </div>
            <p className="max-w-[68ch] text-[14.5px] text-texto-2">Se cuentan las visitas, los productos vistos, lo que se agrega al carrito y los pedidos confirmados, aunque todavía falte el pago. No se mandan nombres, teléfonos ni emails de tus clientes.</p>
            <div><SubmitButton>Guardar</SubmitButton></div>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
