import Link from "next/link";
import { Ruler, Trash2 } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Card, CardHeader, EmptyState, LinkButton, PageHeader } from "@/components/ui";
import { chartRows } from "@/lib/domain/size-chart";
import { cn } from "@/lib/utils";
import { deleteChartAction } from "./actions";
import { ChartEditor } from "./chart-editor";

export const metadata = { title: "Guías de talles" };

export default async function SizeChartsPage({ searchParams }: { searchParams: Promise<{ guia?: string }> }) {
  const { store } = await requireStore();
  const { guia } = await searchParams;
  const [charts, categories] = await Promise.all([
    db.sizeChart.findMany({ where: { storeId: store.id }, orderBy: { name: "asc" }, include: { categories: { select: { id: true, name: true } }, _count: { select: { products: true } } } }),
    db.category.findMany({ where: { storeId: store.id }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  const current = charts.find((c) => c.id === guia);
  return (
    <>
      <PageHeader title="Guías de talles" description="Una tabla de medidas por tipo de prenda. Aparece al lado del talle en cada producto de las categorías que elijas." actions={current ? <LinkButton variant="secondary" href="/admin/talles">Nueva guía</LinkButton> : undefined} />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Card className="self-start">
          {charts.length ? (
            <ul className="divide-y divide-borde">
              {charts.map((c) => (
                <li key={c.id} className={cn("flex items-center gap-2 pr-2", c.id === current?.id && "bg-accion-suave")}>
                  <Link href={`/admin/talles?guia=${c.id}`} aria-current={c.id === current?.id ? "page" : undefined} className="min-w-0 flex-1 px-4 py-3 hover:underline">
                    <span className="block font-semibold">{c.name}</span>
                    <span className="text-[13px] text-texto-2">
                      {[...c.categories.map((x) => x.name), c._count.products ? `${c._count.products} ${c._count.products === 1 ? "producto" : "productos"}` : null].filter(Boolean).join(", ") || "Sin asignar"}
                    </span>
                  </Link>
                  <form action={deleteChartAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <button className="grid h-10 w-10 place-items-center rounded-lg text-texto-2 hover:bg-bad-soft hover:text-bad" aria-label={`Borrar ${c.name}`}><Trash2 className="h-4 w-4" /></button>
                  </form>
                </li>
              ))}
            </ul>
          ) : <EmptyState icon={<Ruler className="h-6 w-6" />} title="Sin guías todavía" text="Con las medidas a la vista hay menos dudas y menos cambios." />}
        </Card>
        <Card className="min-w-0 self-start">
          <CardHeader title={current ? `Editar “${current.name}”` : "Nueva guía"} />
          <ChartEditor
            key={current?.id ?? `nueva-${charts.length}`}
            categories={categories}
            initial={current ? { id: current.id, name: current.name, note: current.note ?? "", columns: current.columns, rows: chartRows(current.rows), categoryIds: current.categories.map((c) => c.id) } : null}
          />
        </Card>
      </div>
    </>
  );
}
