import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Store, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { getPublicStore, productCardInclude } from "@/lib/store-public";
import { formatARS } from "@/lib/domain/money";
import { ProductBuy } from "@/components/store/product-buy";
import { Gallery } from "@/components/store/gallery";
import { AgeGate } from "@/components/store/age-gate";
import { ProductSpecs, RelatedProducts, ReviewsSummary, StockAlertForm } from "@/components/store/slots";
import { wrap } from "@/components/store/styles";
import { cn } from "@/lib/utils";

type P = { params: Promise<{ store: string; slug: string }> };

async function load(storeSlug: string, slug: string) {
  const s = await getPublicStore(storeSlug);
  if (!s || s.status !== "ACTIVE") return null;
  const p = await db.product.findFirst({
    where: { storeId: s.id, slug, published: true },
    include: { images: { orderBy: { sortOrder: "asc" } }, options: { orderBy: { sortOrder: "asc" } }, variants: true, category: true },
  });
  return p ? { s, p } : null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { store, slug } = await params;
  const r = await load(store, slug);
  if (!r) return {};
  return { title: r.p.name, description: r.p.description?.slice(0, 160), openGraph: { images: r.p.images[0] ? [r.p.images[0].url] : undefined } };
}

export default async function ProductPage({ params }: P) {
  const { store, slug } = await params;
  const r = await load(store, slug);
  if (!r) notFound();
  const { s, p } = r;
  const related = await db.product.findMany({
    where: { storeId: s.id, published: true, id: { not: p.id }, ...(p.categoryId ? { categoryId: p.categoryId } : {}) },
    include: productCardInclude,
    take: 4,
  });
  const transferPct = s.transferEnabled ? s.transferDiscount : 0;
  const soldOut = p.variants.every((v) => v.stock !== null && v.stock <= 0);
  const ref = { id: p.id, storeId: s.id };
  const adult = p.ageRestricted || !!p.category?.ageRestricted;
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
        <ReviewsSummary product={ref} />
        <ProductBuy
          storeSlug={s.slug}
          transferPct={transferPct}
          product={{ id: p.id, slug: p.slug, name: p.name, price: p.price, comparePrice: p.comparePrice, image: p.images[0]?.url ?? null }}
          options={p.options.map((o) => ({ name: o.name, values: o.values }))}
          variants={p.variants.map((v) => ({ id: v.id, title: v.title, optionValues: v.optionValues, price: v.price ?? p.price, stock: v.stock }))}
        />
        <StockAlertForm product={ref} soldOut={soldOut} />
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
      {adult ? <AgeGate storeSlug={s.slug} backHref={`/${s.slug}/productos`}>{content}</AgeGate> : content}
      <RelatedProducts storeSlug={s.slug} products={related} transferPct={transferPct} />
    </div>
  );
}
