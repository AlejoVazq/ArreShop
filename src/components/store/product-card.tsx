import Link from "next/link";
import { formatARS } from "@/lib/domain/money";
import { ProductThumb } from "@/components/product-thumb";
import { AdultBlur } from "./adult";
import { QuickAdd } from "./quick-add";
import { isAdultProduct, type AdultInfo } from "@/lib/domain/adult";

export type CardProduct = {
  id?: string; slug: string; name: string; price: number; comparePrice: number | null;
  images: { url: string }[]; variants: { id?: string; title?: string; stock: number | null; price: number | null }[];
} & Partial<AdultInfo>;

/** Precio con el % de transferencia aplicado (mismo redondeo que la ficha). */
export function withTransfer(price: number, pct: number) {
  return Math.round(price * (1 - pct / 100));
}

export function ProductCard({ storeSlug, p, transferPct = 0 }: { storeSlug: string; p: CardProduct; transferPct?: number }) {
  const soldOut = p.variants.length > 0 && p.variants.every((v) => v.stock !== null && v.stock <= 0);
  const prices = p.variants.map((v) => v.price ?? p.price);
  const min = Math.min(p.price, ...prices), max = Math.max(p.price, ...prices);
  const adult = isAdultProduct({ ageRestricted: false, ...p });
  const off = p.comparePrice && p.comparePrice > p.price ? Math.round((1 - p.price / p.comparePrice) * 100) : 0;
  const href = `/${storeSlug}/productos/${p.slug}`;
  // Agregar desde la tarjeta: solo con una única variante, con stock y sin aviso +18 de por medio.
  const one = p.variants.length === 1 ? p.variants[0] : null;
  const quick = one?.id && p.id && !soldOut && !adult
    ? { variantId: one.id, productId: p.id, slug: p.slug, name: p.name, variantTitle: one.title ?? "", price: one.price ?? p.price, image: p.images[0]?.url ?? null, maxStock: one.stock }
    : null;
  return (
    <div className="group relative flex min-w-0 flex-col">
      <div className="relative overflow-hidden rounded-[6px]">
        <Link href={href} tabIndex={-1} aria-hidden className="block">
        {adult ? (
          <AdultBlur storeSlug={storeSlug} className="rounded-[6px]">
            <ProductThumb url={p.images[0]?.url} name={p.name} className={soldOut ? "opacity-60" : undefined} />
          </AdultBlur>
        ) : (
          <ProductThumb url={p.images[0]?.url} name={p.name} className={soldOut ? "opacity-60" : "transition-transform duration-500 ease-out group-hover:scale-[1.03]"} />
        )}
        {p.images[1] && !soldOut && !adult ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.images[1].url} alt="" className="absolute inset-0 hidden h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block" loading="lazy" />
        ) : null}
        </Link>
        {quick ? <QuickAdd line={quick} className="absolute bottom-2.5 right-2.5 sm:translate-y-1 sm:opacity-0 sm:transition-[opacity,transform] sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100" /> : null}
        {soldOut ? (
          <span className="absolute left-2 top-2 rounded-[3px] bg-white px-2 py-1 text-[12px] font-bold text-t-ink">Sin stock</span>
        ) : off ? (
          <span className="tabular absolute left-2 top-2 rounded-[3px] bg-[var(--brand)] px-2 py-1 text-[12px] font-bold text-[var(--brand-contrast)]">−{off}%</span>
        ) : null}
      </div>
      <Link href={href} className="flex flex-col">
      <p className="mt-3 line-clamp-2 break-words text-[14.5px] leading-snug sm:text-[15px]">{p.name}</p>
      <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
        <span className="tabular text-[16.5px] font-bold">{min !== max ? `Desde ${formatARS(min)}` : formatARS(p.price)}</span>
        {off ? <span className="tabular text-[13.5px] text-t-ink-2 line-through">{formatARS(p.comparePrice!)}</span> : null}
      </p>
      {transferPct > 0 && !soldOut ? (
        <p className="tabular mt-0.5 text-[13px] text-t-ink-2">
          <b className="font-semibold text-t-ink">{formatARS(withTransfer(min, transferPct))}</b> con transferencia
        </p>
      ) : null}
      </Link>
    </div>
  );
}
