import Link from "next/link";
import { Copy, Eye, EyeOff, Package, Plus, Search } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Badge, Button, Card, EmptyState, Input, LinkButton, PageHeader, Select, Table, Td, Th } from "@/components/ui";
import { AvisoAlLlegar, FormAviso } from "@/components/ui/avisos";
import { ProductThumb } from "@/components/product-thumb";
import { duplicateProductAction, togglePublishedAction } from "./actions";

export const metadata = { title: "Productos" };

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string; guardado?: string }> }) {
  const { store } = await requireStore();
  const sp = await searchParams;
  const q = sp.q?.trim() || "";
  const [products, categories, total] = await Promise.all([
    db.product.findMany({
      where: {
        storeId: store.id,
        ...(q ? { name: { contains: q, mode: "insensitive" as const } } : {}),
        ...(sp.cat ? { categoryId: sp.cat } : {}),
      },
      include: { images: { orderBy: { sortOrder: "asc" }, take: 1 }, variants: true, category: true },
      orderBy: { createdAt: "desc" },
    }),
    db.category.findMany({ where: { storeId: store.id }, orderBy: { sortOrder: "asc" } }),
    db.product.count({ where: { storeId: store.id } }),
  ]);
  const max = store.subscription?.plan.maxProducts;
  const rows = products.map((p) => {
    const tracked = p.variants.filter((v) => v.stock !== null);
    const stock = tracked.length === p.variants.length ? tracked.reduce((s, v) => s + (v.stock ?? 0), 0) : null;
    return { p, stock };
  });

  return (
    <>
      <PageHeader
        title="Productos"
        description={max ? `${total} de ${max} productos de tu plan.` : `${total} productos.`}
        actions={
          <>
            <LinkButton href="/admin/precios" variant="secondary">Cambiar precios</LinkButton>
            <LinkButton href="/admin/productos/nuevo"><Plus className="h-4 w-4" /> Nuevo producto</LinkButton>
          </>
        }
      />
      {sp.guardado ? <AvisoAlLlegar>Producto guardado</AvisoAlLlegar> : null}
      <Card>
        <form className="flex flex-wrap gap-2 border-b border-borde p-3">
          <div className="relative min-w-52 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-texto-2" />
            <Input name="q" defaultValue={q} placeholder="Buscar por nombre" className="pl-9" />
          </div>
          <Select name="cat" defaultValue={sp.cat ?? ""} className="w-auto min-w-44" aria-label="Filtrar por categoría">
            <option value="">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Button variant="secondary">Filtrar</Button>
        </form>
        {products.length === 0 ? (
          q || sp.cat ? (
            <EmptyState title="No encontramos productos" text="Probá con otra búsqueda o sacá los filtros." action={<LinkButton href="/admin/productos" variant="secondary">Ver todos</LinkButton>} />
          ) : (
            <EmptyState
              icon={<Package className="h-6 w-6" />}
              title="Cargá tu primer producto"
              text="Con una foto, un nombre y un precio ya alcanza. Lo demás lo completás cuando quieras."
              action={<LinkButton href="/admin/productos/nuevo"><Plus className="h-4 w-4" /> Nuevo producto</LinkButton>}
            />
          )
        ) : (
          <>
            <ul className="divide-y divide-borde md:hidden">
              {rows.map(({ p, stock }) => (
                <li key={p.id} className="flex items-center gap-3 px-3 py-3">
                  <Link href={`/admin/productos/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <ProductThumb url={p.images[0]?.url} name={p.name} className="w-14 shrink-0" rounded="rounded-lg" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{p.name}</span>
                      <span className="tabular block text-[14px] font-semibold">{formatARS(p.price)}</span>
                      <span className="flex flex-wrap items-center gap-x-2 text-[12.5px] text-texto-2">
                        <StockLabel stock={stock} />
                        {!p.published ? <Badge tone="bad">Oculto</Badge> : null}
                      </span>
                    </span>
                  </Link>
                  <Actions id={p.id} published={p.published} />
                </li>
              ))}
            </ul>
            <div className="hidden px-5 pb-2 md:block">
              <Table>
                <thead>
                  <tr>
                    <Th>Producto</Th>
                    <Th>Categoría</Th>
                    <Th numeric>Stock</Th>
                    <Th numeric>Precio</Th>
                    <Th className="w-24"><span className="sr-only">Acciones</span></Th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(({ p, stock }) => (
                    <tr key={p.id} className="hover:bg-fondo">
                      <Td className="py-2">
                        <Link href={`/admin/productos/${p.id}`} className="flex items-center gap-3">
                          <ProductThumb url={p.images[0]?.url} name={p.name} className="w-11 shrink-0" rounded="rounded-lg" />
                          <span className="min-w-0">
                            <span className="line-clamp-2 font-semibold hover:underline">{p.name}</span>
                            {p.variants.length > 1 ? <span className="text-[13px] text-texto-2">{p.variants.length} variantes</span> : null}
                          </span>
                        </Link>
                      </Td>
                      <Td className="text-texto-2">{p.category?.name ?? "Sin categoría"}</Td>
                      <Td numeric><StockLabel stock={stock} /></Td>
                      <Td numeric className="font-semibold">{formatARS(p.price)}</Td>
                      <Td className="py-1.5"><Actions id={p.id} published={p.published} withDuplicate /></Td>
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

function StockLabel({ stock }: { stock: number | null }) {
  if (stock === null) return <span className="text-[13px] text-texto-2">Sin control</span>;
  if (stock <= 0) return <Badge tone="bad">Sin stock</Badge>;
  return <span className="tabular text-[14px]">{stock} u.</span>;
}

function Actions({ id, published, withDuplicate }: { id: string; published: boolean; withDuplicate?: boolean }) {
  return (
    <span className="flex justify-end">
      <FormAviso action={togglePublishedAction} aviso={published ? "Oculto: ya no se ve en tu tienda" : "Ya se ve en tu tienda"}>
        <input type="hidden" name="id" value={id} />
        <button
          className="grid h-11 w-11 place-items-center rounded-lg text-texto-2 hover:bg-fondo hover:text-texto"
          aria-label={published ? "Ocultar de la tienda" : "Mostrar en la tienda"}
          title={published ? "Visible · tocá para ocultar" : "Oculto · tocá para mostrar"}
        >
          {published ? <Eye className="h-[18px] w-[18px]" /> : <EyeOff className="h-[18px] w-[18px] text-bad" />}
        </button>
      </FormAviso>
      {withDuplicate ? (
        <FormAviso action={duplicateProductAction} aviso="Copia creada, queda oculta hasta que la edites">
          <input type="hidden" name="id" value={id} />
          <button className="grid h-11 w-11 place-items-center rounded-lg text-texto-2 hover:bg-fondo hover:text-texto" aria-label="Duplicar" title="Duplicar">
            <Copy className="h-[18px] w-[18px]" />
          </button>
        </FormAviso>
      ) : null}
    </span>
  );
}
