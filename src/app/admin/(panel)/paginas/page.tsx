import { FileText, Trash2 } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardHeader, Field, Input, PageHeader, Textarea, Toggle } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { deletePageAction, savePageAction } from "../settings-actions";

export const metadata = { title: "Páginas" };

export default async function PagesPage() {
  const { store } = await requireStore();
  const pages = await db.storePage.findMany({ where: { storeId: store.id }, orderBy: { title: "asc" } });
  return (
    <>
      <PageHeader title="Páginas informativas" description="Cómo comprar, cambios, quiénes somos… Aparecen en el pie de tu tienda." />
      <div className="flex flex-col gap-6">
        {pages.map((p) => (
          <Card key={p.id}>
            <ActionForm action={savePageAction} className="flex flex-col gap-4 p-5">
              <input type="hidden" name="id" value={p.id} />
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-tinta-2" />
                <Input name="title" defaultValue={p.title} className="font-bold" aria-label="Título" />
              </div>
              <Textarea name="content" defaultValue={p.content} rows={5} aria-label="Contenido" />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Toggle name="published" defaultChecked={p.published} label="Visible en la tienda" />
                <div className="flex gap-2">
                  <SubmitButton variant="secondary">Guardar</SubmitButton>
                </div>
              </div>
            </ActionForm>
            <form action={deletePageAction} className="border-t border-filete px-5 py-2.5">
              <input type="hidden" name="id" value={p.id} />
              <button className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-tinta-2 hover:text-bad">
                <Trash2 className="h-3.5 w-3.5" /> Borrar página
              </button>
            </form>
          </Card>
        ))}
        <Card>
          <CardHeader title="Nueva página" />
          <ActionForm action={savePageAction} resetOnSuccess className="flex flex-col gap-4 p-5">
            <Field label="Título" htmlFor="ptitle">
              <Input id="ptitle" name="title" placeholder="Ej: Quiénes somos" />
            </Field>
            <Field label="Contenido" htmlFor="pcontent">
              <Textarea id="pcontent" name="content" rows={5} />
            </Field>
            <SubmitButton className="self-end">Crear página</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
