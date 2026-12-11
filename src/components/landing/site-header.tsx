"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#producto", label: "Producto" },
  { href: "/#como", label: "Cómo funciona" },
  { href: "/mapa", label: "Mapa de locales" },
  { href: "/#precios", label: "Precios" },
  { href: "/#preguntas", label: "Preguntas" },
];

/** Barra superior de la plataforma: fija, se asienta con un filete al bajar. */
export function SiteHeader({ logged, solid = false }: { logged: boolean; solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const cta = "inline-flex h-10 items-center rounded-[4px] px-4 text-[15px] font-semibold";
  return (
    <header
      className={cn(
        "sticky top-0 z-50 h-16 border-b transition-[background-color,border-color,backdrop-filter] duration-200",
        solid || scrolled || open ? "border-filete bg-papel/90 backdrop-blur-md" : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-full max-w-6xl items-center gap-6 px-4 sm:px-8">
        <Link href="/" aria-label="ArreShop, inicio" className="shrink-0"><Logo /></Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-[4px] px-3 py-2 text-[15px] font-medium text-tinta-2 transition-colors hover:bg-tinta/5 hover:text-tinta">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {logged ? (
            <Link href="/admin" className={cn(cta, "bg-verde text-white hover:bg-verde-osc")}>Ir a mi panel</Link>
          ) : (
            <>
              <Link href="/login" className={cn(cta, "hidden text-tinta hover:bg-tinta/5 sm:inline-flex")}>Ingresar</Link>
              <Link href="/registro" className={cn(cta, "bg-verde text-white hover:bg-verde-osc")}>Probar gratis</Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-[4px] hover:bg-tinta/5 lg:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open ? (
        <nav id="menu-movil" aria-label="Principal" className="border-b border-filete bg-papel px-4 pb-4 pt-2 shadow-[var(--shadow-lift)] lg:hidden">
          <ul className="divide-y divide-filete">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => setOpen(false)} className="flex h-12 items-center text-[16px] font-semibold">{l.label}</Link>
              </li>
            ))}
            {!logged ? (
              <li><Link href="/login" onClick={() => setOpen(false)} className="flex h-12 items-center text-[16px] font-semibold">Ingresar</Link></li>
            ) : null}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
