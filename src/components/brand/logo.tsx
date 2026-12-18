import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

/** Marca: el nombre en minúscula. Sobre claro, "shop" lleva un filete lima abajo; sobre oscuro, "shop" va en lima. */
export function Logo({ className, tone = "ink" }: { className?: string; tone?: "ink" | "light" }) {
  const [, head, tail] = /^(.*?)(shop)?$/.exec(BRAND.name.toLowerCase()) ?? [];
  return (
    <span className={cn("inline-flex font-display text-[25px] font-black italic leading-none tracking-[-0.03em] [font-stretch:112%] [font-variation-settings:'wdth'_112]", tone === "light" ? "text-white" : "text-texto", className)}>
      {head}
      {tail ? <span className={tone === "light" ? "text-lima" : "shadow-[inset_0_-0.24em_0_var(--color-lima)]"}>{tail}</span> : null}
    </span>
  );
}
