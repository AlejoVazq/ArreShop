"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { cartSuggestionsAction, type Suggestion } from "@/app/[store]/related-actions";
import { ShoppingBag } from "lucide-react";
import { useCart } from "./cart";
import { Drawer } from "./drawer";
import { PromoHint, PromoRow, useCartPromo } from "./cart-promo";
import { FilaCarrito, Pulso } from "./salida";
import { QtyStepper } from "./controls";
import { brandBtn } from "./styles";
import { formatARS } from "@/lib/domain/money";
import { ProductThumb } from "@/components/product-thumb";
import { cn } from "@/lib/utils";

export function CartDrawer({ storeSlug, freeShippingFrom, hasPromos }: { storeSlug: string; freeShippingFrom: number | null; hasPromos: boolean }) {
  const { lines, subtotal, setQty, remove, drawerOpen, setDrawerOpen } = useCart();
  const close = useCallback(() => setDrawerOpen(false), [setDrawerOpen]);
  const promo = useCartPromo(storeSlug, hasPromos && drawerOpen);
  const afterPromo = subtotal - (promo?.discount ?? 0);
  const missing = freeShippingFrom ? freeShippingFrom - afterPromo : 0;
  const [suggest, setSuggest] = useState<Suggestion[]>([]);
  const productKey = lines.map((l) => l.productId).join(",");
  useEffect(() => {
    if (!drawerOpen || !productKey) return;
    let alive = true;
    cartSuggestionsAction(storeSlug, productKey.split(",")).then((r) => { if (alive) setSuggest(r); }).catch(() => {});
    return () => { alive = false; };
  }, [drawerOpen, productKey, storeSlug]);

  return (
    <Drawer
      open={drawerOpen}
      onClose={close}
      title="Tu carrito"
      footer={
        lines.length ? (
          <>
            {freeShippingFrom ? (
              <p className="mb-3 text-[13.5px] text-t-ink-2">
                {missing > 0 ? <>Te faltan <b className="tabular text-t-ink">{formatARS(missing)}</b> para el envío gratis.</> : <b className="text-t-ink">Tenés envío gratis.</b>}
              </p>
            ) : null}
            <PromoRow promo={promo} />
            <div className="flex items-baseline justify-between">
              <span className="text-[15px]">Subtotal</span>
              <Pulso className="tabular text-[19px] font-bold">{formatARS(afterPromo)}</Pulso>
            </div>
            <Link href={`/${storeSlug}/checkout`} onClick={close} className={cn(brandBtn, "mt-4 w-full")}>Iniciar compra</Link>
            <Link href={`/${storeSlug}/carrito`} onClick={close} className="mt-2 flex h-11 items-center justify-center text-[14.5px] font-semibold underline underline-offset-4">
              Ver carrito completo
            </Link>
          </>
        ) : null
      }
    >
      {lines.length ? <PromoHint promo={promo} onLeave={close} /> : null}
      {lines.length ? (
        <ul className="divide-y divide-t-line px-5">
          {lines.map((l) => (
            <FilaCarrito key={l.variantId} className="flex gap-3 py-4" onQuitar={() => remove(l.variantId)}>{(quitar) => (<>
              <Link href={`/${storeSlug}/productos/${l.slug}`} onClick={close} className="w-18 shrink-0">
                <ProductThumb url={l.image} name={l.name} rounded="rounded-[4px]" />
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3">
                  <p className="line-clamp-2 text-[14.5px] font-semibold leading-snug">{l.name}</p>
                  <p className="tabular shrink-0 text-[14.5px] font-bold">{formatARS(l.price * l.qty)}</p>
                </div>
                {l.variantTitle ? <p className="text-[13px] text-t-ink-2">{l.variantTitle}</p> : null}
                <div className="mt-2 flex items-center justify-between">
                  <QtyStepper size="sm" qty={l.qty} max={l.maxStock} onChange={(q) => setQty(l.variantId, q)} />
                  <button onClick={quitar} className="h-10 px-1 text-[13.5px] text-t-ink-2 underline underline-offset-4 hover:text-t-ink">Quitar</button>
                </div>
              </div>
            </>)}</FilaCarrito>
          ))}
          {suggest.length ? (
            <li className="py-5">
              <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-t-ink-2">Te puede interesar</p>
              <ul className="mt-3 grid grid-cols-3 gap-3">
                {suggest.map((p) => (
                  <li key={p.id}>
                    <Link href={`/${storeSlug}/productos/${p.slug}`} onClick={close} className="group block">
                      <ProductThumb url={p.image} name={p.name} rounded="rounded-[4px]" />
                      <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug group-hover:underline">{p.name}</p>
                      <p className="tabular text-[13px] font-bold">{formatARS(p.price)}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
          ) : null}
        </ul>
      ) : (
        <div className="px-6 py-16 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-t-ink-2/50" strokeWidth={1.5} />
          <p className="mt-3 text-[16px] font-bold">Todavía no agregaste nada</p>
          <Link href={`/${storeSlug}/productos`} onClick={close} className="mt-2 inline-block text-[14.5px] font-semibold underline underline-offset-4">Ver productos</Link>
        </div>
      )}
    </Drawer>
  );
}
