"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./cart";
import { useChoice } from "./choice";
import { QtyStepper } from "./controls";
import { PriceBlock, type PromoTag } from "./price-block";
import { SizeGuide, SizeTable } from "./size-guide";
import { VariantPicker, type PickerHandle } from "./variant-picker";
import { brandBtn, outlineBtn } from "./styles";
import { formatARS } from "@/lib/domain/money";
import { imageForColor, isSizeOption } from "@/lib/domain/colors";
import { askFor, isAvailable } from "@/lib/domain/variant-select";
import type { SizeChartData } from "@/lib/domain/size-chart";
import { cn } from "@/lib/utils";

export type BuyProduct = { id: string; slug: string; name: string; price: number; comparePrice: number | null; images: { url: string; color: string | null }[] };
export type BuyExtras = { transferPct: number; installments: number; promo: PromoTag | null; chart: SizeChartData | null; urban: boolean };

/** Precio, opciones y botones. Necesita un ChoiceProvider arriba. `quick`: versión de la compra rápida (sin barra fija ni "Comprar ahora"). */
export function ProductBuy({ storeSlug, product, extras, quick = false, onAdded }: {
  storeSlug: string; product: BuyProduct; extras: BuyExtras; quick?: boolean;
  /** Después de agregar. Sin esto, abre el cajón del carrito. */
  onAdded?: () => void;
}) {
  const { add, setDrawerOpen } = useCart();
  const { options, variants, sel, pick, variant, missing, color } = useChoice();
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [guide, setGuide] = useState(false);
  const picker = useRef<PickerHandle>(null);
  const mainBtn = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  const price = variant?.price ?? product.price;
  const allOut = !variants.some((v) => v.stock === null || v.stock > 0);
  const soldOut = allOut || (!missing && (!variant || (variant.stock !== null && variant.stock <= 0)));
  const max = variant?.stock ?? 99;

  // Barra fija en celular: aparece cuando los botones principales salen de la pantalla.
  useEffect(() => {
    const el = mainBtn.current;
    if (!el || quick) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [quick]);
  useEffect(() => {
    const root = document.documentElement;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    root.style.setProperty("--buybar", showBar && mobile ? `${bar.current?.offsetHeight ?? 76}px` : "0px");
    return () => { root.style.removeProperty("--buybar"); };
  }, [showBar]);

  function addToCart(go: boolean) {
    if (missing) return picker.current?.nudge();
    if (!variant || soldOut) return;
    add({ variantId: variant.id, productId: product.id, slug: product.slug, name: product.name, variantTitle: variant.title, price, image: imageForColor(product.images, color), maxStock: variant.stock }, Math.min(qty, max));
    if (onAdded) onAdded();
    else if (go) router.push(`/${storeSlug}/carrito`);
    else setDrawerOpen(true);
  }

  const label = soldOut ? "Sin stock" : missing ? askFor(missing) : "Agregar al carrito";
  const sizeIdx = options.findIndex((o) => isSizeOption(o.name) && o.values.length > 1);

  return (
    <div className="mt-4">
      <PriceBlock price={price} comparePrice={product.comparePrice} transferPct={extras.transferPct} installments={extras.installments} promo={quick ? null : extras.promo} />
      {quick && extras.promo ? <p className="mt-2 text-[15px]"><b className="bg-[var(--promo)] px-1.5 py-0.5 text-[var(--promo-contrast)]">{extras.promo.label}</b> {extras.promo.name}</p> : null}

      <VariantPicker
        ref={picker}
        swatches={extras.urban}
        sizeGuide={extras.chart ? (quick ? <SizeGuide chart={extras.chart} open={guide} onToggle={() => setGuide((g) => !g)} /> : <SizeGuide chart={extras.chart} />) : undefined}
      />
      {quick && guide && extras.chart ? <div className="mt-4 border-t border-t-line pt-4"><SizeTable chart={extras.chart} /></div> : null}

      {variant && variant.stock !== null && variant.stock > 0 && variant.stock <= 5 ? (
        <p className="mt-4 text-[14.5px] font-semibold text-warn">{variant.stock === 1 ? "Queda la última unidad" : `Quedan ${variant.stock} unidades`}</p>
      ) : null}

      <div ref={mainBtn} className={cn("mt-6 flex flex-col gap-2.5", quick && "sticky bottom-0 -mx-5 border-t border-t-line bg-white px-5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-4")}>
        {extras.urban && !quick ? (
          // Urbana: un solo botón fuerte, con el precio adentro; "Comprar ahora" queda como acción secundaria liviana.
          <>
            <button type="button" disabled={soldOut} onClick={() => addToCart(false)} className={cn(brandBtn, "h-14 w-full justify-between px-5 text-[16px]")}>
              <span>{label}</span>
              {soldOut || missing ? null : <span className="tabular">{formatARS(price)}</span>}
            </button>
            <button type="button" disabled={soldOut} onClick={() => addToCart(true)} className="inline-flex h-11 items-center justify-center text-[15px] font-semibold underline decoration-1 underline-offset-4 hover:decoration-2 disabled:pointer-events-none disabled:opacity-40">Comprar ahora</button>
          </>
        ) : (
          <>
            <div className="flex gap-2.5">
              <QtyStepper qty={Math.min(qty, Math.max(1, max))} max={max} onChange={setQty} />
              <button type="button" disabled={soldOut} onClick={() => addToCart(false)} className={cn(brandBtn, "flex-1 px-4")}>{label}</button>
            </div>
            {quick ? null : <button type="button" disabled={soldOut} onClick={() => addToCart(true)} className={cn(outlineBtn, "w-full")}>Comprar ahora</button>}
          </>
        )}
      </div>

      {quick ? null : (
        <div
          ref={bar}
          className={cn(
            "fixed inset-x-0 bottom-0 z-40 border-t border-t-line bg-white px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] pt-3 transition-transform duration-200 md:hidden",
            showBar ? "translate-y-0" : "translate-y-full",
          )}
          inert={!showBar}
        >
          {sizeIdx >= 0 && !allOut ? (
            <div role="group" aria-label={options[sizeIdx].name} className="sin-barra -mx-4 mb-3 flex gap-1.5 overflow-x-auto overscroll-x-contain px-4">
              {options[sizeIdx].values.map((val) => {
                const on = sel[sizeIdx] === val;
                const ok = isAvailable(variants, sel, sizeIdx, val);
                return (
                  <button
                    key={val} type="button" aria-pressed={on} aria-label={ok ? val : `${val} (sin stock)`} onClick={() => pick(sizeIdx, val)}
                    className={cn("h-11 min-w-11 shrink-0 rounded-[6px] border px-3 text-[15px] font-semibold", on ? "border-t-ink bg-t-ink text-white" : "border-t-line-strong", !ok && "line-through decoration-1", !ok && !on && "border-dashed text-t-ink-2")}
                  >
                    {val}
                  </button>
                );
              })}
            </div>
          ) : null}
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] text-t-ink-2">{variant?.title || color || product.name}</p>
              <p className="tabular text-[17px] font-bold leading-tight">{formatARS(price)}</p>
            </div>
            <button type="button" disabled={soldOut} onClick={() => addToCart(false)} className={cn(brandBtn, "px-5")}>
              {soldOut || missing ? label : "Agregar"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
