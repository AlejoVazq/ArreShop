import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

/** Marca: una etiqueta colgante con la inicial, sellada en tinta. */
export function Logo({ className, tone = "ink" }: { className?: string; tone?: "ink" | "light" }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden>
        <path d="M9 4h17a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H9L3 16z" fill={tone === "ink" ? "#1d3b8f" : "#fbf8f2"} />
        <circle cx="9" cy="16" r="2.2" fill={tone === "ink" ? "#fbf8f2" : "#1d3b8f"} />
        <path d="M14.5 21.5v-11l4 6 4-6v11" fill="none" stroke={tone === "ink" ? "#fbf8f2" : "#1d3b8f"} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={cn("font-wide text-[19px] font-extrabold tracking-[-0.02em]", tone === "light" ? "text-paper" : "text-char")}>{BRAND.name}</span>
    </span>
  );
}
