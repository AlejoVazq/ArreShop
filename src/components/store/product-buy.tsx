"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "./cart";
import { QtyStepper } from "./controls";
import { brandBtn, outlineBtn } from "./styles";
import { formatARS } from "@/lib/domain/money";
import { cn } from "@/lib/utils";

type V = { id: string; title: string; optionValues: string[]; price: number; stock: number | null };

export function ProductBuy({ storeSlug, product, options, variants, transferPct = 0 }: {
  storeSlug: string;
  product: { id: string; slug: string; name: string; price: number; comparePrice: number | null; image: string | null };
  options: { name: string; values: string[] }[];
  variants: V[];
  transferPct?: number;
}) {
  const { add, setDrawerOpen } = useCart();
  const router = useRouter();
  const firstAvailable = variants.find((v) => v.stock === null || v.stock > 0) ?? variants[0];
  const [sel, setSel] = useState<string[]>(options.length ? firstAvailable.optionValues : []);
  const [qty, setQty] = useState(1);
  const mainBtn = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  const variant = useMemo(() => variants.find((v) => v.optionValues.join("|") === sel.join("|")) ?? (options.length ? null : variants[0]), [variants, sel, options.length]);
  const available = (optIdx: number, value: string) =>
    variants.some((v) => v.optionValues[optIdx] === value && sel.every((s, j) => j === optIdx || v.optionValues[j] === s) && (v.stock === null || v.stock > 0));

  const price = variant?.price ?? product.price;
  const soldOut = !variant || (variant.stock !== null && variant.stock <= 0);
  const max = variant?.stock ?? 99;
  const off = product.comparePrice && product.comparePrice > price ? Math.round((1 - price / product.comparePrice) * 100) : 0;
  const transfer = transferPct > 0 ? Math.round(price * (1 - transferPct / 100)) : null;

  // Barra fija en celular: aparece cuando los botones principales salen de la pantalla.
  useEffect(() => {
    const el = mainBtn.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    root.style.setProperty("--buybar", showBar && mobile ? "76px" : "0px");
    return () => { root.style.removeProperty("--buybar"); };
  }, [showBar]);

  function addToCart(go: boolean) {
    if (!variant || soldOut) return;
    add({ variantId: variant.id, productId: product.id, slug: product.slug, name: product.name, variantTitle: variant.title, price, image: product.image, maxStock: variant.stock }, qty);
    if (go) router.push(`/${storeSlug}/carrito`);
    else setDrawerOpen(true);
  }

  const label = soldOut ? (variant ? "Sin stock" : "Elegí una opción") : "Agregar al carrito";

  return (
    <div className="mt-4">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="tabular text-[30px] font-bold leading-none tracking-[-0.02em]">{formatARS(price)}</span>
        {off ? (
          <>
            <span className="tabular text-[17px] text-t-ink-2 line-through">{formatARS(product.comparePrice!)}</span>
            <span className="tabular rounded-[3px] bg-[var(--brand)] px-2 py-0.5 text-[13px] font-bold text-[var(--brand-contrast)]">−{off}%</span>
          </>
        ) : null}
      </p>
      {transfer ? (
        <p className="tabular mt-2 text-[15px]">
          <b>{formatARS(transfer)}</b> <span className="text-t-ink-2">pagando con transferencia ({transferPct}% off)</span>
        </p>
      ) : null}

      {options.map((o, i) => (
        <fieldset key={o.name} className="mt-6">
          <legend className="mb-2.5 text-[14.5px]">
            <span className="font-bold">{o.name}</span>
            {sel[i] ? <span className="text-t-ink-2"> · {sel[i]}</span> : null}
          </legend>
          <div className="flex flex-wrap gap-2">
            {o.values.map((val) => {
              const on = sel[i] === val;
              const ok = available(i, val);
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSel((p) => p.map((x, j) => (j === i ? val : x)))}
                  className={cn(
                    "h-11 min-w-12 rounded-[6px] border px-4 text-[15px] font-semibold transition-colors",
                    on ? "border-t-ink bg-t-ink text-white" : "border-t-line-strong hover:border-t-ink",
                    !ok && !on && "border-dashed text-t-ink-2 line-through decoration-1",
                    !ok && on && "line-through decoration-1",
                  )}
                  aria-pressed={on}
                  aria-label={ok ? val : `${val} (sin stock)`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      {variant && variant.stock !== null && variant.stock > 0 && variant.stock <= 5 ? (
        <p className="mt-4 text-[14.5px] font-semibold text-warn">{variant.stock === 1 ? "Queda la última unidad" : `Quedan ${variant.stock} unidades`}</p>
      ) : null}

      <div ref={mainBtn} className="mt-6 flex flex-col gap-2.5">
        <div className="flex gap-2.5">
          <QtyStepper qty={qty} max={max} onChange={setQty} />
          <button type="button" disabled={soldOut} onClick={() => addToCart(false)} className={cn(brandBtn, "flex-1 px-4")}>{label}</button>
        </div>
        <button type="button" disabled={soldOut} onClick={() => addToCart(true)} className={cn(outlineBtn, "w-full")}>Comprar ahora</button>
      </div>

      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-t-line bg-white px-4 py-3 transition-transform duration-200 md:hidden",
          showBar ? "translate-y-0" : "translate-y-full",
        )}
        aria-hidden={!showBar}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] text-t-ink-2">{variant?.title || product.name}</p>
          <p className="tabular text-[17px] font-bold leading-tight">{formatARS(price)}</p>
        </div>
        <button type="button" tabIndex={showBar ? 0 : -1} disabled={soldOut} onClick={() => addToCart(false)} className={cn(brandBtn, "px-5")}>
          {soldOut ? label : "Agregar"}
        </button>
      </div>
    </div>
  );
}
