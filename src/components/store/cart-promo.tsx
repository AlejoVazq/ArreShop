"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Tag } from "lucide-react";
import { cartPromoAction, type CartPromo } from "@/app/[store]/quick-actions";
import { formatARS } from "@/lib/domain/money";
import { useCart } from "./cart";

/** Promos del carrito según el servidor. Mientras se recalcula devuelve null: nunca muestra el descuento de otro carrito. */
export function useCartPromo(storeSlug: string, enabled: boolean): CartPromo | null {
  const { lines } = useCart();
  const [promo, setPromo] = useState<CartPromo | null>(null);
  const key = enabled ? lines.map((l) => `${l.variantId}:${l.qty}`).join(",") : "";
  useEffect(() => {
    if (!key) return;
    let alive = true;
    const t = setTimeout(() => {
      const items = key.split(",").map((x) => ({ variantId: x.slice(0, x.lastIndexOf(":")), qty: Number(x.slice(x.lastIndexOf(":") + 1)) }));
      cartPromoAction(storeSlug, items, key).then((r) => { if (alive) setPromo(r); }).catch(() => {});
    }, 120);
    return () => { alive = false; clearTimeout(t); };
  }, [key, storeSlug]);
  return promo && promo.key === key ? promo : null;
}

/** "Sumá 1 más y es gratis", con el link a lo que entra en la promo. */
export function PromoHint({ promo, onLeave }: { promo: CartPromo | null; onLeave?: () => void }) {
  if (!promo?.hint) return null;
  return (
    <Link href={promo.hint.href} onClick={onLeave} className="flex min-h-12 items-center gap-2.5 bg-[var(--promo)] px-4 py-2.5 text-[14.5px] font-bold leading-snug text-[var(--promo-contrast)]">
      <Tag className="h-4 w-4 shrink-0" /> <span className="min-w-0 flex-1">{promo.hint.text}</span> <span className="shrink-0 underline underline-offset-4">Elegir</span>
    </Link>
  );
}

export function PromoRow({ promo }: { promo: CartPromo | null }) {
  if (!promo?.discount) return null;
  return (
    <div className="flex items-baseline justify-between gap-4 text-[15px] font-semibold text-ok">
      <span className="min-w-0">{promo.names.join(" + ")}</span>
      <span className="tabular shrink-0">− {formatARS(promo.discount)}</span>
    </div>
  );
}
