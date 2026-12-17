"use client";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { desplazar } from "@/lib/movimiento";
import { cn } from "@/lib/utils";

export type Slide = { key: string; tags: string[]; node: ReactNode };

/**
 * Carrusel horizontal: se desliza con el dedo, la rueda o las flechas, con una barra que muestra cuánto falta.
 * Con `tabs` filtra las tarjetas (por ejemplo, por sección) sin recargar.
 */
export function Carousel({ label, slides, tabs, wide = false }: { label: string; slides: Slide[]; tabs?: { key: string; label: string }[]; wide?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState("todo");
  const [pos, setPos] = useState({ start: true, end: false, progress: 0, visible: 1 });
  const shown = tab === "todo" ? slides : slides.filter((s) => s.tags.includes(tab));

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setPos({ start: el.scrollLeft <= 2, end: el.scrollLeft >= max - 2, progress: max > 0 ? el.scrollLeft / max : 1, visible: el.scrollWidth ? el.clientWidth / el.scrollWidth : 1 });
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: 0 });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure, tab]);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: desplazar() });
  };

  const arrow = "grid h-10 w-10 place-items-center rounded-full border border-t-line bg-white transition-[opacity,border-color,transform] hover:border-t-ink active:scale-95 disabled:pointer-events-none disabled:opacity-30";
  const bar = Math.min(1, Math.max(0.12, pos.visible));

  return (
    <div role="region" aria-roledescription="carrusel" aria-label={label}>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {tabs && tabs.length > 1 ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label={`Filtrar ${label.toLowerCase()}`}>
            {[{ key: "todo", label: "Todo" }, ...tabs].map((t) => (
              <button
                key={t.key}
                type="button"
                aria-pressed={tab === t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  "h-9 rounded-full border px-4 text-[14px] font-semibold transition-colors",
                  tab === t.key ? "border-transparent bg-[var(--brand)] text-[var(--brand-contrast)]" : "border-t-line hover:border-t-ink",
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        ) : <span />}
        <div className="hidden gap-2 sm:flex">
          <button type="button" className={arrow} onClick={() => go(-1)} disabled={pos.start} aria-label="Anteriores"><ArrowLeft className="h-4 w-4" /></button>
          <button type="button" className={arrow} onClick={() => go(1)} disabled={pos.end} aria-label="Siguientes"><ArrowRight className="h-4 w-4" /></button>
        </div>
      </div>
      <div ref={track} onScroll={measure} className="sin-barra -mx-4 mt-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:scroll-px-0 sm:gap-5 sm:px-0">
        {shown.map((s) => (
          <div key={s.key} className={cn("carrusel-item shrink-0 snap-start", wide ? "w-[82%] sm:w-[48%] lg:w-[32%]" : "w-[46%] sm:w-[31%] lg:w-[23.2%]")}>
            {s.node}
          </div>
        ))}
      </div>
      {pos.visible < 0.999 ? (
        <div className="mx-auto mt-4 h-1 max-w-56 overflow-hidden rounded-full bg-t-line" aria-hidden>
          <div className="h-full rounded-full bg-[var(--brand)] transition-[margin] duration-150" style={{ width: `${bar * 100}%`, marginLeft: `${pos.progress * (1 - bar) * 100}%` }} />
        </div>
      ) : null}
    </div>
  );
}
