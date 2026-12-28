"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart, type CartLine } from "@/components/store/cart";
import { brandBtn, outlineBtn, wrap } from "@/components/store/styles";
import { cn } from "@/lib/utils";

export function RestoreCart({ storeSlug, token, lines, missing, coupon }: { storeSlug: string; token: string; lines: CartLine[]; missing: string[]; coupon: string | null }) {
  const { replace, setCartToken, ready } = useCart();
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (!ready || done.current || !lines.length) return;
    done.current = true;
    replace(lines);
    setCartToken(token);
    if (coupon) try { sessionStorage.setItem(`mt_coupon_${storeSlug}`, coupon); } catch {}
    if (!missing.length) router.replace(`/${storeSlug}/carrito`);
  }, [ready, lines, missing, token, coupon, storeSlug, replace, setCartToken, router]);

  return (
    <div className={cn(wrap, "max-w-xl py-14 text-center")}>
      {lines.length ? (
        <>
          <h1 className="text-[26px] font-bold tracking-[-0.015em]">Recuperamos tu carrito</h1>
          {missing.length ? (
            <div className="mt-5 rounded-[6px] border border-t-line bg-t-soft px-4 py-3 text-left text-[15px]">
              <p className="font-semibold">Esto ya no está disponible y lo sacamos:</p>
              <ul className="mt-1.5 list-disc pl-5 text-t-ink-2">{missing.map((m, i) => <li key={i}>{m}</li>)}</ul>
            </div>
          ) : <p className="mt-2 text-t-ink-2">Te llevamos al carrito…</p>}
          {coupon ? <p className="mt-4 text-[15px]">Tu cupón <b className="tabular">{coupon}</b> se aplica en el checkout.</p> : null}
          <Link href={`/${storeSlug}/carrito`} className={cn(brandBtn, "mt-6")}>Ir al carrito</Link>
        </>
      ) : (
        <>
          <h1 className="text-[26px] font-bold tracking-[-0.015em]">Este carrito ya no está disponible</h1>
          <p className="mt-2 text-t-ink-2">{missing.length ? "Los productos que habías elegido se agotaron o ya no están en la tienda." : "Puede que ya hayas hecho el pedido, o que el link haya vencido."}</p>
          <Link href={`/${storeSlug}/productos`} className={cn(outlineBtn, "mt-6")}>Ver productos</Link>
        </>
      )}
    </div>
  );
}
