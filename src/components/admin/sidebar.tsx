"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Home, ShoppingBag, Package, Tags, Users, TicketPercent, Palette, Truck, Wallet, FileText, Settings, CreditCard, ExternalLink, Menu, X, LogOut,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

const groups = [
  { items: [
    { href: "/admin", label: "Inicio", icon: Home, exact: true },
    { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingBag, badge: "orders" },
    { href: "/admin/productos", label: "Productos", icon: Package },
    { href: "/admin/categorias", label: "Categorías", icon: Tags },
    { href: "/admin/clientes", label: "Clientes", icon: Users },
    { href: "/admin/cupones", label: "Cupones", icon: TicketPercent },
  ] },
  { title: "Tu tienda", items: [
    { href: "/admin/diseno", label: "Diseño", icon: Palette },
    { href: "/admin/pagos", label: "Medios de pago", icon: Wallet },
    { href: "/admin/envios", label: "Envíos", icon: Truck },
    { href: "/admin/paginas", label: "Páginas", icon: FileText },
    { href: "/admin/configuracion", label: "Datos del local", icon: Settings },
    { href: "/admin/plan", label: "Mi plan", icon: CreditCard },
  ] },
] as const;

export function Sidebar({ storeName, storeSlug, pendingOrders, userName }: { storeName: string; storeSlug: string; pendingOrders: number; userName: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const nav = (
    <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
      {groups.map((g, gi) => (
        <div key={gi}>
          {"title" in g ? <p className="px-3 pb-1.5 text-[12.5px] font-semibold text-muted">{g.title}</p> : null}
          <ul className="flex flex-col gap-0.5">
            {g.items.map((it) => {
              const active = "exact" in it && it.exact ? pathname === it.href : pathname.startsWith(it.href);
              const Icon = it.icon;
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[15px] font-medium transition-colors",
                      active ? "bg-ink text-white" : "text-char hover:bg-paper-2",
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
                    <span className="flex-1">{it.label}</span>
                    {"badge" in it && pendingOrders > 0 ? (
                      <span className={cn("tabular rounded-full px-2 text-[12px] font-bold", active ? "bg-white text-ink" : "bg-kraft text-kraft-ink")}>{pendingOrders}</span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const top = (
    <div className="border-b border-line px-5 py-4">
      <Logo />
      <a href={`/${storeSlug}`} target="_blank" className="mt-4 flex items-center justify-between gap-2 rounded-[10px] bg-kraft-pale px-3 py-2.5 text-[14px] font-semibold text-kraft-ink hover:bg-kraft-light">
        <span className="truncate">{storeName}</span>
        <span className="flex shrink-0 items-center gap-1 text-[13px]">
          Ver tienda <ExternalLink className="h-3.5 w-3.5" />
        </span>
      </a>
    </div>
  );

  const bottom = (
    <form action="/salir" method="post" className="border-t border-line px-3 py-3">
      <p className="truncate px-3 pb-1 text-[13px] text-muted">{userName}</p>
      <button className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2 text-[15px] font-medium text-muted hover:bg-paper-2 hover:text-char">
        <LogOut className="h-[18px] w-[18px]" /> Salir
      </button>
    </form>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-paper/95 px-4 backdrop-blur lg:hidden">
        <button onClick={() => setOpen(true)} className="-ml-2 grid h-10 w-10 place-items-center rounded-lg hover:bg-paper-2" aria-label="Abrir menú">
          <Menu className="h-5 w-5" />
        </button>
        <Logo />
        <a href={`/${storeSlug}`} target="_blank" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-paper-2" aria-label="Ver tienda">
          <ExternalLink className="h-5 w-5" />
        </a>
      </div>
      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-40 lg:hidden", open ? "pointer-events-auto" : "pointer-events-none")} aria-hidden={!open}>
        <div className={cn("absolute inset-0 bg-char/40 transition-opacity duration-200", open ? "opacity-100" : "opacity-0")} onClick={() => setOpen(false)} />
        <aside className={cn("absolute inset-y-0 left-0 flex w-[290px] flex-col bg-white shadow-[var(--shadow-lift)] transition-transform duration-300 ease-[var(--ease-out-expo)]", open ? "translate-x-0" : "-translate-x-full")}>
          <button onClick={() => setOpen(false)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg hover:bg-paper-2" aria-label="Cerrar menú">
            <X className="h-5 w-5" />
          </button>
          {top}
          {nav}
          {bottom}
        </aside>
      </div>
      {/* Desktop */}
      <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 flex-col border-r border-line bg-white lg:flex">
        {top}
        {nav}
        {bottom}
      </aside>
    </>
  );
}
