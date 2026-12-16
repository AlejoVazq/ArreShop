"use client";
import { useImperativeHandle, useRef, useState, type ReactNode, type Ref } from "react";
import { colorHex, isColorOption, isSizeOption } from "@/lib/domain/colors";
import { askFor, isAvailable } from "@/lib/domain/variant-select";
import { cn } from "@/lib/utils";
import { useChoice } from "./choice";

export type PickerHandle = { nudge: () => void };

/** Opciones del producto. `nudge()` señala la que falta elegir: la trae a la vista, la sacude y lo dice en texto. */
export function VariantPicker({ ref, sizeGuide, swatches = false, className }: {
  ref?: Ref<PickerHandle>;
  /** Va junto al título del talle. */
  sizeGuide?: ReactNode;
  /** Muestra el color además del nombre (estilo Urbana). */
  swatches?: boolean;
  className?: string;
}) {
  const { options, variants, sel, pick, missing } = useChoice();
  const sets = useRef<(HTMLDivElement | null)[]>([]);
  const [asked, setAsked] = useState(false);

  useImperativeHandle(ref, () => ({
    nudge() {
      const el = sets.current[options.findIndex((o) => o.name === missing)];
      if (!el) return;
      setAsked(true);
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "center", behavior: still ? "auto" : "smooth" });
      if (!still) el.animate([0, -7, 6, -4, 2, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 340, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
      el.querySelector<HTMLButtonElement>("button[data-valor]")?.focus({ preventScroll: true });
    },
  }), [options, missing]);

  return (
    <div className={className}>
      {options.map((o, i) => {
        const size = isSizeOption(o.name);
        const warn = asked && missing === o.name;
        return (
          <div role="group" aria-label={o.name} key={o.name} ref={(el) => { sets.current[i] = el; }} className="mt-6">
            <div className="mb-2.5 flex items-center justify-between gap-3">
            <p className="min-w-0 text-[14.5px]">
              <span className="font-bold">{o.name}</span>
              {sel[i] ? <span className="text-t-ink-2"> · {sel[i]}</span> : null}
              <span role="status" className="font-semibold text-bad">{warn ? ` · ${askFor(o.name)} para seguir` : ""}</span>
            </p>
            {size && sizeGuide ? <div className="-my-3 shrink-0">{sizeGuide}</div> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              {o.values.map((val) => {
                const on = sel[i] === val;
                const ok = isAvailable(variants, sel, i, val);
                const hex = swatches && isColorOption(o.name) ? colorHex(val) : null;
                return (
                  <button
                    key={val}
                    type="button"
                    data-valor
                    onClick={() => pick(i, val)}
                    className={cn(
                      "inline-flex h-11 min-w-12 items-center justify-center gap-2 rounded-[6px] border px-4 text-[15px] font-semibold transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97]",
                      hex && "pl-2.5",
                      on ? "border-t-ink bg-t-ink text-white" : "border-t-line-strong hover:border-t-ink",
                      warn && !on && ok && "border-bad",
                      !ok && "line-through decoration-1",
                      !ok && !on && "border-dashed text-t-ink-2",
                    )}
                    aria-pressed={on}
                    aria-label={ok ? val : `${val} (sin stock)`}
                  >
                    {hex ? <span aria-hidden className={cn("h-5 w-5 rounded-full border", on ? "border-white/70" : "border-black/20")} style={{ background: hex }} /> : null}
                    {val}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
