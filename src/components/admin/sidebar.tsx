"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ExternalLink, Home, LogOut, Menu, Package, ShoppingBag, Store, Users, X, type LucideIcon } from "lucide-react";
import { trapTab } from "@/lib/focus-trap";
import { ADMIN_NAV, currentNav, type NavItem, type NavSection } from "@/lib/admin-nav";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const ICON: Record<NavSection["key"], LucideIcon> = { inicio: Home, pedidos: ShoppingBag, productos: Package, clientes: Users, tienda: Store };

export function Sidebar({ storeName, storeSlug, pendingOrders, userName, sizes = false }: { storeName: string; storeSlug: string; pendingOrders: number; userName: string; sizes?: boolean }) {
  const pathname = usePathname();
  const here = currentNav(pathname);
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [pathname]);
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheet.current?.focus();
    const onKey = (e: KeyboardEvent) => (e.key === "Escape" ? setMenu(false) : trapTab(e, sheet.current));
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [menu]);

  const visible = (items: NavItem[]) => items.filter((it) => !it.sizes || sizes);

  /** expanded: en el menú del celular se ve todo; en escritorio, solo la sección abierta. */
  const nav = (expanded: boolean) => (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4" aria-label="Panel">
      {ADMIN_NAV.map((s) => {
        const active = here.section?.key === s.key;
        const Icon = ICON[s.key];
        const items = visible(s.items);
        return (
          <div key={s.key}>
            <Link
              href={s.href}
              aria-current={here.href === s.href ? "page" : undefined}
              className={cn("flex h-11 items-center gap-3 rounded-[10px] px-3 text-[16px] font-bold transition-colors", active ? "bg-fondo" : "hover:bg-fondo")}
            >
              <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 1.9} />
              <span className="flex-1">{s.label}</span>
              {s.key === "pedidos" && pendingOrders > 0 ? (
                <span className="tabular rounded-md bg-[var(--brand)] px-1.5 text-[13px] font-bold leading-5 text-[var(--brand-contrast)]">{pendingOrders}<span className="sr-only"> sin terminar</span></span>
              ) : null}
            </Link>
            {items.length && (active || expanded) ? (
              <ul className="mb-2 mt-0.5 flex flex-col">
                {items.filter((it) => it.href !== s.href || s.key === "tienda").map((it) => {
                  const on = here.href === it.href;
                  return (
                    <li key={it.href}>
                      <Link href={it.href} aria-current={on ? "page" : undefined} className={cn("flex h-10 items-center rounded-[10px] pl-11 pr-3 text-[15px] transition-colors", on ? "font-bold text-texto" : "text-texto-2 hover:bg-fondo hover:text-texto")}>
                        {it.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        );
      })}
    </nav>
  );

  const logout = (
    <form action="/salir" method="post" className="flex items-center justify-between gap-3 border-t border-borde px-6 py-3">
      <p className="min-w-0 truncate text-[14px] text-texto-2">{userName}</p>
      <button className="flex h-10 shrink-0 items-center gap-2 rounded-[10px] px-2 text-[14.5px] font-semibold hover:bg-fondo">
        <LogOut className="h-4 w-4" /> Salir
      </button>
    </form>
  );

  const tabs = here.section ? visible(here.section.items) : [];

  return (
    <>
      {/* Celular: barra superior con el color de la tienda */}
      <div className="sticky top-0 z-30 bg-[var(--brand)] pt-[env(safe-area-inset-top)] text-[var(--brand-contrast)] lg:hidden">
        <div className="flex h-14 items-center justify-between gap-3 pl-4 pr-1.5">
          <Link href="/admin" className="min-w-0 truncate font-display text-[21px] leading-tight">{storeName}</Link>
          <div className="flex shrink-0 items-center">
            <a href={`/${storeSlug}`} target="_blank" rel="noreferrer" className="flex h-11 items-center px-2.5 text-[15px] font-semibold">Ver tienda</a>
            <button type="button" onClick={() => setMenu(true)} aria-expanded={menu} aria-label="Abrir menú" className="grid h-11 w-11 place-items-center">
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Celular: páginas de la sección */}
      {tabs.length > 1 ? (
        <nav aria-label={here.section?.label} className="sin-barra overflow-x-auto border-b border-borde bg-superficie lg:hidden">
          <ul className="flex w-max px-2">
            {tabs.map((it) => {
              const on = here.href === it.href;
              return (
                <li key={it.href}>
                  <Link href={it.href} aria-current={on ? "page" : undefined} className={cn("relative flex h-12 items-center px-3 text-[15px]", on ? "font-bold after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:bg-texto" : "text-texto-2")}>{it.label}</Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}

      {/* Celular: las 5 secciones */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-borde bg-superficie pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Secciones">
        {ADMIN_NAV.map((s) => {
          const active = here.section?.key === s.key;
          const Icon = ICON[s.key];
          return (
            <Link key={s.key} href={s.href} aria-current={active ? "true" : undefined} className={cn("flex h-16 flex-col items-center justify-center gap-1 text-[12.5px]", active ? "font-bold text-texto" : "font-medium text-texto-2")}>
              <span className="relative">
                <Icon className="h-[23px] w-[23px]" strokeWidth={active ? 2.5 : 1.8} />
                {s.key === "pedidos" && pendingOrders > 0 ? (
                  <span className="tabular absolute -right-3 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--brand)] px-1 text-[11.5px] font-bold text-[var(--brand-contrast)]">{pendingOrders > 99 ? "99+" : pendingOrders}</span>
                ) : null}
              </span>
              {s.label}
            </Link>
          );
        })}
      </nav>

      {menu ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="velo absolute inset-0 bg-black/45" onClick={() => setMenu(false)} aria-hidden />
          <div ref={sheet} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Menú" className="cajon-der absolute inset-y-0 right-0 flex w-[min(320px,88vw)] flex-col bg-superficie outline-none">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-borde pl-6 pr-1.5">
              <Logo />
              <button type="button" onClick={() => setMenu(false)} className="grid h-11 w-11 place-items-center" aria-label="Cerrar menú"><X className="h-6 w-6" /></button>
            </div>
            {nav(true)}
            {logout}
          </div>
        </div>
      ) : null}

      {/* Escritorio */}
      <aside className="sticky top-0 hidden h-dvh w-[256px] shrink-0 flex-col bg-superficie lg:flex">
        <div className="bg-[var(--brand)] px-6 pb-5 pt-6 text-[var(--brand-contrast)]">
          <Link href="/admin" className="block break-words font-display text-[25px] leading-[1.05]">{storeName}</Link>
          <a href={`/${storeSlug}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-[15px] font-semibold underline-offset-4 hover:underline">Ver tienda <ExternalLink className="h-4 w-4" /></a>
        </div>
        {nav(false)}
        {logout}
        <p className="px-6 pb-4"><Logo className="text-[17px]" /></p>
      </aside>
    </>
  );
}
