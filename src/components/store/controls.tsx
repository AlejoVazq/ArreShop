"use client";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function QtyStepper({ qty, onChange, max, size = "md" }: { qty: number; onChange: (q: number) => void; max?: number | null; size?: "sm" | "md" }) {
  const h = size === "sm" ? "h-10 w-10" : "h-12 w-11";
  return (
    <div className={cn("inline-flex items-center rounded-[6px] border border-t-line-strong", size === "sm" ? "h-10" : "h-12")}>
      <button type="button" onClick={() => onChange(Math.max(1, qty - 1))} disabled={qty <= 1} className={cn("grid place-items-center disabled:opacity-30", h)} aria-label="Restar uno">
        <Minus className="h-4 w-4" />
      </button>
      <span className="tabular w-7 text-center text-[15px] font-bold" aria-live="polite">{qty}</span>
      <button type="button" onClick={() => onChange(qty + 1)} disabled={max != null && qty >= max} className={cn("grid place-items-center disabled:opacity-30", h)} aria-label="Sumar uno">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
