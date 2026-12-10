"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "./cart";
import { cn } from "@/lib/utils";

export function StoreHeader({ slug, name, logoUrl, categories }: { slug: string; name: string; logoUrl: string | null; categories: { name: string; slug: string }[] }) {
  const { count, lastAdded } = useCart();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const [bump, setBump] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => { setOpen(false); setSearch(false); }, [pathname]);
  useEffect(() => {
    if (!lastAdded) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 450);
    return () => clearTimeout(t);
  }, [lastAdded]);

  return (
    <header className="sticky top-0 z-30 border-b border-black/[0.07] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <button className="-ml-2 grid h-10 w-10 place-items-center rounded-lg hover:bg-black/5 md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menú">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <Link href={`/${slug}`} className="flex min-w-0 items-center">
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logoUrl} alt={name} className="h-9 max-w-40 object-contain" />
          ) : (
            <span className="truncate text-[19px] font-bold tracking-[-0.01em]">{name}</span>
          )}
        </Link>
        <nav className="ml-6 hidden items-center gap-1 md:flex">
          <Link href={`/${slug}/productos`} className="rounded-lg px-3 py-2 text-[15px] font-medium hover:bg-black/5">Productos</Link>
          {categories.slice(0, 5).map((c) => (
            <Link key={c.slug} href={`/${slug}/productos?cat=${c.slug}`} className="rounded-lg px-3 py-2 text-[15px] font-medium text-black/70 hover:bg-black/5 hover:text-black">
              {c.name}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button className="grid h-10 w-10 place-items-center rounded-lg hover:bg-black/5" onClick={() => setSearch((v) => !v)} aria-label="Buscar">
            <Search className="h-5 w-5" />
          </button>
          <Link href={`/${slug}/carrito`} className={cn("relative grid h-10 w-10 place-items-center rounded-lg hover:bg-black/5 transition-transform", bump && "scale-110")} aria-label={`Carrito, ${count} productos`}>
            <ShoppingBag className="h-5 w-5" />
            {count > 0 ? (
              <span className="tabular absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[11px] font-bold" style={{ background: "var(--brand)", color: "var(--brand-contrast)" }}>
                {count}
              </span>
            ) : null}
          </Link>
        </div>
      </div>
      {search ? (
        <form
          className="mx-auto max-w-6xl px-4 pb-3 sm:px-6"
          onSubmit={(e) => {
            e.preventDefault();
            const q = new FormData(e.currentTarget).get("q");
            router.push(`/${slug}/productos?q=${encodeURIComponent(String(q || ""))}`);
          }}
        >
          <input name="q" autoFocus placeholder="¿Qué estás buscando?" className="h-11 w-full rounded-xl border border-black/15 bg-white px-4 outline-none focus:border-[var(--brand)]" />
        </form>
      ) : null}
      {open ? (
        <nav className="border-t border-black/[0.07] px-2 py-2 md:hidden">
          <Link href={`/${slug}/productos`} className="block rounded-lg px-3 py-3 text-[16px] font-semibold hover:bg-black/5">Todos los productos</Link>
          {categories.map((c) => (
            <Link key={c.slug} href={`/${slug}/productos?cat=${c.slug}`} className="block rounded-lg px-3 py-3 text-[16px] hover:bg-black/5">
              {c.name}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
