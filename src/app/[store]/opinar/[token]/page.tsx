import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicStore } from "@/lib/store-public";
import { reviewOrderFor } from "@/lib/reviews";
import { wrap } from "@/components/store/styles";
import { cn } from "@/lib/utils";
import { ReviewForm } from "./review-form";

export const metadata = { title: "Contanos qué te pareció", robots: { index: false }, referrer: "origin" as const };
export const dynamic = "force-dynamic";

export default async function ReviewPage({ params }: { params: Promise<{ store: string; token: string }> }) {
  const { store, token } = await params;
  const s = await getPublicStore(store);
  if (!s || s.status !== "ACTIVE") notFound();
  const r = await reviewOrderFor(store, token);
  return (
    <div className={cn(wrap, "max-w-2xl py-10 sm:py-14")}>
      {r ? (
        <>
          <h1 className="text-[28px] font-bold tracking-[-0.02em] sm:text-[34px]">¿Qué te pareció tu compra?</h1>
          <p className="mt-2 text-t-ink-2">Pedido #{r.number}. Tu opinión ayuda a otros compradores y a {s.name}.</p>
          <ul className="mt-8 flex flex-col gap-6">
            {r.products.map((p) => {
              const prev = r.reviews.find((x) => x.productId === p.id);
              return (
                <li key={p.id}>
                  <ReviewForm storeSlug={s.slug} token={token} product={p} defaultName={r.firstName} initial={prev ? { rating: prev.rating, text: prev.text ?? "" } : null} />
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <>
          <h1 className="text-[26px] font-bold tracking-[-0.015em]">Este link ya no está disponible</h1>
          <p className="mt-2 text-t-ink-2">Puede que la tienda haya desactivado las opiniones. Si querés contarnos algo, escribinos.</p>
          <Link href={`/${s.slug}`} className="mt-6 inline-block font-semibold underline underline-offset-4">Ir a la tienda</Link>
        </>
      )}
    </div>
  );
}
