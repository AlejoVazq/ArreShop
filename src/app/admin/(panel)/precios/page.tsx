import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardHeader, PageHeader } from "@/components/ui";
import { SubmitButton } from "@/components/ui/action-form";
import { FormAviso } from "@/components/ui/avisos";
import { formatDateTime } from "@/lib/utils";
import { undoPricesAction } from "./actions";
import { PriceForm } from "./price-form";

export const metadata = { title: "Cambiar precios" };

export default async function PricesPage() {
  const { store } = await requireStore();
  const [categories, history] = await Promise.all([
    db.category.findMany({ where: { storeId: store.id }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.priceChange.findMany({ where: { storeId: store.id }, orderBy: { createdAt: "desc" }, take: 10, select: { id: true, summary: true, count: true, createdAt: true, undoneAt: true } }),
  ]);
  return (
    <>
      <PageHeader title="Cambiar precios" description="Actualizá muchos precios de una vez. Antes de guardar ves cómo queda cada uno, y después lo podés deshacer." />
      <div className="flex flex-col gap-6">
        <PriceForm categories={categories} />
        {history.length ? (
          <Card>
            <CardHeader title="Últimos cambios" />
            <ul className="divide-y divide-borde">
              {history.map((h) => (
                <li key={h.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <span>
                    <span className="block font-semibold">{h.summary}</span>
                    <span className="text-[14px] text-texto-2">{h.count} {h.count === 1 ? "precio" : "precios"} · {formatDateTime(h.createdAt)}</span>
                  </span>
                  {h.undoneAt ? <span className="text-[14px] text-texto-2">Deshecho</span> : (
                    <FormAviso action={undoPricesAction} aviso="Listo, volvieron los precios de antes">
                      <input type="hidden" name="id" value={h.id} />
                      <SubmitButton variant="secondary" pendingText="Deshaciendo…">Deshacer</SubmitButton>
                    </FormAviso>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>
    </>
  );
}
