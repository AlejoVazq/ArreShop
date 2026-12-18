"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const DIGITOS = "0123456789";

/**
 * Cifra que rueda como un cuentakilómetros: cada dígito es una tira de 0 a 9 que se corre hasta su valor.
 * Se ve el valor final sin JavaScript; si arranca fuera de pantalla, rueda desde cero al aparecer.
 * Los cambios posteriores (la calculadora) ruedan solos.
 */
export function Cuentakilometros({ valor, className }: { valor: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [enCero, setEnCero] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) return;
    setEnCero(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setTimeout(() => setEnCero(false), 120); io.disconnect(); } }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const chars = [...valor];
  return (
    <span ref={ref} className={cn("inline-flex tabular-nums", className)} aria-label={valor} role="text">
      {chars.map((c, i) => {
        const d = DIGITOS.indexOf(c);
        if (d < 0) return <span key={i} aria-hidden>{c === " " ? "\u00a0" : c}</span>;
        const orden = chars.length - i; // los de la derecha ruedan primero, como un cuentakilómetros
        return (
          <span key={i} aria-hidden className="relative inline-block h-[1em] overflow-hidden leading-none">
            <span
              className="flex flex-col transition-transform duration-[1100ms] ease-(--ease-out-expo)"
              style={{ transform: `translateY(-${(enCero ? 0 : d) * 10}%)`, transitionDelay: `${orden * 45}ms` }}
            >
              {[...DIGITOS].map((x) => <span key={x} className="block h-[1em]">{x}</span>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}
