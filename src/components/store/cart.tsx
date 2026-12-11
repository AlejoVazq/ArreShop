"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartLine = { variantId: string; productId: string; slug: string; name: string; variantTitle: string; price: number; image: string | null; qty: number; maxStock: number | null };

type Ctx = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  add: (l: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  replace: (lines: CartLine[]) => void;
  ready: boolean;
  lastAdded: number;
  /** Cajón lateral del carrito: se abre al agregar y desde el ícono del header. */
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
};

const CartCtx = createContext<Ctx | null>(null);

export function CartProvider({ storeSlug, children }: { storeSlug: string; children: ReactNode }) {
  const key = `mt_cart_${storeSlug}`;
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);
  const [lastAdded, setLastAdded] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) setLines(JSON.parse(raw));
    } catch {}
    setReady(true);
  }, [key]);
  useEffect(() => {
    if (ready) localStorage.setItem(key, JSON.stringify(lines));
  }, [lines, ready, key]);

  const clamp = (q: number, max: number | null) => Math.max(1, Math.min(99, max ?? 99, q));
  const add = useCallback((l: Omit<CartLine, "qty">, qty = 1) => {
    setLines((prev) => {
      const ex = prev.find((p) => p.variantId === l.variantId);
      if (ex) return prev.map((p) => (p.variantId === l.variantId ? { ...p, ...l, qty: clamp(p.qty + qty, l.maxStock) } : p));
      return [...prev, { ...l, qty: clamp(qty, l.maxStock) }];
    });
    setLastAdded(Date.now());
  }, []);
  const setQty = useCallback((id: string, q: number) => setLines((p) => p.map((l) => (l.variantId === id ? { ...l, qty: clamp(q, l.maxStock) } : l))), []);
  const remove = useCallback((id: string) => setLines((p) => p.filter((l) => l.variantId !== id)), []);
  const clear = useCallback(() => setLines([]), []);
  const replace = useCallback((l: CartLine[]) => setLines(l), []);

  const value = useMemo(
    () => ({ lines, count: lines.reduce((s, l) => s + l.qty, 0), subtotal: lines.reduce((s, l) => s + l.qty * l.price, 0), add, setQty, remove, clear, replace, ready, lastAdded, drawerOpen, setDrawerOpen }),
    [lines, add, setQty, remove, clear, replace, ready, lastAdded, drawerOpen],
  );
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export function useCart() {
  const c = useContext(CartCtx);
  if (!c) throw new Error("useCart fuera de CartProvider");
  return c;
}
