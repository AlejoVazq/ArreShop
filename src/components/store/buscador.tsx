"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { suggestAction, type Encontrado } from "@/app/[store]/buscar-actions";
import { ProductThumb } from "@/components/product-thumb";
import { formatARS } from "@/lib/domain/money";
import { cn } from "@/lib/utils";

/** Buscador con sugerencias. Flechas para elegir, Enter para entrar; sin elegir, Enter busca en todo el catálogo. */
export function Buscador({ slug, className, autoFocus }: { slug: string; className?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const id = useId();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [items, setItems] = useState<Encontrado[]>([]);
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(-1);
  const pedido = useRef(0);

  function escribir(v: string) {
    setQ(v);
    setOn(-1);
    setOpen(true);
  }
  useEffect(() => {
    const n = ++pedido.current;
    if (!open || q.trim().length < 2) return setItems([]);
    const t = setTimeout(() => {
      suggestAction(slug, q).then((r) => { if (n === pedido.current) setItems(r); }).catch(() => {});
    }, 180);
    return () => clearTimeout(t);
  }, [q, open, slug]);

  const ir = (href: string) => { setOpen(false); router.push(href); };
  const visible = open && items.length > 0;
  return (
    <form
      role="search"
      className={cn("relative", className)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onSubmit={(e) => {
        e.preventDefault();
        ir(on >= 0 && visible ? items[on].href : `/${slug}/productos${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
      }}
    >
      <div className="relative w-full">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-t-ink-2" />
        <input
          name="q" type="search" value={q} autoFocus={autoFocus} autoComplete="off" placeholder="Buscar productos" aria-label="Buscar productos"
          role="combobox" aria-expanded={visible} aria-controls={id} aria-autocomplete="list" aria-activedescendant={visible && on >= 0 ? `${id}-${on}` : undefined}
          onChange={(e) => escribir(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") return setOpen(false);
            if (!visible || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
            e.preventDefault();
            const n = items.length + 1;
            setOn((x) => ((x + 1 + (e.key === "ArrowDown" ? 1 : -1) + n) % n) - 1);
          }}
          className="h-11 w-full rounded-[6px] border border-t-line-strong bg-white pl-10 pr-3 text-[16px] outline-none focus:border-t-ink"
        />
        {visible ? (
          <ul id={id} role="listbox" aria-label="Sugerencias" className="absolute inset-x-0 top-full z-40 mt-1.5 overflow-hidden rounded-[6px] border border-t-line bg-white shadow-[0_14px_32px_-14px_rgb(0_0_0/0.4)]">
            {items.map((x, i) => (
              <li
                key={x.href} id={`${id}-${i}`} role="option" aria-selected={i === on}
                onMouseDown={(e) => e.preventDefault()} onClick={() => ir(x.href)} onMouseMove={() => setOn(i)}
                className={cn("flex min-h-14 cursor-pointer items-center gap-3 px-3 py-2", i === on && "bg-t-soft")}
              >
                {x.price === null ? <span className="grid h-11 w-11 shrink-0 place-items-center"><Search className="h-4 w-4 text-t-ink-2" /></span> : <ProductThumb url={x.image} name={x.name} className="w-11 shrink-0" rounded="rounded-[4px]" />}
                <span className="min-w-0 flex-1 truncate text-[15px]">{x.price === null ? <>Ver todo en <b>{x.name}</b></> : x.name}</span>
                {x.price === null ? null : <b className="tabular shrink-0 text-[14.5px]">{formatARS(x.price)}</b>}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </form>
  );
}
