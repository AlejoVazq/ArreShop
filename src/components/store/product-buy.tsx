"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Minus, Plus } from "lucide-react";
import { useCart } from "./cart";
import { formatARS } from "@/lib/domain/money";
import { cn } from "@/lib/utils";

type V = { id: string; title: string; optionValues: string[]; price: number; stock: number | null };

export function ProductBuy({ storeSlug, product, options, variants }: {
  storeSlug: string;
  product: { id: string; slug: string; name: string; price: number; comparePrice: number | null; image: string | null };
  options: { name: string; values: string[] }[];
  variants: V[];
}) {
  const { add } = useCart();
  const router = useRouter();
  const firstAvailable = variants.find((v) => v.stock === null || v.stock > 0) ?? variants[0];
  const [sel, setSel] = useState<string[]>(options.length ? firstAvailable.optionValues : []);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const variant = useMemo(() => variants.find((v) => v.optionValues.join("|") === sel.join("|")) ?? (options.length ? null : variants[0]), [variants, sel, options.length]);
  const available = (optIdx: number, value: string) =>
    variants.some((v) => v.optionValues[optIdx] === value && sel.every((s, j) => j === optIdx || v.optionValues[j] === s) && (v.stock === null || v.stock > 0));

  const price = variant?.price ?? product.price;
  const soldOut = !variant || (variant.stock !== null && variant.stock <= 0);
  const max = variant?.stock ?? 99;
  const off = product.comparePrice && product.comparePrice > price ? Math.round((1 - price / product.comparePrice) * 100) : 0;

  function addToCart(go: boolean) {
    if (!variant || soldOut) return;
    add({ variantId: variant.id, productId: product.id, slug: product.slug, name: product.name, variantTitle: variant.title, price, image: product.image, maxStock: variant.stock }, qty);
    if (go) router.push(`/${storeSlug}/carrito`);
    else {
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    }
  }

  return (
    <div className="mt-3">
      <p className="flex flex-wrap items-baseline gap-3">
        <span className="tabular text-[28px] font-bold">{formatARS(price)}</span>
        {off ? (
          <>
            <span className="tabular text-[17px] text-black/45 line-through">{formatARS(product.comparePrice!)}</span>
            <span className="rounded-full px-2.5 py-0.5 text-[13px] font-bold" style={{ background: "var(--brand)", color: "var(--brand-contrast)" }}>{off}% OFF</span>
          </>
        ) : null}
      </p>

      {options.map((o, i) => (
        <fieldset key={o.name} className="mt-6">
          <legend className="mb-2 text-[14.5px] font-semibold">
            {o.name}: <span className="font-normal text-black/60">{sel[i]}</span>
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
                  className={cn("min-w-12 rounded-xl border-2 px-4 py-2.5 text-[15px] font-semibold transition-colors", on ? "border-[var(--brand)]" : "border-black/12 hover:border-black/30", !ok && "text-black/35 line-through decoration-black/30")}
                  aria-pressed={on}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      {variant && variant.stock !== null && variant.stock > 0 && variant.stock <= 5 ? (
        <p className="mt-4 text-[14px] font-semibold text-[#a35c08]">¡Quedan solo {variant.stock}!</p>
      ) : null}

      <div className="mt-6 flex gap-3">
        <div className="flex h-13 items-center rounded-full border-2 border-black/12">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-12 w-11 place-items-center" aria-label="Restar">
            <Minus className="h-4 w-4" />
          </button>
          <span className="tabular w-6 text-center font-bold" aria-live="polite">{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(max, q + 1))} className="grid h-12 w-11 place-items-center" aria-label="Sumar">
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          disabled={soldOut}
          onClick={() => addToCart(false)}
          className="flex h-13 flex-1 items-center justify-center gap-2 rounded-full border-2 px-6 text-[16px] font-bold transition-colors disabled:opacity-40"
          style={{ borderColor: "var(--brand)", color: "var(--brand)" }}
        >
          {added ? <><Check className="h-5 w-5" /> Agregado</> : soldOut ? "Sin stock" : "Agregar al carrito"}
        </button>
      </div>
      <button
        type="button"
        disabled={soldOut}
        onClick={() => addToCart(true)}
        className="mt-3 flex h-13 w-full items-center justify-center rounded-full text-[16px] font-bold transition-[filter] hover:brightness-110 disabled:opacity-40"
        style={{ background: "var(--brand)", color: "var(--brand-contrast)" }}
      >
        Comprar ahora
      </button>
    </div>
  );
}
