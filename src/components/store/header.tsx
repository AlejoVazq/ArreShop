"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { Buscador } from "./buscador";
import { useNovedades } from "./novedades";
import { useCart } from "./cart";
import { Drawer } from "./drawer";
import { cn } from "@/lib/utils";

type Cat = { name: string; slug: string; sectionId?: string | null };
type Sec = { id: string; name: string; slug: string; ageRestricted: boolean };

export function StoreHeader({ slug, name, logoUrl, categories, sections = [], collections = [] }: { slug: string; name: string; logoUrl: string | null; categories: Cat[]; sections?: Sec[]; collections?: { name: string; slug: string }[] }) {
  const { count: cartCount, lastAdded, setDrawerOpen } = useCart();
  // El header hidrata dentro de un Suspense, cuando el carrito ya se leyó de localStorage:
  // el contador recién se muestra después de montar para no diferir del HTML del servidor.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const count = mounted ? cartCount : 0;
  const Caja = useNovedades() ? Buscador : SearchBox;
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [bump, setBump] = useState(false);
  const pathname = usePathname();
  const params = useSearchParams();
  const activeCat = pathname === `/${slug}/productos` ? params.get("cat") : null;
  const activeSec = pathname === `/${slug}/productos` ? params.get("seccion") : null;
  // Con secciones, la barra muestra las secciones y las categorías sueltas; el menú agrupa cada categoría bajo su sección.
  const groups = sections.map((sec) => ({ sec, cats: categories.filter((c) => c.sectionId === sec.id) })).filter((g) => g.cats.length);
  const loose = groups.length ? categories.filter((c) => !groups.some((g) => g.sec.id === c.sectionId)) : categories;
  const closeMenu = useCallback(() => setMenu(false), []);
  useEffect(() => { setMenu(false); setSearch(false); }, [pathname, params]);
  useEffect(() => {
    if (!lastAdded) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 450);
    return () => clearTimeout(t);
  }, [lastAdded]);

  return (
    <header className="sticky top-0 z-30 border-b border-t-line bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <button className="-ml-2 grid h-11 w-11 place-items-center rounded-[6px] hover:bg-t-soft md:hidden" onClick={() => setMenu(true)} aria-label="Abrir menú">
          <Menu className="h-5 w-5" />
        </button>
        <Link href={`/${slug}`} className="flex min-w-0 items-center">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={name} className="h-9 max-w-36 object-contain sm:max-w-44" />
          ) : (
            <span className="truncate text-[19px] font-bold tracking-[-0.01em]">{name}</span>
          )}
        </Link>
        <Caja slug={slug} className="mx-6 hidden max-w-sm flex-1 md:flex" />
        <div className="ml-auto flex items-center">
          <button className="grid h-11 w-11 place-items-center rounded-[6px] hover:bg-t-soft md:hidden" onClick={() => setSearch((v) => !v)} aria-label="Buscar" aria-expanded={search}>
            {search ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>
          <button
            onClick={() => setDrawerOpen(true)}
            className={cn("relative grid h-11 w-11 place-items-center rounded-[6px] transition-transform hover:bg-t-soft", bump && "scale-110")}
            aria-label={`Carrito, ${count} ${count === 1 ? "producto" : "productos"}`}
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 ? (
              <span className="tabular absolute right-0.5 top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--brand)] px-1 text-[11px] font-bold text-[var(--brand-contrast)] ring-2 ring-white">
                {count > 99 ? "99+" : count}
              </span>
            ) : null}
          </button>
        </div>
      </div>
      {categories.length ? (
        <nav className="sin-barra mx-auto hidden max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6 md:flex" aria-label="Categorías">
          <NavLink href={`/${slug}/productos`} active={pathname === `/${slug}/productos` && !activeCat && !activeSec}>Todo</NavLink>
          {collections.map((c) => <NavLink key={c.slug} href={`/${slug}/colecciones/${c.slug}`} active={pathname === `/${slug}/colecciones/${c.slug}`}>{c.name}</NavLink>)}
          {groups.map(({ sec }) => (
            <NavLink key={sec.id} href={`/${slug}/productos?seccion=${sec.slug}`} active={activeSec === sec.slug}>
              {sec.name}{sec.ageRestricted ? <AdultTag /> : null}
            </NavLink>
          ))}
          {loose.map((c) => (
            <NavLink key={c.slug} href={`/${slug}/productos?cat=${c.slug}`} active={activeCat === c.slug}>{c.name}</NavLink>
          ))}
        </nav>
      ) : null}
      {search ? <Caja slug={slug} autoFocus className="px-4 pb-3 md:hidden" /> : null}
      <Drawer open={menu} onClose={closeMenu} side="left" title={name}>
        <nav className="flex flex-col p-2" aria-label="Categorías" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) closeMenu(); }}>
          <Link href={`/${slug}`} className="rounded-[6px] px-3 py-3.5 text-[16px] font-semibold hover:bg-t-soft">Inicio</Link>
          <Link href={`/${slug}/productos`} className="rounded-[6px] px-3 py-3.5 text-[16px] font-semibold hover:bg-t-soft">Todos los productos</Link>
          {collections.map((c) => <Link key={c.slug} href={`/${slug}/colecciones/${c.slug}`} className="rounded-[6px] px-3 py-3.5 text-[16px] font-semibold hover:bg-t-soft">{c.name}</Link>)}
          {groups.map(({ sec, cats }) => (
            <div key={sec.id} className="flex flex-col">
              <Link href={`/${slug}/productos?seccion=${sec.slug}`} className="mt-3 flex items-center border-t border-t-line px-3 pb-1 pt-4 text-[12.5px] font-bold uppercase tracking-[0.08em] text-t-ink-2 hover:text-t-ink">
                {sec.name}{sec.ageRestricted ? <AdultTag /> : null}
              </Link>
              {cats.map((c) => (
                <Link key={c.slug} href={`/${slug}/productos?cat=${c.slug}`} className={cn("rounded-[6px] px-3 py-3 text-[16px] hover:bg-t-soft", activeCat === c.slug && "font-bold")}>
                  {c.name}
                </Link>
              ))}
            </div>
          ))}
          {loose.length ? <p className="mt-3 border-t border-t-line px-3 pb-1 pt-4 text-[12.5px] font-bold uppercase tracking-[0.08em] text-t-ink-2">{groups.length ? "Más" : "Categorías"}</p> : null}
          {loose.map((c) => (
            <Link key={c.slug} href={`/${slug}/productos?cat=${c.slug}`} className={cn("rounded-[6px] px-3 py-3 text-[16px] hover:bg-t-soft", activeCat === c.slug && "font-bold")}>
              {c.name}
            </Link>
          ))}
        </nav>
      </Drawer>
    </header>
  );
}

function AdultTag() {
  return <span className="ml-1.5 rounded-[3px] border border-current px-1 text-[10.5px] font-bold leading-[1.4]">+18</span>;
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "relative whitespace-nowrap px-3 pb-3 pt-1 text-[14.5px] font-medium text-t-ink-2 hover:text-t-ink",
        active && "font-bold text-t-ink after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:bg-[var(--brand)]",
      )}
    >
      {children}
    </Link>
  );
}

function SearchBox({ slug, className, autoFocus }: { slug: string; className?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  return (
    <form
      role="search"
      className={cn("relative", className)}
      onSubmit={(e) => {
        e.preventDefault();
        const q = String(new FormData(e.currentTarget).get("q") || "").trim();
        router.push(`/${slug}/productos${q ? `?q=${encodeURIComponent(q)}` : ""}`);
      }}
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-t-ink-2" />
      <input
        name="q"
        type="search"
        defaultValue={params.get("q") ?? ""}
        autoFocus={autoFocus}
        placeholder="Buscar productos"
        aria-label="Buscar productos"
        className="h-11 w-full rounded-[6px] border border-t-line-strong bg-white pl-10 pr-3 text-[16px] outline-none focus:border-t-ink"
      />
    </form>
  );
}
