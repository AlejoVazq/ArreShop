import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Store, Truck, Wallet } from "lucide-react";
import { db } from "@/lib/db";
import { getPublicStore, productCardInclude } from "@/lib/store-public";
import { formatARS } from "@/lib/domain/money";
import { ProductCard } from "@/components/store/product-card";
import { ProductBuy } from "@/components/store/product-buy";
import { Gallery } from "@/components/store/gallery";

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
  const transferPrice = s.transferEnabled && s.transferDiscount > 0 ? Math.round(p.price * (1 - s.transferDiscount / 100)) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
      <nav className="mb-5 flex flex-wrap gap-1.5 text-[13.5px] text-black/50">
        <Link href={`/${s.slug}`} className="hover:underline">Inicio</Link> /
        <Link href={`/${s.slug}/productos`} className="hover:underline">Productos</Link>
        {p.category ? (
          <>
            / <Link href={`/${s.slug}/productos?cat=${p.category.slug}`} className="hover:underline">{p.category.name}</Link>
          </>
        ) : null}
      </nav>
      <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:gap-12">
        <Gallery images={p.images.map((i) => i.url)} name={p.name} />
        <div>
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] sm:text-[34px]">{p.name}</h1>
          <ProductBuy
            storeSlug={s.slug}
            product={{ id: p.id, slug: p.slug, name: p.name, price: p.price, comparePrice: p.comparePrice, image: p.images[0]?.url ?? null }}
            options={p.options.map((o) => ({ name: o.name, values: o.values }))}
            variants={p.variants.map((v) => ({ id: v.id, title: v.title, optionValues: v.optionValues, price: v.price ?? p.price, stock: v.stock }))}
          />
          {transferPrice ? (
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-[#f4f2ee] px-4 py-3 text-[14.5px]">
              <Wallet className="h-4 w-4 shrink-0" />
              <span>
                <b className="tabular">{formatARS(transferPrice)}</b> pagando con transferencia ({s.transferDiscount}% off)
              </span>
            </p>
          ) : null}
          <ul className="mt-6 space-y-2.5 border-t border-black/[0.08] pt-5 text-[14.5px] text-black/70">
            {s.pickupEnabled ? <li className="flex gap-2.5"><Store className="mt-0.5 h-4 w-4 shrink-0" /> Retiro gratis{s.pickupAddress ? ` en ${s.pickupAddress}` : " en el local"}</li> : null}
            <li className="flex gap-2.5"><Truck className="mt-0.5 h-4 w-4 shrink-0" />{s.freeShippingFrom ? `Envío gratis desde ${formatARS(s.freeShippingFrom)}` : "Calculá el envío en el carrito"}</li>
          </ul>
          {p.description ? (
            <div className="mt-6 border-t border-black/[0.08] pt-5">
              <h2 className="text-[16px] font-bold">Descripción</h2>
              <p className="mt-2 max-w-[65ch] whitespace-pre-line text-[15.5px] leading-relaxed text-black/75">{p.description}</p>
            </div>
          ) : null}
        </div>
      </div>
      {related.length ? (
        <section className="mt-16">
          <h2 className="text-[22px] font-bold">También te puede gustar</h2>
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {related.map((rp) => <ProductCard key={rp.id} storeSlug={s.slug} p={rp} />)}
          </div>
        </section>
      ) : null}
    </div>
  );
}
