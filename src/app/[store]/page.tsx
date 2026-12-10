import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { getPublicStore, productCardInclude, trackVisit } from "@/lib/store-public";
import { ProductCard } from "@/components/store/product-card";

export default async function StoreHome({ params }: { params: Promise<{ store: string }> }) {
  const { store: slug } = await params;
  const s = await getPublicStore(slug);
  if (!s || s.status !== "ACTIVE") notFound();
  await trackVisit(s.id);
  const [featured, latest] = await Promise.all([
    db.product.findMany({ where: { storeId: s.id, published: true, featured: true }, include: productCardInclude, orderBy: { updatedAt: "desc" }, take: 8 }),
    db.product.findMany({ where: { storeId: s.id, published: true }, include: productCardInclude, orderBy: { createdAt: "desc" }, take: 12 }),
  ]);
  const hasBanner = !!s.bannerUrl;

  return (
    <>
      <section className="mx-auto max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6">
        <div className="relative flex min-h-[300px] overflow-hidden rounded-3xl sm:min-h-[380px]" style={{ background: hasBanner ? "#222" : "var(--brand)" }}>
          {hasBanner ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.bannerUrl!} alt="" className="absolute inset-0 h-full w-full object-cover" />
          ) : null}
          <div
            className="relative mt-auto w-full p-6 sm:p-10"
            style={{ background: hasBanner ? "linear-gradient(to top, rgb(0 0 0 / .6), transparent)" : undefined, color: hasBanner ? "#fff" : "var(--brand-contrast)" }}
          >
            <h1 className="max-w-[18ch] text-[34px] font-bold leading-[1.05] tracking-[-0.02em] sm:text-[52px]">{s.bannerTitle || s.name}</h1>
            {s.bannerText ? <p className="mt-3 max-w-[52ch] text-[16px] opacity-90 sm:text-[18px]">{s.bannerText}</p> : null}
            <Link
              href={`/${s.slug}/productos`}
              className="mt-6 inline-flex h-12 items-center gap-2 rounded-full px-6 text-[15px] font-bold transition-transform hover:scale-[1.02]"
              style={{ background: hasBanner ? "#fff" : "var(--brand-contrast)", color: hasBanner ? "#111" : "var(--brand)" }}
            >
              Ver productos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {s.categories.length ? (
        <section className="mx-auto mt-8 max-w-6xl px-4 sm:px-6">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
            {s.categories.map((c) => (
              <Link key={c.id} href={`/${s.slug}/productos?cat=${c.slug}`} className="whitespace-nowrap rounded-full border border-black/12 px-4 py-2 text-[14.5px] font-semibold transition-colors hover:border-[var(--brand)] hover:text-[var(--brand)]">
                {c.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {featured.length ? (
        <section className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
          <h2 className="text-[24px] font-bold tracking-[-0.01em]">Destacados</h2>
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {featured.map((p) => <ProductCard key={p.id} storeSlug={s.slug} p={p} />)}
          </div>
        </section>
      ) : null}

      <section className="mx-auto mt-14 max-w-6xl px-4 sm:px-6">
        <div className="flex items-end justify-between">
          <h2 className="text-[24px] font-bold tracking-[-0.01em]">Novedades</h2>
          <Link href={`/${s.slug}/productos`} className="text-[15px] font-semibold hover:underline" style={{ color: "var(--brand)" }}>
            Ver todo
          </Link>
        </div>
        {latest.length ? (
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4">
            {latest.map((p) => <ProductCard key={p.id} storeSlug={s.slug} p={p} />)}
          </div>
        ) : (
          <p className="mt-6 rounded-2xl bg-[#f4f2ee] p-8 text-center text-black/60">Muy pronto vas a encontrar productos acá.</p>
        )}
      </section>
    </>
  );
}
