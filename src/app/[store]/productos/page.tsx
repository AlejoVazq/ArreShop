import Link from "next/link";
import { notFound } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { getPublicStore, productCardInclude } from "@/lib/store-public";
import { ProductCard } from "@/components/store/product-card";
import { cn } from "@/lib/utils";
import { pickKey } from "@/lib/domain/guards";

const SORTS = { nuevos: { createdAt: "desc" }, "menor-precio": { price: "asc" }, "mayor-precio": { price: "desc" }, az: { name: "asc" } } as const;

export async function generateMetadata() {
  return { title: "Productos" };
}

export default async function Catalog({ params, searchParams }: { params: Promise<{ store: string }>; searchParams: Promise<{ q?: string; cat?: string; orden?: string }> }) {
  const { store: slug } = await params;
  const sp = await searchParams;
  const s = await getPublicStore(slug);
  if (!s || s.status !== "ACTIVE") notFound();
  const cat = s.categories.find((c) => c.slug === sp.cat);
  const q = sp.q?.trim();
  const sortKey = pickKey(SORTS, sp.orden, "nuevos");
  const where: Prisma.ProductWhereInput = {
    storeId: s.id, published: true,
    ...(cat ? { categoryId: cat.id } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] } : {}),
  };
  const products = await db.product.findMany({ where, include: productCardInclude, orderBy: SORTS[sortKey] as Prisma.ProductOrderByWithRelationInput });
  const qs = (o: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    const m = { q, cat: sp.cat, orden: sp.orden, ...o };
    Object.entries(m).forEach(([k, v]) => v && u.set(k, v));
    const str = u.toString();
    return `/${s.slug}/productos${str ? `?${str}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-[30px] font-bold tracking-[-0.02em]">{q ? `Resultados para “${q}”` : cat ? cat.name : "Todos los productos"}</h1>
      <p className="mt-1 text-black/55">{products.length} {products.length === 1 ? "producto" : "productos"}</p>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <div className="-mx-4 flex flex-1 gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link href={qs({ cat: undefined })} className={cn("whitespace-nowrap rounded-full border px-4 py-2 text-[14px] font-semibold", !cat ? "border-transparent bg-[var(--brand)] text-[var(--brand-contrast)]" : "border-black/12 hover:border-black/30")}>
            Todo
          </Link>
          {s.categories.map((c) => (
            <Link key={c.id} href={qs({ cat: c.slug })} className={cn("whitespace-nowrap rounded-full border px-4 py-2 text-[14px] font-semibold", cat?.id === c.id ? "border-transparent bg-[var(--brand)] text-[var(--brand-contrast)]" : "border-black/12 hover:border-black/30")}>
              {c.name}
            </Link>
          ))}
        </div>
        <form className="flex items-center gap-2">
          {q ? <input type="hidden" name="q" value={q} /> : null}
          {sp.cat ? <input type="hidden" name="cat" value={sp.cat} /> : null}
          <label htmlFor="orden" className="text-[14px] text-black/55">Ordenar</label>
          <select id="orden" name="orden" defaultValue={sortKey} className="h-10 rounded-lg border border-black/15 bg-white px-2 text-[14px]">
            <option value="nuevos">Más nuevos</option>
            <option value="menor-precio">Menor precio</option>
            <option value="mayor-precio">Mayor precio</option>
            <option value="az">A–Z</option>
          </select>
          <button className="h-10 rounded-lg bg-black/5 px-3 text-[14px] font-semibold hover:bg-black/10">Aplicar</button>
        </form>
      </div>
      {products.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} storeSlug={s.slug} p={p} />)}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl bg-[#f4f2ee] p-10 text-center">
          <p className="text-[17px] font-semibold">No encontramos productos</p>
          <Link href={`/${s.slug}/productos`} className="mt-2 inline-block font-semibold underline">Ver todos</Link>
        </div>
      )}
    </div>
  );
}
