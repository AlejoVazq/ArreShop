import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getPublicStore, productCardInclude } from "@/lib/store-public";
import { storeLocked } from "@/lib/adult-consent-server";
import { ProductCard } from "@/components/store/product-card";
import { wrap } from "@/components/store/styles";
import { cn } from "@/lib/utils";

type P = { params: Promise<{ store: string; slug: string }> };

async function load(params: P["params"]) {
  const { store, slug } = await params;
  const s = await getPublicStore(store);
  const c = s?.status === "ACTIVE" ? s.collections.find((x) => x.slug === slug) : undefined;
  return s && c ? { s, c } : null;
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const r = await load(params);
  if (!r) return {};
  return { title: r.c.name, description: r.c.description ?? undefined, openGraph: r.c.imageUrl ? { images: [r.c.imageUrl] } : undefined };
}

export default async function CollectionPage({ params }: P) {
  const r = await load(params);
  if (!r) notFound();
  const { s, c } = r;
  if (await storeLocked(s)) return null; // el layout muestra el aviso +18
  const products = await db.product.findMany({ where: { storeId: s.id, published: true, collections: { some: { id: c.id } } }, include: productCardInclude, orderBy: [{ createdAt: "desc" }, { id: "asc" }], take: 120 });
  const transferPct = s.transferEnabled ? s.transferDiscount : 0;
  return (
    <>
      <section className="bg-t-soft">
        <div className={cn("grid items-stretch", c.imageUrl && "sm:grid-cols-2")}>
          <div className="flex flex-col justify-end px-4 pb-8 pt-12 sm:px-6 sm:pb-14 sm:pt-20 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]">
            <h1 className="max-w-[14ch] text-balance text-[clamp(34px,9vw,44px)] font-bold leading-[0.98] tracking-[-0.03em] sm:text-[clamp(44px,5vw,68px)]">{c.name}</h1>
            {c.description ? <p className="mt-4 max-w-[46ch] text-[16.5px] leading-relaxed text-t-ink-2">{c.description}</p> : null}
          </div>
          {c.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={c.imageUrl} alt="" fetchPriority="high" className="order-first aspect-[4/3] h-full w-full object-cover sm:order-none sm:max-h-[560px]" />
          ) : null}
        </div>
      </section>
      <div className={cn(wrap, "py-8 sm:py-10")}>
        <p className="tabular text-[14.5px] text-t-ink-2">{products.length} {products.length === 1 ? "producto" : "productos"}</p>
        {products.length ? (
          <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => <ProductCard key={p.id} storeSlug={s.slug} p={p} transferPct={transferPct} />)}
          </div>
        ) : <p className="py-12 text-center text-t-ink-2">Esta colección todavía no tiene productos a la venta.</p>}
      </div>
    </>
  );
}
