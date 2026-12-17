import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Plus, Store, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { buyExtras, loadProduct } from "@/lib/product-page";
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
import { MedirVista } from "@/components/store/medicion";
import { ChoiceProvider } from "@/components/store/choice";
import { getVertical } from "@/lib/verticals";
import { ProductSpecs, RelatedProducts, ReviewsSummary, StockAlertForm } from "@/components/store/slots";
import { wrap } from "@/components/store/styles";
import { cn } from "@/lib/utils";

type P = { params: Promise<{ store: string; slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { store, slug } = await params;
  const r = await loadProduct(store, slug);
  if (!r) return {};
  return { ...productMetadata(r.p, isAdultProduct(r.p, r.s.adultOnly), r.s.name), alternates: { canonical: `/${store}/productos/${slug}` } };
}

export default async function ProductPage({ params }: P) {
  const { store, slug } = await params;
  const r = await loadProduct(store, slug);
  if (!r) notFound();
  const { s, p } = r;
  if (await storeLocked(s)) return null; // el layout muestra el aviso +18
  const extras = await buyExtras(r);
  const changes = extras.urban ? await db.storePage.findFirst({ where: { storeId: s.id, slug: "cambios", published: true }, select: { title: true, content: true } }) : null;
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

  const specs = <ProductSpecs product={ref} attributes={p.attributes} vertical={s.vertical} plain={extras.urban} />;
  const deliveryRows = delivery.map((d) => (
    <li key={d.title} className={cn("flex gap-3 py-3.5", !extras.urban && "px-4")}>
      <d.icon className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} />
      <span className="text-[14.5px]">
        <b className="block">{d.title}</b>
        <span className="text-t-ink-2">{d.text}</span>
      </span>
    </li>
  ));
  const hasSpecs = getVertical(s.vertical).attributeFields.some((f) => {
    const v = (p.attributes as Record<string, unknown> | null)?.[f.key];
    return v !== undefined && v !== "";
  });

  const content = (
    <ChoiceProvider key={p.id} options={r.options} variants={r.variants}>
    <MedirVista slug={s.slug} id={p.id} name={p.name} price={p.price} />
    <div className="grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-12">
      <div className="md:sticky md:top-32 md:self-start">
        <Gallery images={r.buy.images} name={p.name} />
      </div>
      <div className="min-w-0">
        <h1 className="break-words text-[26px] font-bold leading-[1.12] tracking-[-0.02em] sm:text-[34px]">{p.name}</h1>
        <ReviewsSummary stats={stats} />
        <ProductBuy
          storeSlug={s.slug}
          product={r.buy}
          extras={extras}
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
        {extras.urban ? (
          <div className="mt-8 border-b border-t-line">
            {p.description ? <Fold title="Descripción" open><p className="max-w-[65ch] whitespace-pre-line break-words text-[15.5px] leading-relaxed">{p.description}</p></Fold> : null}
            {hasSpecs ? <Fold title={getVertical(s.vertical).specsTitle}>{specs}</Fold> : null}
            {delivery.length ? <Fold title="Envíos y retiro"><ul className="-my-3.5 divide-y divide-t-line">{deliveryRows}</ul></Fold> : null}
            {changes ? <Fold title={changes.title}><p className="max-w-[65ch] whitespace-pre-line break-words text-[15px] leading-relaxed">{changes.content}</p></Fold> : null}
          </div>
        ) : (
          <>
            {delivery.length ? <ul className="mt-7 divide-y divide-t-line rounded-[6px] border border-t-line">{deliveryRows}</ul> : null}
            {p.description ? (
              <section className="mt-8">
                <h2 className="text-[13px] font-bold uppercase tracking-[0.08em] text-t-ink-2">Descripción</h2>
                <p className="mt-3 max-w-[65ch] whitespace-pre-line break-words text-[15.5px] leading-relaxed">{p.description}</p>
              </section>
            ) : null}
            {specs}
          </>
        )}
      </div>
    </div>
    </ChoiceProvider>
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

/** Acordeón de la ficha (estilo Urbana). <details> nativo: funciona sin JavaScript y el buscador del navegador lo abre. */
function Fold({ title, open, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="acordeon border-t border-t-line" open={open}>
      <summary className="flex min-h-13 items-center justify-between gap-4 py-3 text-[16px] font-bold">{title}<Plus aria-hidden className="signo h-5 w-5 shrink-0" strokeWidth={1.75} /></summary>
      <div className="pb-6 pt-1">{children}</div>
    </details>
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
