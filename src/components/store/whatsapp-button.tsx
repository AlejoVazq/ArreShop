"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Botón flotante de WhatsApp. Sube cuando la ficha muestra su barra fija de compra (--buybar).
 * `quiet`: en el celular va a la izquierda, lejos del "+" de los productos; se guarda al bajar y no aparece
 * donde se está por pagar.
 */
export function WhatsAppButton({ href, quiet = false, side }: { href: string; quiet?: boolean; side?: "right" }) {
  const path = usePathname();
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!quiet) return;
    let last = window.scrollY;
    const on = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 12) return;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [quiet]);
  const buying = quiet && /\/(carrito|checkout|arrepentimiento|pedido)(\/|$)|\/productos\/./.test(path);
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label="Escribinos por WhatsApp"
      className={cn(
        "fixed right-4 z-30 grid h-13 w-13 place-items-center rounded-full bg-[#1f8a4c] text-white shadow-[0_8px_20px_-6px_rgb(0_0_0/0.4)] transition-[transform,bottom,visibility] duration-200 hover:scale-105 sm:right-5",
        quiet && side !== "right" && "max-sm:left-4 max-sm:right-auto max-sm:h-12 max-sm:w-12",
        side === "right" && "max-sm:right-3 max-sm:h-11 max-sm:w-11",
        hidden && "max-sm:invisible max-sm:translate-y-24",
        buying && "max-sm:hidden",
      )}
      style={{ bottom: "calc(1.25rem + var(--buybar, 0px))" }}
    >
      <svg viewBox="0 0 24 24" className="h-6.5 w-6.5" fill="currentColor" aria-hidden>
        <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.4-18.2C18.2 1.3 15.2 0 12 0 5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6c1.8 1 3.8 1.5 5.8 1.5 6.6 0 12-5.4 12-12 0-3.2-1.2-6.2-3.6-8.4z" />
      </svg>
    </a>
  );
}
