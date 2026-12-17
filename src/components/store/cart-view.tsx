"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "./cart";
import { PromoHint, PromoRow, useCartPromo } from "./cart-promo";
import { FilaCarrito, Pulso } from "./salida";
import { QtyStepper } from "./controls";
import { brandBtn, wrap } from "./styles";
import { cn } from "@/lib/utils";
import { formatARS } from "@/lib/domain/money";
import { ProductThumb } from "@/components/product-thumb";
import { quoteCartAction } from "@/app/[store]/checkout-actions";

export function CartView({ storeSlug, hasPromos }: { storeSlug: string; hasPromos: boolean }) {
  const promo = useCartPromo(storeSlug, hasPromos);
  const { lines, ready, setQty, remove, subtotal, replace } = useCart();
  const synced = useRef(false);

  // Al entrar, actualizamos precios y stock con los datos reales de la tienda
  useEffect(() => {
    if (!ready || synced.current || !lines.length) return;
    synced.current = true;
    quoteCartAction(storeSlug, lines.map((l) => ({ variantId: l.variantId, qty: l.qty }))).then((q) => {
      if (q) replace(q.lines);
    });
  }, [ready, lines, storeSlug, replace]);

  if (!ready) return <div className="mx-auto min-h-[50vh] max-w-3xl px-4 py-10" />;
  if (!lines.length)
    return (
      <div className="mx-auto max-w-md px-6 py-24 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-t-ink-2/50" strokeWidth={1.5} />
        <h1 className="mt-4 text-[24px] font-bold tracking-[-0.015em]">Tu carrito está vacío</h1>
        <p className="mt-1 text-t-ink-2">Sumá productos y volvé acá para terminar tu compra.</p>
        <Link href={`/${storeSlug}/productos`} className={cn(brandBtn, "mt-6")}>Ver productos</Link>
      </div>
    );

  return (
    <div className={cn(wrap, "max-w-5xl py-8 sm:py-10")}>
      <h1 className="border-b border-t-line pb-4 text-[28px] font-bold tracking-[-0.02em] sm:text-[34px]">Tu carrito</h1>
      <div className="mt-2 grid gap-8 md:grid-cols-[1fr_340px]">
        <div>
        {promo?.hint ? <div className="mt-4"><PromoHint promo={promo} /></div> : null}
        <ul className="divide-y divide-t-line">
          {lines.map((l) => (
            <FilaCarrito key={l.variantId} className="flex gap-4 py-5" onQuitar={() => remove(l.variantId)}>{(quitar) => (<>
              <Link href={`/${storeSlug}/productos/${l.slug}`} className="w-20 shrink-0 sm:w-24">
                <ProductThumb url={l.image} name={l.name} rounded="rounded-[4px]" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/${storeSlug}/productos/${l.slug}`} className="line-clamp-2 break-words font-semibold hover:underline">{l.name}</Link>
                    {l.variantTitle ? <p className="text-[14px] text-t-ink-2">{l.variantTitle}</p> : null}
                    <p className="tabular text-[13.5px] text-t-ink-2">{formatARS(l.price)} c/u</p>
                  </div>
                  <p className="tabular shrink-0 font-bold">{formatARS(l.price * l.qty)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <QtyStepper size="sm" qty={l.qty} max={l.maxStock} onChange={(q) => setQty(l.variantId, q)} />
                  <button onClick={quitar} className="flex h-10 items-center gap-1.5 px-1 text-[14px] text-t-ink-2 hover:text-t-ink">
                    <Trash2 className="h-4 w-4" /> Quitar
                  </button>
                </div>
              </div>
            </>)}</FilaCarrito>
          ))}
        </ul>
        </div>
        <aside className="self-start rounded-[6px] border border-t-line p-5 md:sticky md:top-32 md:mt-5">
          <PromoRow promo={promo} />
          <div className="flex items-baseline justify-between">
            <span className="text-[16px]">Subtotal</span>
            <Pulso className="tabular text-[20px] font-bold">{formatARS(subtotal - (promo?.discount ?? 0))}</Pulso>
          </div>
          <p className="mt-1 text-[13.5px] text-t-ink-2">{hasPromos ? "El envío y los demás descuentos" : "El envío y los descuentos"} se calculan en el siguiente paso.</p>
          <Link href={`/${storeSlug}/checkout`} className={cn(brandBtn, "mt-5 w-full")}>Iniciar compra</Link>
          <Link href={`/${storeSlug}/productos`} className="mt-2 flex h-11 items-center justify-center text-[14.5px] font-semibold underline underline-offset-4">
            Seguir comprando
          </Link>
        </aside>
      </div>
    </div>
  );
}
