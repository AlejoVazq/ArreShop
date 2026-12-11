import { MessageCircle, Search, Users } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Card, EmptyState, Input, PageHeader, Table, Td, Th } from "@/components/ui";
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
  const rows = customers.map((c) => ({
    c,
    total: c.orders.reduce((s, o) => s + o.total, 0),
    last: c.orders.map((o) => o.createdAt).sort((a, b) => b.getTime() - a.getTime())[0],
    wa: waLink(c.phone, `Hola ${c.name.split(" ")[0]}! Te escribimos de ${store.name}.`),
  }));
  return (
    <>
      <PageHeader title="Clientes" description="Todas las personas que te compraron. Se agregan solos con cada pedido." />
      <Card>
        <form className="border-b border-filete p-3">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-2" />
            <Input name="q" defaultValue={q} placeholder="Buscar por nombre, email o teléfono" className="pl-9" />
          </div>
        </form>
        {customers.length === 0 ? (
          <EmptyState icon={<Users className="h-6 w-6" />} title={q ? "Sin resultados" : "Todavía no tenés clientes"} text={q ? "Probá con otra búsqueda." : "Con tu primera venta, el cliente aparece acá con su historial."} />
        ) : (
          <>
            <ul className="divide-y divide-filete md:hidden">
              {rows.map(({ c, total, last, wa }) => (
                <li key={c.id} className="flex items-center gap-3 px-4 py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{c.name}</span>
                    <span className="block truncate text-[13px] text-tinta-2">{c.email}</span>
                    <span className="tabular mt-1 block text-[13px]">
                      {c.orders.length} {c.orders.length === 1 ? "compra" : "compras"} · <b>{formatARS(total)}</b>{last ? <span className="text-tinta-2"> · última {formatDate(last)}</span> : null}
                    </span>
                  </span>
                  {wa ? (
                    <a href={wa} target="_blank" rel="noreferrer" aria-label={`Escribir a ${c.name} por WhatsApp`} className="grid h-11 w-11 shrink-0 place-items-center rounded-[4px] text-ok hover:bg-ok-soft">
                      <MessageCircle className="h-5 w-5" />
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
            <div className="hidden px-5 pb-2 md:block">
              <Table>
                <thead>
                  <tr>
                    <Th>Cliente</Th>
                    <Th numeric>Compras</Th>
                    <Th numeric>Total gastado</Th>
                    <Th>Última compra</Th>
                    <Th><span className="sr-only">Contacto</span></Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ c, total, last, wa }) => (
                    <tr key={c.id}>
                      <Td>
                        <span className="block font-semibold">{c.name}</span>
                        <span className="text-[13px] text-tinta-2">{c.email}</span>
                      </Td>
                      <Td numeric>{c.orders.length}</Td>
                      <Td numeric className="font-semibold">{formatARS(total)}</Td>
                      <Td className="text-tinta-2">{last ? formatDate(last) : "—"}</Td>
                      <Td className="text-right">
                        {wa ? (
                          <a href={wa} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center gap-1.5 rounded-[4px] px-2.5 text-[13px] font-semibold text-ok hover:bg-ok-soft">
                            <MessageCircle className="h-4 w-4" /> WhatsApp
                          </a>
                        ) : null}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </>
        )}
      </Card>
    </>
  );
}
