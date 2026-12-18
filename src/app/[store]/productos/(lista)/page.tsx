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
import { activeFilters, filterWhere } from "@/lib/catalog-filters";
import { activePromotions } from "@/lib/promotions";
import { matchesVariant, variantFacets } from "@/lib/variant-filters";
import { colorHex, normalizeValue } from "@/lib/domain/colors";
import { priceRange } from "@/lib/domain/price-range";
import { centsToInput } from "@/lib/domain/money";
import { conNovedades } from "@/lib/novedades";
import { SlidersHorizontal } from "lucide-react";
import { filterFieldsFor } from "@/lib/catalog-view";
import { AdultGate } from "@/components/store/adult";
import { storeLocked } from "@/lib/adult-consent-server";
import { asStoreStyle } from "@/lib/store-style";

const SORTS = { nuevos: { createdAt: "desc" }, "menor-precio": { price: "asc" }, "mayor-precio": { price: "desc" }, az: { name: "asc" } } as const;
const PAGE = 24;
const MAX_SHOWN = 480;

export async function generateMetadata({ params, searchParams }: { params: Promise<{ store: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { cat } = await searchParams;
  // Los filtros y el orden son la misma página para Google; una categoría es otra.
  return { title: "Productos", alternates: { canonical: `/${(await params).store}/productos${typeof cat === "string" && /^[a-z0-9-]+$/.test(cat) ? `?cat=${cat}` : ""}` } };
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
  const promo = one("promo") ? (await activePromotions(s.id)).find((x) => x.id === one("promo")) : undefined;
  const picked = vertical.variantFilters ? { size: normalizeValue(one("talle") ?? "") || undefined, color: normalizeValue(one("color") ?? "") || undefined } : {};
  const precio = conNovedades(s.slug) ? priceRange(one("desde"), one("hasta")) : {};
  const hayPrecio = !!(precio.min || precio.max);
  const viewWhere: Prisma.ProductWhereInput = {
    storeId: s.id, published: true,
    ...(cat ? { categoryId: cat.id } : sec ? { category: { sectionId: sec.id } } : {}),
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] } : {}),
    ...(promo ? { AND: [{ kind: "SIMPLE" as const, OR: [{ id: { in: promo.productIds } }, { categoryId: { in: promo.categoryIds } }] }] } : {}),
  };
  // Talles y colores salen de las variantes: se calculan en memoria sobre toda la vista (no solo lo cargado).
  const forFacets = vertical.variantFilters
    ? await db.product.findMany({ where: viewWhere, select: { id: true, options: { orderBy: { sortOrder: "asc" }, select: { name: true } }, variants: { select: { optionValues: true, stock: true } } } })
    : [];
  const facets = variantFacets(forFacets);
  const where: Prisma.ProductWhereInput = {
    AND: [
      viewWhere,
      ...(hayPrecio ? [{ price: { gte: precio.min, lte: precio.max } }] : []),
      ...filters.map((f) => filterWhere(vertical, f)),
      ...(picked.size || picked.color ? [{ id: { in: forFacets.filter((p) => matchesVariant(p, picked)).map((p) => p.id) } }] : []),
    ],
  };
  const [products, total, filterFields] = await Promise.all([
    db.product.findMany({ where, include: productCardInclude, orderBy: [SORTS[sortKey] as Prisma.ProductOrderByWithRelationInput, { id: "asc" }], take: shown }),
    db.product.count({ where }),
    filterFieldsFor(allFilterFields, viewWhere, filters),
  ]);
  const qs = (o: Record<string, string | undefined>) => {
    const u = new URLSearchParams();
    const m: Record<string, string | undefined> = { q, cat: one("cat"), seccion: sec ? sec.slug : undefined, orden: one("orden"), promo: promo?.id, talle: picked.size, color: picked.color, desde: precio.min ? centsToInput(precio.min) : undefined, hasta: precio.max ? centsToInput(precio.max) : undefined, ...Object.fromEntries(filters.map((f) => [f.key, f.value === true ? "si" : String(f.value)])), ...o };
    Object.entries(m).forEach(([k, v]) => v && u.set(k, v));
    const str = u.toString();
    return `/${s.slug}/productos${str ? `?${str}` : ""}`;
  };
  const transferPct = s.transferEnabled ? s.transferDiscount : 0;
  const urban = asStoreStyle(s.fontStyle) === "urbana";
  const chip = (on: boolean) =>
    cn("inline-flex h-10 items-center whitespace-nowrap rounded-[6px] border px-3.5 text-[14px] font-semibold transition-colors",
      on ? "border-transparent bg-[var(--brand)] text-[var(--brand-contrast)] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.08)]" : "border-t-line hover:border-t-ink");

  const nActive = filters.length + (picked.size ? 1 : 0) + (picked.color ? 1 : 0) + (hayPrecio ? 1 : 0);
  const pill = (on: boolean) => cn("inline-flex shrink-0 items-center gap-2 whitespace-nowrap border font-medium", vertical.variantFilters ? "h-11 min-w-11 justify-center px-3.5 text-[14.5px]" : "h-9 rounded-full px-3.5 text-[13.5px]", on ? "border-t-ink bg-t-ink text-white" : "border-t-line hover:border-t-ink");
  const noFilters = Object.fromEntries([...filters.map((f) => f.key), "talle", "color", "desde", "hasta", "n"].map((k) => [k, undefined]));
  const attributeRows = filterFields.map((f) => {
    const current = filters.find((x) => x.key === f.key)?.value;
    const values = f.type === "select" ? f.options.map((o) => ({ label: o, param: o, on: current === o })) : [{ label: f.label, param: "si", on: current === true }];
    return (
      <nav key={f.key} aria-label={`Filtrar por ${f.label.toLowerCase()}`} className="sin-barra -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {f.type === "select" ? <span className="w-20 shrink-0 text-[13px] font-semibold text-t-ink-2">{f.label}</span> : null}
        {values.map((x) => (
          <Link key={x.param} href={qs({ [f.key]: x.on ? undefined : x.param, n: undefined })} scroll={false} aria-current={x.on ? "true" : undefined} className={pill(x.on)}>{x.label}</Link>
        ))}
      </nav>
    );
  });
  const facetRow = (label: string, param: "talle" | "color", list: { key: string; label: string }[], on: string | undefined) =>
    list.length ? (
      <nav aria-label={`Filtrar por ${label.toLowerCase()}`} className="sin-barra -mx-4 flex items-center gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        <span className="w-20 shrink-0 text-[13px] font-semibold text-t-ink-2">{label}</span>
        {list.map((x) => {
          const hex = param === "color" ? colorHex(x.label) : null;
          return (
            <Link key={x.key} href={qs({ [param]: on === x.key ? undefined : x.key, n: undefined })} scroll={false} aria-current={on === x.key ? "true" : undefined} className={pill(on === x.key)}>
              {hex ? <span aria-hidden className="h-4 w-4 shrink-0 rounded-full border border-black/25" style={{ background: hex }} /> : null}{x.label}
            </Link>
          );
        })}
      </nav>
    ) : null;

  const keep = new URLSearchParams(qs({ desde: undefined, hasta: undefined }).split("?")[1] ?? "");
  const campo = "h-11 w-28 rounded-[6px] border border-t-line-strong bg-white px-3 text-[16px]";
  const priceForm = (
    <form action={`/${s.slug}/productos`} className="flex flex-wrap items-center gap-2" aria-label="Filtrar por precio">
      {[...keep].map(([n, v]) => <input key={n} type="hidden" name={n} value={v} />)}
      <span className="w-20 shrink-0 text-[13px] font-semibold text-t-ink-2">Precio</span>
      <input name="desde" inputMode="numeric" placeholder="Desde" aria-label="Precio desde" defaultValue={centsToInput(precio.min)} className={campo} />
      <input name="hasta" inputMode="numeric" placeholder="Hasta" aria-label="Precio hasta" defaultValue={centsToInput(precio.max)} className={campo} />
      <button className="h-11 rounded-[6px] bg-t-ink px-4 text-[14.5px] font-semibold text-white">Filtrar</button>
      {hayPrecio ? <Link href={qs({ desde: undefined, hasta: undefined, n: undefined })} scroll={false} className="inline-flex h-11 items-center px-1 text-[14.5px] font-semibold underline underline-offset-4">Quitar</Link> : null}
    </form>
  );
  const conPrecio = conNovedades(s.slug) && (total > 4 || hayPrecio);

  const sort = <SortSelect value={sortKey} hrefs={Object.fromEntries(Object.keys(SORTS).map((k) => [k, qs({ orden: k === "nuevos" ? undefined : k, n: undefined })]))} />;
  const grid = (
    <div className={cn("mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4", urban ? "-mx-4 max-sm:[&_.tarjeta-texto]:px-2.5 gap-x-0.5 gap-y-7 sm:mx-0 sm:gap-x-4 sm:gap-y-10" : "gap-x-3 gap-y-8 sm:gap-x-5")}>
      {products.map((p) => <ProductCard key={p.id} storeSlug={s.slug} p={p} transferPct={transferPct} />)}
    </div>
  );

  return (
    <div className={cn(wrap, "py-8 sm:py-10")}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-t-line pb-4">
        <div className="min-w-0">
          <h1 className="break-words text-[28px] font-bold leading-tight tracking-[-0.02em] sm:text-[34px]">
            {q ? `Resultados para “${q}”` : promo ? promo.name : cat ? cat.name : sec ? sec.name : "Todos los productos"}
          </h1>
          <p className="tabular mt-1 text-[14.5px] text-t-ink-2">{total} {total === 1 ? "producto" : "productos"}</p>
        </div>
        {urban ? null : sort}
      </div>

      {chipCats.length ? (
        <nav aria-label="Filtrar por categoría" className="sin-barra -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <Link href={qs({ cat: undefined, seccion: shownSection?.slug, n: undefined })} className={chip(!cat)} aria-current={!cat ? "page" : undefined}>{shownSection ? `Todo ${shownSection.name}` : "Todo"}</Link>
          {chipCats.map((c) => (
            <Link key={c.id} href={qs({ cat: c.slug, seccion: undefined, n: undefined })} className={chip(cat?.id === c.id)} aria-current={cat?.id === c.id ? "page" : undefined}>{c.name}</Link>
          ))}
        </nav>
      ) : null}

      <div className={urban ? "mt-4 flex items-start gap-4 border-y border-t-line" : "contents"}>
      {vertical.variantFilters ? (
        facets.sizes.length || facets.colors.length || filterFields.length || nActive || conPrecio ? (
          <details className={cn("group border-t-line", urban ? "min-w-0 flex-1" : "mt-4 border-y")} open={nActive > 0}>
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 text-[15px] font-bold [&::-webkit-details-marker]:hidden">
              <SlidersHorizontal className="h-4 w-4" /> {urban ? "Filtrar" : "Filtros"}{nActive ? ` (${nActive})` : ""}
              {urban ? null : <span className="ml-auto text-[14px] font-medium underline underline-offset-4 group-open:hidden">Talle, color y más</span>}
            </summary>
            <div className="flex flex-col gap-2.5 pb-5 pt-1">
              {facetRow("Talle", "talle", facets.sizes, picked.size)}
              {facetRow("Color", "color", facets.colors, picked.color)}
              {attributeRows}
              {conPrecio ? priceForm : null}
              {nActive ? <Link href={qs(noFilters)} scroll={false} className="inline-flex h-11 items-center self-start text-[14.5px] font-semibold underline underline-offset-4">Quitar los filtros</Link> : null}
            </div>
          </details>
        ) : null
      ) : attributeRows.length || conPrecio ? <div className="mt-3 flex flex-col gap-2">{attributeRows}{conPrecio ? priceForm : null}</div> : null}
      {urban ? <div className="ml-auto flex min-h-12 shrink-0 items-center">{sort}</div> : null}
      </div>

      {promo ? (
        <p className="mt-4 text-[14.5px]">
          El descuento se aplica solo en el carrito. <Link href={qs({ promo: undefined, n: undefined })} className="font-semibold underline underline-offset-4">Ver todo el catálogo</Link>
        </p>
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
          <p className="text-[17px] font-bold">{q ? `No encontramos “${q}”` : nActive ? "Ningún producto con esos filtros" : "Todavía no hay productos acá"}</p>
          <p className="mt-1 text-t-ink-2">{q ? "Probá con otra palabra o mirá todo el catálogo." : "Mirá el resto del catálogo."}</p>
          <Link href={nActive && !q ? qs(noFilters) : `/${s.slug}/productos`} className={cn(outlineBtn, "mt-5")}>{nActive && !q ? "Quitar los filtros" : "Ver todos los productos"}</Link>
        </div>
      )}
    </div>
  );
}
