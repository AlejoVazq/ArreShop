import Link from "next/link";
import { Check } from "lucide-react";
import { formatARS } from "@/lib/domain/money";
import { ProductThumb } from "@/components/product-thumb";
import { QuickAdd } from "./quick-add";

export type ComboProduct = {
  id: string; slug: string; name: string; price: number;
  images: { url: string }[]; variants: { id: string; title: string; stock: number | null }[];
  bundleItems: { qty: number; variant: { price: number | null; product: { name: string; price: number } } }[];
};

/** Combo en la portada: qué trae, cuánto sale suelto y cuánto se ahorra. */
export function ComboCard({ storeSlug, p }: { storeSlug: string; p: ComboProduct }) {
  const loose = p.bundleItems.reduce((t, b) => t + (b.variant.price ?? b.variant.product.price) * b.qty, 0);
  const save = loose > p.price ? loose - p.price : 0;
  const pct = save ? Math.round((save / loose) * 100) : 0;
  const href = `/${storeSlug}/productos/${p.slug}`;
  const v = p.variants[0];
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[8px] border border-t-line bg-white transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)]">
      <div className="relative">
        <Link href={href} tabIndex={-1} aria-hidden className="block overflow-hidden">
          <ProductThumb url={p.images[0]?.url} name={p.name} rounded="rounded-none" className="aspect-[16/10] transition-transform duration-500 ease-out group-hover:scale-[1.04]" />
        </Link>
        <span className="absolute left-3 top-3 rounded-[3px] bg-[var(--brand)] px-2 py-1 text-[12px] font-bold uppercase tracking-[0.06em] text-[var(--brand-contrast)]">Combo</span>
        {pct ? <span className="tabular absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-[13px] font-bold text-t-ink shadow-sm">−{pct}%</span> : null}
        {v ? (
          <QuickAdd
            className="absolute bottom-3 right-3"
            line={{ variantId: v.id, productId: p.id, slug: p.slug, name: p.name, variantTitle: v.title, price: p.price, image: p.images[0]?.url ?? null, maxStock: v.stock }}
          />
        ) : null}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <Link href={href} className="text-[18px] font-bold leading-snug tracking-[-0.01em] hover:underline">{p.name}</Link>
        <ul className="mt-3 space-y-1.5 text-[14px] text-t-ink-2">
          {p.bundleItems.map((b, i) => (
            <li key={i} className="flex gap-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand)]" strokeWidth={2.5} />
              <span>{b.qty > 1 ? `${b.qty} × ` : ""}{b.variant.product.name}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-4">
          <p className="flex flex-col">
            {save ? <span className="tabular text-[13.5px] text-t-ink-2 line-through">{formatARS(loose)}</span> : null}
            <span className="tabular text-[22px] font-bold leading-none">{formatARS(p.price)}</span>
          </p>
          {save ? <span className="tabular rounded-full bg-t-soft px-3 py-1 text-[13px] font-bold">Ahorrás {formatARS(save)}</span> : null}
        </div>
      </div>
    </article>
  );
}
