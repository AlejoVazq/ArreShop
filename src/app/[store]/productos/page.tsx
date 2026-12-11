import Link from "next/link";
import { notFound } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { getPublicStore, productCardInclude } from "@/lib/store-public";
import { ProductCard } from "@/components/store/product-card";
import { SortSelect } from "@/components/store/sort-select";
import { outlineBtn, wrap } from "@/components/store/styles";
import { cn } from "@/lib/utils";
import { pickKey } from "@/lib/domain/guards";
import { getVertical } from "@/lib/verticals";
import { activeFilters } from "@/lib/catalog-filters";
import { filterFieldsFor } from "@/lib/catalog-view";
import { AdultGate } from "@/components/store/adult";
import { storeLocked } from "@/lib/adult-consent-server";

const SORTS = { nuevos: { createdAt: "desc" }, "menor-precio": { price: "asc" }, "mayor-precio": { price: "desc" }, az: { name: "asc" } } as const;
const PAGE = 24;
const MAX_SHOWN = 480;

export async function generateMetadata() {
  return { title: "Productos" };
}

export default async function Catalog({ params, searchParams }: { params: Promise<{ store: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { store: slug } = await params;
  const sp = await searchParams;
  const s = await getPublicStore(slug);
  if (!s || s.status !== "ACTIVE") notFound();
  if (await storeLocked(s)) return null; // el layout muestra el aviso +18
  const one = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const cat = s.categories.find((c) => c.slug === one("cat"));
  const sec = cat ? undefined : s.sections.find((x) => x.slug === one("seccion"));
  const catSection = cat?.sectionId ? s.sections.find((x) => x.id === cat.sectionId) : undefined;
  // Con ?seccion= se ven sus categorías; al elegir una categoría de una sección, los chips siguen siendo los de esa sección.
  const shownSection = sec ?? catSection;
  const chipCats = shownSection ? s.categories.filter((c) => c.sectionId === shownSection.id) : s.categories;
  const gated = !!(cat?.ageRestricted || shownSection?.ageRestricted);
  const q = one("q")?.trim();
  const sortKey = pickKey(SORTS, one("orden"), "nuevos");
  const shown = Math.min(MAX_SHOWN, Math.max(PAGE, Math.ceil((Number(one("n")) || PAGE) / PAGE) * PAGE));
  const vertical = getVertical(s.vertical);
  const filters = activeFilters(vertical, sp);
  const allFilterFields = vertical.attributeFields.filter((f) => f.type !== "text" && f.filterable);
  const viewWhere: Prisma.ProductWhereInput = {
    storeId: s.id, published: true,
    ...(cat ? { categoryId: cat.id } : sec ? { category: { sectionId: sec.id } } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] } : {}),
  };
  const where: Prisma.ProductWhereInput = {
    ...viewWhere,
    ...(filters.length ? { AND: filters.map((f) => ({ attributes: { path: [f.key], equals: f.value } })) } : {}),
  };
  const [products, total, filterFields] = await Promise.all([
    db.product.findMany({ where, include: productCardInclude, orderBy: [SORTS[sortKey] as Prisma.ProductOrderByWithRelationInput, { id: "asc" }], take: shown }),
    db.product.count({ where }),
    filterFieldsFor(allFilterFields, viewWhere, filters),
  ]);
  const qs = (o: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    const m: Record<string, string | undefined> = { q, cat: one("cat"), seccion: sec ? sec.slug : undefined, orden: one("orden"), ...Object.fromEntries(filters.map((f) => [f.key, f.value === true ? "si" : String(f.value)])), ...o };
    Object.entries(m).forEach(([k, v]) => v && u.set(k, v));
    const str = u.toString();
    return `/${s.slug}/productos${str ? `?${str}` : ""}`;
  };
  const transferPct = s.transferEnabled ? s.transferDiscount : 0;
  const chip = (on: boolean) =>
    cn("inline-flex h-10 items-center whitespace-nowrap rounded-[6px] border px-3.5 text-[14px] font-semibold transition-colors",
      on ? "border-transparent bg-[var(--brand)] text-[var(--brand-contrast)] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" : "border-t-line hover:border-t-ink");

  const grid = (
    <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => <ProductCard key={p.id} storeSlug={s.slug} p={p} transferPct={transferPct} />)}
    </div>
  );

  return (
    <div className={cn(wrap, "py-8 sm:py-10")}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-t-line pb-4">
        <div className="min-w-0">
          <h1 className="break-words text-[28px] font-bold leading-tight tracking-[-0.02em] sm:text-[34px]">
            {q ? `Resultados para “${q}”` : cat ? cat.name : sec ? sec.name : "Todos los productos"}
          </h1>
          <p className="tabular mt-1 text-[14.5px] text-t-ink-2">{total} {total === 1 ? "producto" : "productos"}</p>
        </div>
        <SortSelect value={sortKey} hrefs={Object.fromEntries(Object.keys(SORTS).map((k) => [k, qs({ orden: k === "nuevos" ? undefined : k, n: undefined })]))} />
      </div>

      {chipCats.length ? (
        <nav aria-label="Filtrar por categoría" className="sin-barra -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link href={qs({ cat: undefined, seccion: shownSection?.slug, n: undefined })} className={chip(!cat)} aria-current={!cat ? "page" : undefined}>{shownSection ? `Todo ${shownSection.name}` : "Todo"}</Link>
          {chipCats.map((c) => (
            <Link key={c.id} href={qs({ cat: c.slug, seccion: undefined, n: undefined })} className={chip(cat?.id === c.id)} aria-current={cat?.id === c.id ? "page" : undefined}>{c.name}</Link>
          ))}
        </nav>
      ) : null}

      {filterFields.length ? (
        <div className="mt-3 flex flex-col gap-2">
          {filterFields.map((f) => {
            const current = filters.find((x) => x.key === f.key)?.value;
            const values = f.type === "select" ? f.options.map((o) => ({ label: o, param: o, on: current === o })) : [{ label: f.label, param: "si", on: current === true }];
            return (
              <nav key={f.key} aria-label={`Filtrar por ${f.label.toLowerCase()}`} className="sin-barra -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
                {f.type === "select" ? <span className="w-20 shrink-0 text-[13px] font-semibold text-t-ink-2">{f.label}</span> : null}
                {values.map((x) => (
                  <Link key={x.param} href={qs({ [f.key]: x.on ? undefined : x.param, n: undefined })} aria-pressed={x.on} className={cn("inline-flex h-9 items-center whitespace-nowrap rounded-full border px-3.5 text-[13.5px] font-medium", x.on ? "border-t-ink bg-t-ink text-white" : "border-t-line hover:border-t-ink")}>
                    {x.label}
                  </Link>
                ))}
              </nav>
            );
          })}
        </div>
      ) : null}

      {q ? (
        <p className="mt-4 text-[14.5px]">
          <Link href={qs({ q: undefined, n: undefined })} className="font-semibold underline underline-offset-4">Borrar búsqueda</Link>
        </p>
      ) : null}

      {products.length ? (
        <>
          {gated ? (
            <AdultGate storeSlug={s.slug} backHref={`/${s.slug}/productos`}>{grid}</AdultGate>
          ) : grid}
          <div className="mt-10 flex flex-col items-center gap-3">
            <p className="tabular text-[14px] text-t-ink-2">Viendo {products.length} de {total}</p>
            {products.length < total && shown < MAX_SHOWN ? (
              <Link href={qs({ n: String(shown + PAGE) })} scroll={false} className={cn(outlineBtn, "min-w-56")}>Cargar más</Link>
            ) : null}
          </div>
        </>
      ) : (
        <div className="mt-8 rounded-[6px] border border-dashed border-t-line-strong px-6 py-14 text-center">
          <p className="text-[17px] font-bold">{q ? `No encontramos “${q}”` : filters.length ? "Ningún producto con esos filtros" : "Todavía no hay productos acá"}</p>
          <p className="mt-1 text-t-ink-2">{q ? "Probá con otra palabra o mirá todo el catálogo." : "Mirá el resto del catálogo."}</p>
          <Link href={`/${s.slug}/productos`} className={cn(outlineBtn, "mt-5")}>Ver todos los productos</Link>
        </div>
      )}
    </div>
  );
}
