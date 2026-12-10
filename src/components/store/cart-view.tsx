"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "./cart";
import { formatARS } from "@/lib/domain/money";
import { ProductThumb } from "@/components/product-thumb";
import { quoteCartAction } from "@/app/[store]/checkout-actions";

export function CartView({ storeSlug }: { storeSlug: string }) {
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
        <ShoppingBag className="mx-auto h-12 w-12 text-black/20" />
        <h1 className="mt-4 text-[24px] font-bold">Tu carrito está vacío</h1>
        <p className="mt-1 text-black/55">Sumá productos y volvé acá para terminar tu compra.</p>
        <Link href={`/${storeSlug}/productos`} className="mt-6 inline-flex h-12 items-center rounded-full px-6 font-bold" style={{ background: "var(--brand)", color: "var(--brand-contrast)" }}>
          Ver productos
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-[30px] font-bold tracking-[-0.02em]">Tu carrito</h1>
      <div className="mt-6 grid gap-8 md:grid-cols-[1fr_340px]">
        <ul className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
          {lines.map((l) => (
            <li key={l.variantId} className="flex gap-4 py-4">
              <Link href={`/${storeSlug}/productos/${l.slug}`} className="w-20 shrink-0 sm:w-24">
                <ProductThumb url={l.image} name={l.name} rounded="rounded-xl" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/${storeSlug}/productos/${l.slug}`} className="font-semibold hover:underline">{l.name}</Link>
                    {l.variantTitle ? <p className="text-[14px] text-black/55">{l.variantTitle}</p> : null}
                  </div>
                  <p className="tabular shrink-0 font-bold">{formatARS(l.price * l.qty)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex h-10 items-center rounded-full border border-black/15">
                    <button onClick={() => setQty(l.variantId, l.qty - 1)} className="grid h-10 w-10 place-items-center" aria-label="Restar"><Minus className="h-4 w-4" /></button>
                    <span className="tabular w-6 text-center font-semibold">{l.qty}</span>
                    <button onClick={() => setQty(l.variantId, l.qty + 1)} className="grid h-10 w-10 place-items-center" aria-label="Sumar"><Plus className="h-4 w-4" /></button>
                  </div>
                  <button onClick={() => remove(l.variantId)} className="flex items-center gap-1.5 text-[14px] text-black/55 hover:text-black">
                    <Trash2 className="h-4 w-4" /> Quitar
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="self-start rounded-2xl bg-[#f6f4f0] p-5">
          <div className="flex justify-between text-[16px]">
            <span>Subtotal</span>
            <span className="tabular font-bold">{formatARS(subtotal)}</span>
          </div>
          <p className="mt-1 text-[13.5px] text-black/55">El envío y los descuentos se calculan en el siguiente paso.</p>
          <Link href={`/${storeSlug}/checkout`} className="mt-5 flex h-13 items-center justify-center rounded-full text-[16px] font-bold" style={{ background: "var(--brand)", color: "var(--brand-contrast)" }}>
            Iniciar compra
          </Link>
          <Link href={`/${storeSlug}/productos`} className="mt-3 block text-center text-[14.5px] font-semibold underline">
            Seguir comprando
          </Link>
        </aside>
      </div>
    </div>
  );
}
