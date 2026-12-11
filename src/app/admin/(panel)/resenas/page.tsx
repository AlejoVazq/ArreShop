import Link from "next/link";
import { MessageSquareText, Star } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { Badge, Card, CardHeader, EmptyState, PageHeader, Toggle } from "@/components/ui";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { PlanNotice } from "@/components/admin/plan-notice";
import { cn, formatDate } from "@/lib/utils";
import { saveReviewSettingsAction, setReviewStatusAction } from "./actions";

export const metadata = { title: "Reseñas" };
export const dynamic = "force-dynamic";

const TABS = [
  { id: "PENDING", label: "Para revisar" },
  { id: "PUBLISHED", label: "Publicadas" },
  { id: "HIDDEN", label: "Ocultas" },
] as const;

export default async function ReviewsAdminPage({ searchParams }: { searchParams: Promise<{ ver?: string }> }) {
  const { store } = await requireStore();
  const { ver } = await searchParams;
  const tab = TABS.find((t) => t.id === ver)?.id ?? "PENDING";
  const [reviews, counts] = await Promise.all([
    db.review.findMany({ where: { storeId: store.id, status: tab }, orderBy: { createdAt: "desc" }, take: 100, include: { product: { select: { name: true, id: true } }, order: { select: { number: true, id: true } } } }),
    db.review.groupBy({ by: ["status"], where: { storeId: store.id }, _count: true }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count ?? 0;
  return (
    <>
      <PageHeader title="Reseñas" description="A los 3 días de entregado un pedido, le pedimos al comprador que opine. Vos decidís qué se publica." />
      <PlanNotice store={store} feature="reviews" />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="self-start">
          <nav className="flex gap-1 border-b border-filete px-3 pt-2" aria-label="Estado">
            {TABS.map((t) => (
              <Link key={t.id} href={`/admin/resenas?ver=${t.id}`} aria-current={tab === t.id ? "page" : undefined}
                className={cn("-mb-px border-b-2 px-3 py-2.5 text-[14px] font-semibold", tab === t.id ? "border-verde text-tinta" : "border-transparent text-tinta-2 hover:text-tinta")}>
                {t.label} <span className="tabular text-tinta-2">{count(t.id)}</span>
              </Link>
            ))}
          </nav>
          {reviews.length === 0 ? (
            <EmptyState icon={<MessageSquareText className="h-6 w-6" />} title={tab === "PENDING" ? "No hay reseñas para revisar" : "No hay reseñas acá"} text={store.reviewsEnabled ? "Cuando un comprador opine, la vas a ver acá." : "Activá las reseñas para empezar a pedir opiniones."} />
          ) : (
            <ul className="divide-y divide-filete">
              {reviews.map((r) => (
                <li key={r.id} className="flex flex-col gap-2 px-4 py-4">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="inline-flex gap-0.5 text-tinta" aria-label={`${r.rating} de 5 estrellas`}>
                      {[1, 2, 3, 4, 5].map((i) => <Star key={i} className="h-4 w-4" strokeWidth={1.5} fill={i <= r.rating ? "currentColor" : "none"} aria-hidden />)}
                    </span>
                    <span className="font-semibold">{r.authorName}</span>
                    <span className="text-[13px] text-tinta-2">{formatDate(r.createdAt)}</span>
                    {r.status === "PUBLISHED" ? <Badge tone="ok">Publicada</Badge> : r.status === "HIDDEN" ? <Badge>Oculta</Badge> : null}
                  </div>
                  <p className="text-[13.5px] text-tinta-2">
                    <Link href={`/admin/productos/${r.product.id}`} className="font-semibold text-tinta hover:underline">{r.product.name}</Link> · <Link href={`/admin/pedidos/${r.order.id}`} className="hover:underline">pedido #{r.order.number}</Link>
                  </p>
                  {r.text ? <p className="max-w-[68ch] text-[15px] leading-relaxed">{r.text}</p> : null}
                  <div className="flex gap-2 pt-1">
                    {r.status !== "PUBLISHED" ? (
                      <form action={setReviewStatusAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="PUBLISHED" />
                        <button className="h-9 rounded-[4px] bg-verde px-3 text-[13px] font-semibold text-white hover:bg-verde-osc">Publicar</button></form>
                    ) : null}
                    {r.status !== "HIDDEN" ? (
                      <form action={setReviewStatusAction}><input type="hidden" name="id" value={r.id} /><input type="hidden" name="status" value="HIDDEN" />
                        <button className="h-9 rounded-[4px] border border-filete px-3 text-[13px] font-semibold hover:border-tinta">Ocultar</button></form>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card className="self-start">
          <CardHeader title="Configuración" />
          <ActionForm action={saveReviewSettingsAction} className="flex flex-col gap-4 px-5 pb-5">
            <Toggle name="enabled" defaultChecked={store.reviewsEnabled} label="Pedir opiniones" hint="Un email por pedido, 3 días después de entregado." />
            <Toggle name="autoPublish" defaultChecked={store.reviewsAutoPublish} label="Publicar sin revisar" hint="Si está apagado, cada opinión espera tu aprobación." />
            <SubmitButton>Guardar</SubmitButton>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
