import Link from "next/link";
import { formatARS, installmentARS } from "@/lib/domain/money";

export type PromoTag = { label: string; name: string; href: string };

/** Precio de la ficha y de la compra rápida: oferta, transferencia, cuotas y promo. */
export function PriceBlock({ price, comparePrice, transferPct, installments, promo }: { price: number; comparePrice: number | null; transferPct: number; installments: number; promo: PromoTag | null }) {
  const off = comparePrice && comparePrice > price ? Math.round((1 - price / comparePrice) * 100) : 0;
  return (
    <>
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="tabular text-[30px] font-bold leading-none tracking-[-0.02em]">{formatARS(price)}</span>
        {off ? (
          <>
            <span className="tabular text-[17px] text-t-ink-2 line-through">{formatARS(comparePrice!)}</span>
            <span className="tabular rounded-[3px] bg-[var(--promo)] px-2 py-0.5 text-[13px] font-bold text-[var(--promo-contrast)]">−{off}%</span>
          </>
        ) : null}
      </p>
      {transferPct > 0 ? (
        <p className="tabular mt-2 text-[15px]">
          <b>{formatARS(Math.round(price * (1 - transferPct / 100)))}</b> <span className="text-t-ink-2">pagando con transferencia ({transferPct}% off)</span>
        </p>
      ) : null}
      {installments > 1 ? (
        <p className="tabular mt-1 text-[15px]"><b>{installments} cuotas sin interés</b> <span className="text-t-ink-2">de {installmentARS(price, installments)}</span></p>
      ) : null}
      {promo ? (
        <Link href={promo.href} className="group mt-4 flex items-stretch rounded-[6px] border border-t-ink text-[14.5px]">
          <span className="tabular flex shrink-0 items-center bg-[var(--promo)] px-3 py-2.5 text-[16px] font-bold text-[var(--promo-contrast)]">{promo.label}</span>
          <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 px-3 py-2.5">
            <b>{promo.name}</b>
            <span className="underline underline-offset-4">Ver cuáles entran</span>
          </span>
        </Link>
      ) : null}
    </>
  );
}
