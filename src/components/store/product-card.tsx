import Link from "next/link";
import { formatARS, installmentARS } from "@/lib/domain/money";
import { ProductThumb } from "@/components/product-thumb";
import { AdultBlur } from "./adult";
import { QuickAdd } from "./quick-add";
import { QuickBuy } from "./quick-buy";
import { cardContext } from "@/lib/card-context";
import { colorHex, isColorOption } from "@/lib/domain/colors";
import { promoFor, promoLabel } from "@/lib/domain/promotions";
import { isAdultProduct, type AdultInfo } from "@/lib/domain/adult";
import { cn } from "@/lib/utils";

export type CardProduct = {
  id?: string; slug: string; name: string; price: number; comparePrice: number | null;
  categoryId?: string | null; kind?: string;
  options?: { name: string; values: string[] }[];
  images: { url: string }[]; variants: { id?: string; title?: string; stock: number | null; price: number | null }[];
} & Partial<AdultInfo>;

/** Precio con el % de transferencia aplicado (mismo redondeo que la ficha). */
export function withTransfer(price: number, pct: number) {
  return Math.round(price * (1 - pct / 100));
}

export async function ProductCard({ storeSlug, p, transferPct = 0 }: { storeSlug: string; p: CardProduct; transferPct?: number }) {
  const { promos, installments, urban } = await cardContext(storeSlug);
  const promo = p.id ? promoFor({ id: p.id, categoryId: p.categoryId ?? null, kind: p.kind ?? "SIMPLE" }, promos) : null;
  const colors = urban ? (p.options?.find((o) => isColorOption(o.name))?.values ?? []) : [];
  const dots = colors.flatMap((c) => colorHex(c) ?? []);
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
  const choose = !quick && p.variants.length > 1 && !soldOut && !adult;
  const plus = urban
    ? "absolute bottom-0 right-0 rounded-none shadow-none sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
    : "absolute bottom-2.5 right-2.5 sm:translate-y-1 sm:opacity-0 sm:transition-[opacity,transform] sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:focus-visible:translate-y-0 sm:focus-visible:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100";
  const foto = urban ? "rounded-none" : undefined;
  return (
    <div className="group relative flex min-w-0 flex-col">
      <div className={cn("relative overflow-hidden", !urban && "rounded-[6px]")}>
        <Link href={href} tabIndex={-1} aria-hidden className="block">
        {adult ? (
          <AdultBlur storeSlug={storeSlug} className="rounded-[6px]">
            <ProductThumb url={p.images[0]?.url} name={p.name} rounded={foto} className={soldOut ? "opacity-60" : undefined} />
          </AdultBlur>
        ) : (
          <ProductThumb url={p.images[0]?.url} name={p.name} rounded={foto} className={soldOut ? "opacity-60" : "transition-transform duration-500 ease-out group-hover:scale-[1.03]"} />
        )}
        {p.images[1] && !soldOut && !adult ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.images[1].url} alt="" className="absolute inset-0 hidden h-full w-full object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block" loading="lazy" />
        ) : null}
        </Link>
        {quick ? <QuickAdd line={quick} className={plus} /> : null}
        {choose ? <QuickBuy storeSlug={storeSlug} slug={p.slug} name={p.name} className={plus} /> : null}
        {soldOut ? (
          <span className="absolute left-2 top-2 rounded-[3px] bg-white px-2 py-1 text-[12px] font-bold text-t-ink">Sin stock</span>
        ) : (off || promo) && urban ? (
          // Urbana: una sola etiqueta, del color de la marca, abajo a la izquierda (como las tiendas de ropa de referencia).
          <span className="tabular pointer-events-none absolute bottom-0 left-0 flex flex-col items-start text-[13px] font-bold uppercase leading-none tracking-[0.02em]">
            {promo ? <span className="bg-[var(--promo)] px-2 py-1.5 text-[var(--promo-contrast)]">{promoLabel(promo)}</span> : null}
            {off ? <span className="bg-t-ink px-2 py-1.5 text-white">−{off}%</span> : null}
          </span>
        ) : off || promo ? (
          <span className="tabular pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1 text-[12px] font-bold">
            {promo ? <span className="rounded-[3px] bg-t-ink px-2 py-1 text-white">{promoLabel(promo)}</span> : null}
            {off ? <span className="rounded-[3px] bg-[var(--promo)] px-2 py-1 text-[var(--promo-contrast)]">−{off}%</span> : null}
          </span>
        ) : null}
      </div>
      {urban ? (
        <Link href={href} className="tarjeta-texto flex flex-col">
          <p className="mt-2.5 line-clamp-2 break-words text-[14px] leading-snug sm:text-[15px]">{p.name}</p>
          <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
            {off ? <span className="tabular text-[13.5px] text-t-ink-2 line-through">{formatARS(p.comparePrice!)}</span> : null}
            <span className="tabular text-[15.5px] font-bold">{min !== max ? `Desde ${formatARS(min)}` : formatARS(p.price)}</span>
          </p>
          {transferPct > 0 && !soldOut ? (
            <p className="tabular mt-0.5 text-[13px] text-t-ink-2">{formatARS(withTransfer(min, transferPct))} con transferencia</p>
          ) : null}
          {colors.length > 1 && dots.length > 1 ? (
            <span role="img" aria-label={`Colores: ${colors.join(", ")}`} className="mt-2 flex items-center gap-1.5">
              {dots.slice(0, 4).map((h, i) => <span key={i} className="h-3 w-3 rounded-full border border-black/25" style={{ background: h }} />)}
              {colors.length > 4 ? <span className="tabular text-[13px] text-t-ink-2">+{colors.length - 4}</span> : null}
            </span>
          ) : null}
        </Link>
      ) : (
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
      {installments > 1 && !soldOut ? (
        <p className="tabular mt-0.5 text-[13px] text-t-ink-2">{installments} cuotas sin interés <span className="whitespace-nowrap">de {installmentARS(min, installments)}</span></p>
      ) : null}
      {colors.length > 1 && dots.length > 1 ? (
        <span role="img" aria-label={`Colores: ${colors.join(", ")}`} className="mt-2 flex items-center gap-1.5">
          {dots.slice(0, 4).map((h, i) => <span key={i} className="h-3.5 w-3.5 rounded-full border border-black/25" style={{ background: h }} />)}
          {colors.length > 4 ? <span className="tabular text-[13px] text-t-ink-2">+{colors.length - 4}</span> : null}
        </span>
      ) : null}
      </Link>
      )}
    </div>
  );
}
