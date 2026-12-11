import { ArrowDown, ArrowUp, Tags, Trash2 } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, EmptyState, Field, Input, PageHeader } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { createCategoryAction, createSectionAction, deleteCategoryAction, deleteSectionAction, moveCategoryAction, moveSectionAction, renameCategoryAction, renameSectionAction, toggleAdultCategoryAction, toggleAdultSectionAction } from "./actions";
import { SectionSelect } from "./section-select";

export const metadata = { title: "Categorías" };

export default async function CategoriesPage() {
  const { store } = await requireStore();
  const [cats, sections] = await Promise.all([
    db.category.findMany({ where: { storeId: store.id }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } }),
    db.section.findMany({ where: { storeId: store.id }, orderBy: { sortOrder: "asc" }, include: { _count: { select: { categories: true } } } }),
  ]);
  const adultBtn = (on: boolean) => (on ? "h-8 rounded-[4px] bg-tinta px-2 text-[12.5px] font-bold text-papel" : "h-8 rounded-[4px] border border-filete px-2 text-[12.5px] font-semibold text-tinta-2 hover:border-filete-fuerte");
  return (
    <>
      <PageHeader title="Categorías" description="Ordenan tu tienda y aparecen en el menú, en el orden que elijas acá." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card>
          {cats.length === 0 ? (
            <EmptyState icon={<Tags className="h-6 w-6" />} title="Sin categorías todavía" text="Creá categorías como “Remeras” o “Panadería” para que tus clientes encuentren todo más rápido." />
          ) : (
            <ul className="divide-y divide-filete">
              {cats.map((c, i) => (
                <li key={c.id} className="flex items-center gap-2 px-3 py-2.5 sm:px-4">
                  <form action={renameCategoryAction} className="flex min-w-0 flex-1 items-center gap-2">
                    <input type="hidden" name="id" value={c.id} />
                    <Input name="name" defaultValue={c.name} className="h-10 border-transparent bg-transparent font-semibold hover:border-filete focus:bg-white" aria-label="Nombre" />
                    <button className="hidden rounded-[4px] px-2 py-1 text-[13px] font-semibold text-verde hover:bg-zona sm:block">Guardar</button>
                  </form>
                  <form action={toggleAdultCategoryAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <button
                      aria-pressed={c.ageRestricted}
                      title={c.ageRestricted ? "Solo mayores de 18: tocá para quitar" : "Marcar como solo para mayores de 18"}
                      className={c.ageRestricted ? "h-8 rounded-[4px] bg-tinta px-2 text-[12.5px] font-bold text-papel" : "h-8 rounded-[4px] border border-filete px-2 text-[12.5px] font-semibold text-tinta-2 hover:border-filete-fuerte"}
                    >
                      +18
                    </button>
                  </form>
                  {sections.length ? <SectionSelect categoryId={c.id} value={c.sectionId} sections={sections.map((x) => ({ id: x.id, name: x.name }))} /> : null}
                  <span className="hidden w-24 text-right text-[13px] text-tinta-2 sm:block">{c._count.products} productos</span>
                  <form action={moveCategoryAction} className="flex">
                    <input type="hidden" name="id" value={c.id} />
                    <button name="dir" value="up" disabled={i === 0} className="grid h-9 w-8 place-items-center rounded-[4px] text-tinta-2 hover:bg-papel-2 disabled:opacity-30" aria-label="Subir">
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button name="dir" value="down" disabled={i === cats.length - 1} className="grid h-9 w-8 place-items-center rounded-[4px] text-tinta-2 hover:bg-papel-2 disabled:opacity-30" aria-label="Bajar">
                      <ArrowDown className="h-4 w-4" />
                    </button>
                  </form>
                  <form action={deleteCategoryAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <button className="grid h-9 w-9 place-items-center rounded-[4px] text-tinta-2 hover:bg-bad-soft hover:text-bad" aria-label={`Borrar ${c.name}`} title="Borrar (los productos quedan sin categoría)">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className="flex flex-col gap-6 self-start">
        <Card className="p-5">
          <ActionForm action={createCategoryAction} resetOnSuccess className="flex flex-col gap-3">
            <Field label="Nueva categoría" htmlFor="name">
              <Input id="name" name="name" placeholder="Ej: Remeras" required />
            </Field>
            <SubmitButton>Crear categoría</SubmitButton>
          </ActionForm>
        </Card>
        <Card className="p-5">
          <p className="text-[15px] font-bold">Secciones</p>
          <p className="mt-1 text-[13.5px] text-tinta-2">Agrupan categorías, por ejemplo “Vivero” y “Grow”. Si marcás una sección +18, la tienda pide la edad al entrar a ella.</p>
          {sections.length ? (
            <ul className="mt-4 divide-y divide-filete rounded-[6px] border border-filete">
              {sections.map((x, i) => (
                <li key={x.id} className="flex flex-col gap-2 p-3">
                  <form action={renameSectionAction} className="flex flex-col gap-2">
                    <input type="hidden" name="id" value={x.id} />
                    <Input name="name" defaultValue={x.name} aria-label="Nombre de la sección" className="h-10 font-semibold" />
                    <Input name="description" defaultValue={x.description ?? ""} aria-label="Descripción de la sección" placeholder="Descripción corta (opcional)" className="h-9 text-[13.5px]" />
                    <button className="self-start rounded-[4px] px-2 py-1 text-[13px] font-semibold text-verde hover:bg-zona">Guardar</button>
                  </form>
                  <div className="flex items-center gap-2">
                    <form action={toggleAdultSectionAction}>
                      <input type="hidden" name="id" value={x.id} />
                      <button aria-pressed={x.ageRestricted} title={x.ageRestricted ? "Solo mayores de 18: tocá para quitar" : "Marcar la sección como solo para mayores de 18"} className={adultBtn(x.ageRestricted)}>+18</button>
                    </form>
                    <span className="text-[13px] text-tinta-2">{x._count.categories} {x._count.categories === 1 ? "categoría" : "categorías"}</span>
                    <form action={moveSectionAction} className="ml-auto flex">
                      <input type="hidden" name="id" value={x.id} />
                      <button name="dir" value="up" disabled={i === 0} className="grid h-9 w-8 place-items-center rounded-[4px] text-tinta-2 hover:bg-papel-2 disabled:opacity-30" aria-label={`Subir sección ${x.name}`}>
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button name="dir" value="down" disabled={i === sections.length - 1} className="grid h-9 w-8 place-items-center rounded-[4px] text-tinta-2 hover:bg-papel-2 disabled:opacity-30" aria-label={`Bajar sección ${x.name}`}>
                        <ArrowDown className="h-4 w-4" />
                      </button>
                    </form>
                    <form action={deleteSectionAction}>
                      <input type="hidden" name="id" value={x.id} />
                      <button className="grid h-9 w-9 place-items-center rounded-[4px] text-tinta-2 hover:bg-bad-soft hover:text-bad" aria-label={`Borrar sección ${x.name}`} title="Borrar (las categorías quedan sin sección)">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
          <ActionForm action={createSectionAction} resetOnSuccess className="mt-4 flex flex-col gap-3">
            <Field label="Nueva sección" htmlFor="section-name">
              <Input id="section-name" name="name" placeholder="Ej: Grow" required />
            </Field>
            <SubmitButton>Crear sección</SubmitButton>
          </ActionForm>
        </Card>
        </div>
      </div>
    </>
  );
}
