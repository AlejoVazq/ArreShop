import Link from "next/link";
import { formatARS } from "@/lib/domain/money";
import { ProductThumb } from "@/components/product-thumb";

export type CardProduct = {
  slug: string; name: string; price: number; comparePrice: number | null;
  images: { url: string }[]; variants: { stock: number | null; price: number | null }[];
};

export function ProductCard({ storeSlug, p }: { storeSlug: string; p: CardProduct }) {
  const soldOut = p.variants.length > 0 && p.variants.every((v) => v.stock !== null && v.stock <= 0);
  const prices = p.variants.map((v) => v.price ?? p.price);
  const min = Math.min(p.price, ...prices), max = Math.max(p.price, ...prices);
  const off = p.comparePrice && p.comparePrice > p.price ? Math.round((1 - p.price / p.comparePrice) * 100) : 0;
  return (
    <Link href={`/${storeSlug}/productos/${p.slug}`} className="group block">
      <div className="relative overflow-hidden rounded-2xl bg-[#f4f2ee]">
        <ProductThumb url={p.images[0]?.url} name={p.name} rounded="rounded-2xl" className="transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
        {p.images[1] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.images[1].url} alt="" className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100" loading="lazy" />
        ) : null}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1">
          {soldOut ? <span className="rounded-full bg-black/75 px-2.5 py-1 text-[12px] font-bold text-white">Sin stock</span> : null}
          {off && !soldOut ? (
            <span className="rounded-full px-2.5 py-1 text-[12px] font-bold" style={{ background: "var(--brand)", color: "var(--brand-contrast)" }}>
              {off}% OFF
            </span>
          ) : null}
        </div>
      </div>
      <p className="mt-3 line-clamp-2 text-[15px] leading-snug">{p.name}</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="tabular text-[17px] font-bold">{min !== max ? `Desde ${formatARS(min)}` : formatARS(p.price)}</span>
        {off ? <span className="tabular text-[14px] text-black/45 line-through">{formatARS(p.comparePrice!)}</span> : null}
      </p>
    </Link>
  );
}
