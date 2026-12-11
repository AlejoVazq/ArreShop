import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Store, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { adultSelect, getPublicStore } from "@/lib/store-public";
import { isAdultProduct } from "@/lib/domain/adult";
import { formatARS } from "@/lib/domain/money";
import { ProductBuy } from "@/components/store/product-buy";
import { Gallery } from "@/components/store/gallery";
import { AgeGatePrompt } from "@/components/store/age-gate";
import { adultConfirmed, storeLocked } from "@/lib/adult-consent-server";
import { productMetadata } from "@/lib/domain/product-meta";
import { relatedProducts } from "@/lib/related";
import { reviewStats } from "@/lib/reviews";
import { ReviewsListView } from "@/components/store/reviews-summary";
import { appUrl } from "@/lib/utils";
import { bundleStock } from "@/lib/domain/bundles";
import { ProductSpecs, RelatedProducts, ReviewsSummary, StockAlertForm } from "@/components/store/slots";
import { wrap } from "@/components/store/styles";
import { cn } from "@/lib/utils";

type P = { params: Promise<{ store: string; slug: string }> };

async function load(storeSlug: string, slug: string) {
  const s = await getPublicStore(storeSlug);
  if (!s || s.status !== "ACTIVE") return null;
  const p = await db.product.findFirst({
    where: { storeId: s.id, slug, published: true },
    include: {
      images: { orderBy: { sortOrder: "asc" } }, options: { orderBy: { sortOrder: "asc" } }, variants: true, category: { include: { section: { select: { ageRestricted: true } } } },
      bundleItems: { select: { qty: true, variant: { select: { stock: true, title: true, product: { select: { name: true, slug: true, published: true, ageRestricted: true, category: adultSelect.category } } } } } },
    },
  });
  // Combo: su única variante toma el stock que permiten los componentes.
  if (p?.kind === "BUNDLE" && p.variants[0]) p.variants[0].stock = bundleStock(p.bundleItems.map((b) => ({ qty: b.qty, stock: b.variant.stock })));
  return p ? { s, p } : null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { store, slug } = await params;
  const r = await load(store, slug);
  if (!r) return {};
  return productMetadata(r.p, isAdultProduct(r.p, r.s.adultOnly), r.s.name);
}

export default async function ProductPage({ params }: P) {
  const { store, slug } = await params;
  const r = await load(store, slug);
  if (!r) notFound();
  const { s, p } = r;
  if (await storeLocked(s)) return null; // el layout muestra el aviso +18
  const [related, stats, reviews] = await Promise.all([
    relatedProducts(s.id, p.id, 4),
    s.reviewsEnabled ? reviewStats(p.id) : null,
    s.reviewsEnabled ? db.review.findMany({ where: { productId: p.id, status: "PUBLISHED" }, orderBy: { createdAt: "desc" }, take: 10 }) : [],
  ]);
  const transferPct = s.transferEnabled ? s.transferDiscount : 0;
  const ref = { id: p.id, storeId: s.id };
  const adult = isAdultProduct(p);
  // Sin confirmar la edad, de un producto +18 no se manda nada más que el aviso (ni fotos, ni opiniones).
  const visible = !adult || (await adultConfirmed(s.slug));
  const delivery = [
    s.pickupEnabled ? { icon: Store, title: "Retiro sin cargo", text: [s.pickupAddress || "En el local", s.pickupHours].filter(Boolean).join(" · ") } : null,
    s.carrierEnabled || s._count.shippingZones > 0 || s.freeShippingFrom
      ? { icon: Truck, title: s.freeShippingFrom ? `Envío gratis desde ${formatARS(s.freeShippingFrom)}` : "Envío a domicilio", text: s.carrierDays ? `Llega en ${s.carrierDays}. El costo se calcula en el checkout.` : "El costo se calcula en el checkout." }
      : null,
  ].filter((d) => !!d);

  const content = (
    <div className="grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-12">
      <div className="md:sticky md:top-32 md:self-start">
        <Gallery images={p.images.map((i) => i.url)} name={p.name} />
      </div>
      <div className="min-w-0">
        <h1 className="break-words text-[26px] font-bold leading-[1.12] tracking-[-0.02em] sm:text-[34px]">{p.name}</h1>
        <ReviewsSummary stats={stats} />
        <ProductBuy
          storeSlug={s.slug}
          transferPct={transferPct}
          product={{ id: p.id, slug: p.slug, name: p.name, price: p.price, comparePrice: p.comparePrice, image: p.images[0]?.url ?? null }}
          options={p.options.map((o) => ({ name: o.name, values: o.values }))}
          variants={p.variants.map((v) => ({ id: v.id, title: v.title, optionValues: v.optionValues, price: v.price ?? p.price, stock: v.stock }))}
        />
        {p.kind === "BUNDLE" && p.bundleItems.length ? (
          <div className="mt-6">
            <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-t-ink-2">Incluye</p>
            <ul className="mt-2 space-y-1.5 text-[15px]">
              {p.bundleItems.map((b, i) => {
                const label = b.variant.product.name + (b.variant.title ? ` (${b.variant.title})` : "");
                return (
                  <li key={i} className="flex gap-2">
                    <span className="tabular font-semibold">{b.qty} ×</span>
                    {b.variant.product.published ? <Link href={`/${s.slug}/productos/${b.variant.product.slug}`} className="hover:underline">{label}</Link> : <span>{label}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
        <StockAlertForm storeSlug={s.slug} variants={p.kind === "BUNDLE" ? [] : p.variants} />
        {delivery.length ? (
          <ul className="mt-7 divide-y divide-t-line rounded-[6px] border border-t-line">
            {delivery.map((d) => (
              <li key={d.title} className="flex gap-3 px-4 py-3.5">
                <d.icon className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} />
                <span className="text-[14.5px]">
                  <b className="block">{d.title}</b>
                  <span className="text-t-ink-2">{d.text}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : null}
        {p.description ? (
          <section className="mt-8">
            <h2 className="text-[13px] font-bold uppercase tracking-[0.08em] text-t-ink-2">Descripción</h2>
            <p className="mt-3 max-w-[65ch] whitespace-pre-line break-words text-[15.5px] leading-relaxed">{p.description}</p>
          </section>
        ) : null}
        <ProductSpecs product={ref} attributes={p.attributes} vertical={s.vertical} />
      </div>
    </div>
  );

  return (
    <div className={cn(wrap, "py-5 sm:py-8")}>
      <nav aria-label="Ubicación" className="mb-5 flex flex-wrap items-center gap-1.5 text-[13.5px] text-t-ink-2">
        <Link href={`/${s.slug}`} className="hover:text-t-ink hover:underline">Inicio</Link>
        <span aria-hidden>/</span>
        <Link href={`/${s.slug}/productos`} className="hover:text-t-ink hover:underline">Productos</Link>
        {p.category ? (
          <>
            <span aria-hidden>/</span>
            <Link href={`/${s.slug}/productos?cat=${p.category.slug}`} className="hover:text-t-ink hover:underline">{p.category.name}</Link>
          </>
        ) : null}
      </nav>
      {visible ? content : <AgeGatePrompt storeSlug={s.slug} backHref={`/${s.slug}/productos`} />}
      {visible && stats?.count ? <ReviewsListView count={stats.count} average={stats.average} reviews={reviews} /> : null}
      {!adult ? (
        <script
          type="application/ld+json"
          // JSON.stringify + reemplazo de "<" evita cerrar el <script> con datos del comercio.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(s.slug, p, stats)).replace(/</g, "\\u003c") }}
        />
      ) : null}
      <RelatedProducts storeSlug={s.slug} products={related} transferPct={transferPct} />
    </div>
  );
}

function productJsonLd(
  storeSlug: string,
  p: { name: string; slug: string; description: string | null; price: number; images: { url: string }[]; variants: { stock: number | null; price: number | null }[] },
  stats: { count: number; average: number } | null,
) {
  const inStock = p.variants.some((v) => v.stock === null || v.stock > 0);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    ...(p.description ? { description: p.description.slice(0, 500) } : {}),
    ...(p.images.length ? { image: p.images.map((i) => (i.url.startsWith("http") ? i.url : appUrl(i.url))) } : {}),
    offers: {
      "@type": "Offer",
      url: appUrl(`/${storeSlug}/productos/${p.slug}`),
      priceCurrency: "ARS",
      price: (Math.min(p.price, ...p.variants.map((v) => v.price ?? p.price)) / 100).toFixed(2),
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
    ...(stats?.count ? { aggregateRating: { "@type": "AggregateRating", ratingValue: stats.average, reviewCount: stats.count, bestRating: 5, worstRating: 1 } } : {}),
  };
}
