import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

/** Marca: una manzana del plano con el lote del local marcado en verde. */
export function Logo({ className, tone = "ink" }: { className?: string; tone?: "ink" | "light" }) {
  const block = tone === "ink" ? "#d6dbd1" : "rgb(250 251 248 / 0.28)";
  const edge = tone === "ink" ? "#1d2a24" : "#fafbf8";
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <svg viewBox="0 0 28 28" className="h-7 w-7 shrink-0" aria-hidden>
        <rect x="1" y="1" width="12" height="12" fill={block} />
        <rect x="15" y="1" width="12" height="12" fill={block} />
        <rect x="1" y="15" width="12" height="12" fill={block} />
        <rect x="15" y="15" width="12" height="12" fill="#1f6b4a" />
        <rect x="0.75" y="0.75" width="26.5" height="26.5" fill="none" stroke={edge} strokeWidth="1.5" />
      </svg>
      <span className={cn("font-display text-[21px] leading-none", tone === "light" ? "text-papel" : "text-tinta")}>{BRAND.name}</span>
    </span>
  );
}
