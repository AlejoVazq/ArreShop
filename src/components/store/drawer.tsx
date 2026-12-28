"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useNovedades } from "./novedades";
import { trapTab } from "@/lib/focus-trap";

/** Cajón lateral con velo, montado al final de la tienda (#store-root, fuera del header sticky: así ningún sticky/fixed le pasa por encima).
 *  Cierra con Escape, con el velo y con la X; atrapa el foco y bloquea el scroll del fondo. */
export function Drawer({ open, onClose, side = "right", title, children, footer }: {
  open: boolean;
  onClose: () => void;
  /** "sheet": desde abajo en celular, cajón derecho en pantallas más grandes. */
  side?: "left" | "right" | "sheet";
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const nuevo = useNovedades();
  // Queda montado mientras se va.
  const [montado, setMontado] = useState(open);
  if (open && !montado) setMontado(true);
  useEffect(() => {
    if (open) return;
    const t = setTimeout(() => setMontado(false), nuevo ? 280 : 0);
    return () => clearTimeout(t);
  }, [open, nuevo]);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => (e.key === "Escape" ? onClose() : trapTab(e, panel.current));
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);
  if (!open && (!montado || !nuevo)) return null;
  const cierra = !open || undefined;
  return createPortal(
    <div className={cn("fixed inset-0 z-50", cierra && "pointer-events-none")} inert={cierra}>
      <div data-cierra={cierra} className={cn("absolute inset-0 bg-black/40", nuevo ? "velo-nuevo" : "velo")} onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        data-cierra={cierra}
        data-lado={side === "left" ? "izq" : side === "right" ? "der" : "abajo"}
        className={cn(
          "absolute flex flex-col bg-white text-t-ink outline-none",
          nuevo ? "cajon" : side === "sheet" ? "cajon-hoja" : side === "right" ? "cajon-der" : "cajon-izq",
          side === "sheet" ? "inset-x-0 bottom-0 max-h-[88dvh] rounded-t-[14px] sm:inset-y-0 sm:left-auto sm:right-0 sm:h-full sm:max-h-none sm:w-[460px] sm:rounded-none sm:border-l sm:border-t-line" : "top-0 h-full w-[min(420px,88vw)]",
          side === "right" && "right-0 border-l border-t-line",
          side === "left" && "left-0 border-r border-t-line",
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-t-line px-5">
          <p className="text-[17px] font-bold">{title}</p>
          <button onClick={onClose} className="-mr-2 grid h-11 w-11 place-items-center rounded-[6px] hover:bg-t-soft" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer ? <div className="shrink-0 border-t border-t-line p-5">{footer}</div> : null}
      </div>
    </div>,
    document.getElementById("store-root") ?? document.body,
  );
}
