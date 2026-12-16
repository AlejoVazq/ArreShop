"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { trapTab } from "@/lib/focus-trap";
import {
  BadgePercent, Layers, Ruler, Home, ShoppingBag, ShoppingCart, Award, MessageSquareText, Package, Tags, Users, TicketPercent, Palette, Truck, Wallet, FileText, Settings, CreditCard, ExternalLink, LogOut, MoreHorizontal, X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: LucideIcon; exact?: boolean; badge?: boolean; /** Solo en rubros con talles (o si la tienda ya tiene guías). */ sizes?: boolean };

const groups: { title: string; items: Item[] }[] = [
  { title: "Vender", items: [
    { href: "/admin", label: "Inicio", icon: Home, exact: true },
    { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingBag, badge: true },
    { href: "/admin/carritos", label: "Carritos abandonados", icon: ShoppingCart },
    { href: "/admin/cupones", label: "Cupones", icon: TicketPercent },
    { href: "/admin/promociones", label: "Promociones", icon: BadgePercent },
  ] },
  { title: "Catálogo", items: [
    { href: "/admin/productos", label: "Productos", icon: Package },
    { href: "/admin/categorias", label: "Categorías", icon: Tags },
    { href: "/admin/colecciones", label: "Colecciones", icon: Layers },
    { href: "/admin/talles", label: "Guías de talles", icon: Ruler, sizes: true },
  ] },
  { title: "Clientes", items: [
    { href: "/admin/clientes", label: "Clientes", icon: Users },
    { href: "/admin/puntos", label: "Puntos", icon: Award },
    { href: "/admin/resenas", label: "Reseñas", icon: MessageSquareText },
  ] },
  { title: "Configuración", items: [
    { href: "/admin/diseno", label: "Diseño", icon: Palette },
    { href: "/admin/pagos", label: "Medios de pago", icon: Wallet },
    { href: "/admin/envios", label: "Envíos", icon: Truck },
    { href: "/admin/paginas", label: "Páginas", icon: FileText },
    { href: "/admin/configuracion", label: "Datos del local", icon: Settings },
    { href: "/admin/plan", label: "Mi plan", icon: CreditCard },
  ] },
];

/** Los 4 accesos de la barra inferior en celular; el resto vive en "Más". */
const mobileTabs: Item[] = [
  { href: "/admin", label: "Inicio", icon: Home, exact: true },
  { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingBag, badge: true },
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
];

const isActive = (pathname: string, it: Item) => (it.exact ? pathname === it.href : pathname === it.href || pathname.startsWith(it.href + "/"));

export function Sidebar({ storeName, storeSlug, pendingOrders, userName, sizes = false }: { storeName: string; storeSlug: string; pendingOrders: number; userName: string; sizes?: boolean }) {
  const pathname = usePathname();
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [pathname]);
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!more) return;
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheet.current?.focus();
    const onKey = (e: KeyboardEvent) => (e.key === "Escape" ? setMore(false) : trapTab(e, sheet.current));
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [more]);

  const badge = (active: boolean) =>
    pendingOrders > 0 ? (
      <span className={cn("tabular rounded-[3px] px-1.5 text-[12px] font-bold leading-5", active ? "bg-papel text-verde-osc" : "bg-verde text-white")}>{pendingOrders}</span>
    ) : null;

  const nav = (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4" aria-label="Panel">
      {groups.map((g) => (
        <div key={g.title}>
          <p className="font-rotulo px-3 pb-1.5 text-[11.5px] text-tinta-2">{g.title}</p>
          <ul className="flex flex-col gap-px">
            {g.items.filter((it) => !it.sizes || sizes).map((it) => {
              const active = isActive(pathname, it);
              const Icon = it.icon;
              return (
                <li key={it.href}>
                  <Link
                    href={it.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-10 items-center gap-3 rounded-[4px] px-3 text-[14.5px] font-medium transition-colors",
                      active ? "bg-verde text-white" : "text-tinta hover:bg-papel-2",
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                    <span className="flex-1">{it.label}</span>
                    {it.badge ? badge(active) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const storeLink = (
    <a href={`/${storeSlug}`} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-2 rounded-[4px] border border-filete px-3 py-2.5 text-[14px] font-semibold hover:border-tinta">
      <span className="truncate">{storeName}</span>
      <span className="flex shrink-0 items-center gap-1 text-[13px] text-tinta-2">
        Ver tienda <ExternalLink className="h-3.5 w-3.5" />
      </span>
    </a>
  );

  const logout = (
    <form action="/salir" method="post" className="border-t border-filete px-3 py-3">
      <p className="truncate px-3 pb-1 text-[13px] text-tinta-2">{userName}</p>
      <button className="flex h-10 w-full items-center gap-3 rounded-[4px] px-3 text-[14.5px] font-medium text-tinta-2 hover:bg-papel-2 hover:text-tinta">
        <LogOut className="h-[18px] w-[18px]" /> Salir
      </button>
    </form>
  );

  return (
    <>
      {/* Celular: barra superior */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-filete bg-papel px-4 lg:hidden">
        <Link href="/admin" aria-label="Inicio del panel"><Logo /></Link>
        <a href={`/${storeSlug}`} target="_blank" rel="noreferrer" className="flex h-10 items-center gap-1.5 rounded-[4px] px-2 text-[14px] font-semibold hover:bg-papel-2">
          Ver tienda <ExternalLink className="h-4 w-4" />
        </a>
      </div>

      {/* Celular: barra inferior con 4 accesos y "Más" */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-filete bg-papel pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Accesos">
        {mobileTabs.map((it) => {
          const active = isActive(pathname, it);
          const Icon = it.icon;
          return (
            <Link key={it.href} href={it.href} aria-current={active ? "page" : undefined} className={cn("relative flex h-16 flex-col items-center justify-center gap-1 text-[11.5px] font-semibold", active ? "text-verde" : "text-tinta-2")}>
              {active ? <span className="absolute inset-x-4 top-0 h-[3px] bg-verde" aria-hidden /> : null}
              <span className="relative">
                <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.2 : 1.8} />
                {it.badge && pendingOrders > 0 ? (
                  <span className="tabular absolute -right-2.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-[3px] bg-verde px-1 text-[10.5px] font-bold text-white">{pendingOrders > 99 ? "99+" : pendingOrders}</span>
                ) : null}
              </span>
              {it.label}
            </Link>
          );
        })}
        <button onClick={() => setMore(true)} className={cn("flex h-16 flex-col items-center justify-center gap-1 text-[11.5px] font-semibold", more ? "text-verde" : "text-tinta-2")} aria-expanded={more}>
          <MoreHorizontal className="h-[22px] w-[22px]" strokeWidth={1.8} />
          Más
        </button>
      </nav>

      {/* Celular: hoja "Más" con todo el menú */}
      {more ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="velo absolute inset-0 bg-tinta/40" onClick={() => setMore(false)} aria-hidden />
          <div ref={sheet} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Menú" className="cajon-izq outline-none absolute inset-y-0 left-0 flex w-[min(300px,86vw)] flex-col border-r border-filete bg-papel">
            <div className="flex h-14 items-center justify-between border-b border-filete px-4">
              <Logo />
              <button onClick={() => setMore(false)} className="grid h-11 w-11 place-items-center rounded-[4px] hover:bg-papel-2" aria-label="Cerrar menú">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-3 pt-3">{storeLink}</div>
            {nav}
            {logout}
          </div>
        </div>
      ) : null}

      {/* Escritorio */}
      <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col border-r border-filete bg-papel lg:flex">
        <div className="border-b border-filete px-5 py-4">
          <Link href="/admin" aria-label="Inicio del panel"><Logo /></Link>
          <div className="mt-4">{storeLink}</div>
        </div>
        {nav}
        {logout}
      </aside>
    </>
  );
}
