import Link from "next/link";
import { ArrowDown, ArrowUp, ExternalLink, Layers, Trash2 } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardHeader, EmptyState, Field, Input, LinkButton, PageHeader, Textarea, Toggle } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { CheckList } from "@/components/admin/check-list";
import { ProductThumb } from "@/components/product-thumb";
import { cn } from "@/lib/utils";
import { deleteCollectionAction, moveCollectionAction, saveCollectionAction } from "./actions";

export const metadata = { title: "Colecciones" };

export default async function CollectionsPage({ searchParams }: { searchParams: Promise<{ editar?: string }> }) {
  const { store } = await requireStore();
  const { editar } = await searchParams;
  const [collections, products] = await Promise.all([
    db.collection.findMany({ where: { storeId: store.id }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }], include: { products: { select: { id: true } } } }),
    db.product.findMany({ where: { storeId: store.id }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const c = collections.find((x) => x.id === editar);
  return (
    <>
      <PageHeader title="Colecciones" description="Juntá productos de distintas categorías en una página propia: un lanzamiento, una temporada, los regalos del Día de la Madre." actions={c ? <LinkButton variant="secondary" href="/admin/colecciones">Nueva colección</LinkButton> : undefined} />
      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <Card className="self-start">
          {collections.length ? (
            <ul className="divide-y divide-filete">
              {collections.map((x, i) => (
                <li key={x.id} className={cn("flex items-center gap-3 px-3 py-3 sm:px-4", x.id === c?.id && "bg-zona")}>
                  <ProductThumb url={x.imageUrl} name={x.name} className="w-14 shrink-0" rounded="rounded-[4px]" />
                  <Link href={`/admin/colecciones?editar=${x.id}`} className="min-w-0 flex-1 hover:underline">
                    <span className="block break-words font-semibold">{x.name}</span>
                    <span className="text-[13px] text-tinta-2">
                      {x.products.length} {x.products.length === 1 ? "producto" : "productos"} · {[x.showInHome ? "portada" : null, x.showInMenu ? "menú" : null].filter(Boolean).join(" y ") || "solo con el link"}
                    </span>
                  </Link>
                  <a href={`/${store.slug}/colecciones/${x.slug}`} target="_blank" rel="noreferrer" className="hidden h-10 w-10 place-items-center rounded-[4px] text-tinta-2 hover:bg-papel-2 sm:grid" aria-label={`Ver ${x.name} en la tienda`}><ExternalLink className="h-4 w-4" /></a>
                  <form action={moveCollectionAction} className="flex">
                    <input type="hidden" name="id" value={x.id} />
                    <button name="dir" value="up" disabled={i === 0} className="grid h-10 w-8 place-items-center rounded-[4px] text-tinta-2 hover:bg-papel-2 disabled:opacity-30" aria-label={`Subir ${x.name}`}><ArrowUp className="h-4 w-4" /></button>
                    <button name="dir" value="down" disabled={i === collections.length - 1} className="grid h-10 w-8 place-items-center rounded-[4px] text-tinta-2 hover:bg-papel-2 disabled:opacity-30" aria-label={`Bajar ${x.name}`}><ArrowDown className="h-4 w-4" /></button>
                  </form>
                  <form action={deleteCollectionAction}>
                    <input type="hidden" name="id" value={x.id} />
                    <button className="grid h-10 w-10 place-items-center rounded-[4px] text-tinta-2 hover:bg-bad-soft hover:text-bad" aria-label={`Borrar ${x.name}`} title="Borrar (los productos quedan)"><Trash2 className="h-4 w-4" /></button>
                  </form>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={<Layers className="h-6 w-6" />} title="Sin colecciones todavía" text="Una colección sirve para mostrar junto lo que sacás junto, aunque sea de categorías distintas." />}
        </Card>
        <Card className="self-start">
          <CardHeader title={c ? `Editar “${c.name}”` : "Nueva colección"} />
          <ActionForm key={c?.id ?? `nueva-${collections.length}`} action={saveCollectionAction} className="flex flex-col gap-4 p-5">
            <input type="hidden" name="id" value={c?.id ?? ""} />
            <Field label="Nombre" htmlFor="name"><Input id="name" name="name" defaultValue={c?.name} required maxLength={60} placeholder="Ej: Invierno 2027" /></Field>
            <Field label="Descripción (opcional)" htmlFor="description"><Textarea id="description" name="description" defaultValue={c?.description ?? ""} maxLength={300} rows={3} /></Field>
            <Field label="Foto (opcional)" htmlFor="image" hint="Horizontal, desde 1200 px de ancho.">
              {c?.imageUrl ? (
                <span className="mb-1 flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.imageUrl} alt="" className="h-16 w-24 rounded-[4px] object-cover" />
                  <label className="flex min-h-11 items-center gap-2 text-[14px]"><input type="checkbox" name="imageRemove" className="h-5 w-5 accent-[var(--color-verde)]" /> Quitar la foto</label>
                </span>
              ) : null}
              <input id="image" name="image" type="file" accept="image/*" className="text-[14px] file:mr-3 file:h-10 file:rounded-[4px] file:border file:border-solid file:border-filete-fuerte file:bg-white file:px-3 file:font-semibold" />
            </Field>
            <CheckList name="productIds" label="Productos" items={products} initial={c?.products.map((p) => p.id)} empty="Todavía no tenés productos." />
            <Toggle name="showInHome" defaultChecked={c?.showInHome ?? true} label="Mostrar en la portada" />
            <Toggle name="showInMenu" defaultChecked={c?.showInMenu ?? false} label="Mostrar en el menú" />
            <SubmitButton>Guardar colección</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
