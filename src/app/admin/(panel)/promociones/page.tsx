import { ArrowDown, ArrowUp, BadgePercent, Trash2 } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Card, CardHeader, EmptyState, Field, Input, PageHeader } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { CheckList } from "@/components/admin/check-list";
import { promoLabel } from "@/lib/domain/promotions";
import { formatDate } from "@/lib/utils";
import { createPromotionAction, deletePromotionAction, movePromotionAction, togglePromotionAction } from "./actions";
import { PromoTypeFields } from "./type-fields";

export const metadata = { title: "Promociones" };

export default async function PromotionsPage() {
  const { store } = await requireStore();
  const [promos, categories, products] = await Promise.all([
    db.promotion.findMany({ where: { storeId: store.id }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
    db.category.findMany({ where: { storeId: store.id }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.product.findMany({ where: { storeId: store.id, kind: "SIMPLE" }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  const now = new Date();
  const scope = (p: (typeof promos)[number]) => {
    const cats = categories.filter((c) => p.categoryIds.includes(c.id)).map((c) => c.name);
    const n = products.filter((x) => p.productIds.includes(x.id)).length;
    return [...cats, n ? `${n} ${n === 1 ? "producto elegido" : "productos elegidos"}` : null].filter(Boolean).join(", ") || "No alcanza a ningún producto: borrala y creala de nuevo";
  };
  return (
    <>
      <PageHeader title="Promociones" description="“2x1”, “3x2” o “3 por $X”. Se descuentan solas en el carrito y se ven en los productos que entran." />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card className="self-start">
          {promos.length === 0 ? (
            <EmptyState icon={<BadgePercent className="h-6 w-6" />} title="No tenés promociones" text="Un 2x1 en una categoría o un “3 por $X” en tus básicos ayuda a que se lleven más de uno." />
          ) : (
            <>
              <ul className="divide-y divide-filete">
                {promos.map((p, i) => {
                  const expired = !!p.endsAt && p.endsAt < now;
                  return (
                    <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5">
                      <span className="tabular rounded-[4px] bg-tinta px-2.5 py-1 text-[15px] font-bold text-papel">{promoLabel(p)}</span>
                      <span className="min-w-0 flex-1 basis-48">
                        <span className="block font-semibold">{p.name}</span>
                        <span className="text-[13px] text-tinta-2">{scope(p)}{p.endsAt ? ` · ${expired ? "terminó" : "termina"} el ${formatDate(p.endsAt)}` : ""}</span>
                      </span>
                      {expired ? <Badge tone="bad">Vencida</Badge> : p.active ? <Badge tone="ok">Activa</Badge> : <Badge>Pausada</Badge>}
                      <span className="flex items-center">
                        <form action={movePromotionAction} className="flex">
                          <input type="hidden" name="id" value={p.id} />
                          <button name="dir" value="up" disabled={i === 0} className="grid h-10 w-9 place-items-center rounded-[4px] text-tinta-2 hover:bg-papel-2 disabled:opacity-30" aria-label={`Subir ${p.name}`}><ArrowUp className="h-4 w-4" /></button>
                          <button name="dir" value="down" disabled={i === promos.length - 1} className="grid h-10 w-9 place-items-center rounded-[4px] text-tinta-2 hover:bg-papel-2 disabled:opacity-30" aria-label={`Bajar ${p.name}`}><ArrowDown className="h-4 w-4" /></button>
                        </form>
                        <form action={togglePromotionAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <button className="h-10 rounded-[4px] px-2.5 text-[13.5px] font-semibold text-verde hover:bg-zona">{p.active ? "Pausar" : "Activar"}</button>
                        </form>
                        <form action={deletePromotionAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <button className="grid h-10 w-10 place-items-center rounded-[4px] text-tinta-2 hover:bg-bad-soft hover:text-bad" aria-label={`Borrar ${p.name}`}><Trash2 className="h-4 w-4" /></button>
                        </form>
                      </span>
                    </li>
                  );
                })}
              </ul>
              <p className="border-t border-filete px-4 py-3 text-[13.5px] text-tinta-2">Si un producto entra en dos promos, se aplica la que está más arriba. Las promos no se suman con cupones: al cliente le queda lo que más le conviene. El descuento por transferencia sí se suma.</p>
            </>
          )}
        </Card>
        <Card className="self-start">
          <CardHeader title="Nueva promoción" />
          <ActionForm action={createPromotionAction} resetOnSuccess className="flex flex-col gap-4 p-5">
            <PromoTypeFields />
            <Field label="Nombre" htmlFor="name" hint="Lo ven tus clientes. Ej: 2x1 en remeras.">
              <Input id="name" name="name" required maxLength={60} placeholder="2x1 en remeras" />
            </Field>
            <CheckList key={`c${promos.length}`} name="categoryIds" label="Categorías que entran" items={categories} empty="Todavía no tenés categorías." />
            <CheckList key={`p${promos.length}`} name="productIds" label="Productos sueltos (opcional)" items={products} empty="Todavía no tenés productos." />
            <Field label="Termina el (opcional)" htmlFor="ends">
              <Input id="ends" name="ends" type="date" />
            </Field>
            <SubmitButton>Crear promoción</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
