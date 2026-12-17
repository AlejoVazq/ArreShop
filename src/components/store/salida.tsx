"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useNovedades } from "./novedades";

/** Fila del carrito que se cierra antes de irse, para que el resto suba en vez de saltar. */
export function FilaCarrito({ className, onQuitar, children }: { className: string; onQuitar: () => void; children: (quitar: () => void) => ReactNode }) {
  const nuevo = useNovedades();
  const [sale, setSale] = useState(false);
  const fin = useRef(onQuitar);
  useEffect(() => { fin.current = onQuitar; });
  useEffect(() => {
    if (!sale) return;
    const t = setTimeout(() => fin.current(), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 240);
    return () => clearTimeout(t);
  }, [sale]);
  return (
    <li className="cierra" data-sale={sale || undefined} inert={sale}>
      <div className="min-h-0 overflow-hidden"><div className={className}>{children(() => (nuevo ? setSale(true) : onQuitar()))}</div></div>
    </li>
  );
}

/** Importe que da un golpecito cuando cambia. No se anima al aparecer. */
export function Pulso({ children, className }: { children: string; className?: string }) {
  const nuevo = useNovedades();
  const [n, setN] = useState(0);
  const antes = useRef(children);
  useEffect(() => {
    if (antes.current === children) return;
    antes.current = children;
    setN((x) => x + 1);
  }, [children]);
  return <span key={n} className={cn("inline-block origin-right", nuevo && n > 0 && "pulso", className)}>{children}</span>;
}
