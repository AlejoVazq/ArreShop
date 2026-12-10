import Link from "next/link";
import { Copy, Eye, EyeOff, Package, Plus, Search } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatARS } from "@/lib/domain/money";
import { Badge, Card, EmptyState, Input, LinkButton, PageHeader, Select } from "@/components/ui";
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

  return (
    <>
      <PageHeader
        title="Productos"
        description={max ? `${total} de ${max} productos de tu plan.` : `${total} productos.`}
        actions={
          <LinkButton href="/admin/productos/nuevo">
            <Plus className="h-4 w-4" /> Nuevo producto
          </LinkButton>
        }
      />
      {sp.guardado ? (
        <div role="status" className="mb-4 rounded-[10px] bg-ok-soft px-4 py-3 text-[14.5px] font-semibold text-ok">
          Producto guardado.{" "}
          <Link href={`/admin/productos/${sp.guardado}`} className="underline">
            Volver a editarlo
          </Link>
        </div>
      ) : null}
      <Card>
        <form className="flex flex-wrap gap-2 border-b border-line p-3">
          <div className="relative min-w-52 flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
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
          <button className="h-11 rounded-[10px] bg-paper-2 px-4 font-semibold hover:bg-line">Filtrar</button>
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
          <ul className="divide-y divide-line">
            {products.map((p) => {
              const tracked = p.variants.filter((v) => v.stock !== null);
              const stock = tracked.length === p.variants.length ? tracked.reduce((s, v) => s + (v.stock ?? 0), 0) : null;
              return (
                <li key={p.id} className="flex items-center gap-3 px-3 py-3 sm:px-4">
                  <Link href={`/admin/productos/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <ProductThumb url={p.images[0]?.url} name={p.name} className="w-14 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold hover:underline">{p.name}</span>
                      <span className="flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
                        {p.category?.name ?? "Sin categoría"}
                        {p.variants.length > 1 ? <span>· {p.variants.length} variantes</span> : null}
                      </span>
                    </span>
                  </Link>
                  <span className="hidden w-28 text-right sm:block">
                    {stock === null ? (
                      <span className="text-[13px] text-muted">Sin control</span>
                    ) : stock === 0 ? (
                      <Badge tone="bad">Sin stock</Badge>
                    ) : (
                      <span className="tabular text-[14px]">{stock} u.</span>
                    )}
                  </span>
                  <span className="tabular w-24 text-right font-semibold">{formatARS(p.price)}</span>
                  <form action={togglePublishedAction}>
                    <input type="hidden" name="id" value={p.id} />
                    <button
                      className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-paper-2 hover:text-char"
                      aria-label={p.published ? "Ocultar de la tienda" : "Mostrar en la tienda"}
                      title={p.published ? "Visible · tocá para ocultar" : "Oculto · tocá para mostrar"}
                    >
                      {p.published ? <Eye className="h-[18px] w-[18px]" /> : <EyeOff className="h-[18px] w-[18px] text-bad" />}
                    </button>
                  </form>
                  <form action={duplicateProductAction} className="hidden sm:block">
                    <input type="hidden" name="id" value={p.id} />
                    <button className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-paper-2 hover:text-char" aria-label="Duplicar" title="Duplicar">
                      <Copy className="h-[18px] w-[18px]" />
                    </button>
                  </form>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </>
  );
}
