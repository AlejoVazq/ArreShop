"use client";
import { Check, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useCart, type CartLine } from "./cart";

/** Botón "+" sobre la foto: agrega sin entrar a la ficha (solo productos de una variante). El carrito del header avisa. */
export function QuickAdd({ line, className }: { line: Omit<CartLine, "qty">; className?: string }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(t);
  }, [done]);
  return (
    <button
      type="button"
      onClick={() => {
        add(line);
        setDone(true);
      }}
      aria-label={done ? `${line.name}: agregado al carrito` : `Agregar ${line.name} al carrito`}
      className={cn(
        "grid h-11 w-11 place-items-center rounded-full shadow-[0_6px_18px_-6px_rgb(0_0_0/0.45)] transition-[transform,background-color,color] duration-200 hover:scale-105 active:scale-95",
        done ? "agregado bg-[var(--brand)] text-[var(--brand-contrast)]" : "bg-white text-t-ink hover:bg-[var(--brand)] hover:text-[var(--brand-contrast)]",
        className,
      )}
    >
      {done ? <Check className="h-5 w-5" strokeWidth={2.5} /> : <Plus className="h-5 w-5" strokeWidth={2.5} />}
    </button>
  );
}
