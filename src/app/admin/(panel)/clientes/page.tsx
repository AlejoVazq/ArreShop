import { MessageCircle, Search, Users } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Card, EmptyState, Input, PageHeader } from "@/components/ui";
import { formatDate, waLink } from "@/lib/utils";

export const metadata = { title: "Clientes" };

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { store } = await requireStore();
  const q = (await searchParams).q?.trim() || "";
  const customers = await db.customer.findMany({
    where: {
      storeId: store.id,
      ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" as const } }, { email: { contains: q, mode: "insensitive" as const } }, { phone: { contains: q } }] } : {}),
    },
    include: { orders: { where: { paymentStatus: "APPROVED", status: { not: "CANCELED" } }, select: { total: true, createdAt: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <>
      <PageHeader title="Clientes" description="Todas las personas que te compraron. Se agregan solos con cada pedido." />
      <Card>
        <form className="border-b border-line p-3">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input name="q" defaultValue={q} placeholder="Buscar por nombre, email o teléfono" className="pl-9" />
          </div>
        </form>
        {customers.length === 0 ? (
          <EmptyState icon={<Users className="h-6 w-6" />} title={q ? "Sin resultados" : "Todavía no tenés clientes"} text={q ? "Probá con otra búsqueda." : "Con tu primera venta, el cliente aparece acá con su historial."} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[14.5px]">
              <thead className="text-left text-[13px] text-muted">
                <tr className="border-b border-line">
                  <th className="px-4 py-2.5 font-semibold">Cliente</th>
                  <th className="px-4 py-2.5 font-semibold">Compras</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Total gastado</th>
                  <th className="px-4 py-2.5 font-semibold">Última compra</th>
                  <th />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {customers.map((c) => {
                  const total = c.orders.reduce((s, o) => s + o.total, 0);
                  const last = c.orders.map((o) => o.createdAt).sort((a, b) => b.getTime() - a.getTime())[0];
                  const wa = waLink(c.phone, `Hola ${c.name.split(" ")[0]}! Te escribimos de ${store.name}.`);
                  return (
                    <tr key={c.id}>
                      <td className="px-4 py-3">
                        <span className="block font-semibold">{c.name}</span>
                        <span className="text-[13px] text-muted">{c.email}</span>
                      </td>
                      <td className="tabular px-4 py-3">{c.orders.length}</td>
                      <td className="tabular px-4 py-3 text-right font-semibold">{formatARS(total)}</td>
                      <td className="px-4 py-3 text-muted">{last ? formatDate(last) : "—"}</td>
                      <td className="px-4 py-3 text-right">
                        {wa ? (
                          <a href={wa} target="_blank" className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-ok hover:bg-ok-soft">
                            <MessageCircle className="h-4 w-4" /> WhatsApp
                          </a>
                        ) : null}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
