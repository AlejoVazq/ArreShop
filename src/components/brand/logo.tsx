import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

/** Marca: el nombre en minúscula. Sobre claro, "shop" lleva un filete lima abajo; sobre oscuro, "shop" va en lima. */
/** animado: se plotea al cargar y el filete se estira (una vez, respeta "reducir movimiento"). */
export function Logo({ className, tone = "ink", animado = false }: { className?: string; tone?: "ink" | "light"; animado?: boolean }) {
  const [, head, tail] = /^(.*?)(shop)?$/.exec(BRAND.name.toLowerCase()) ?? [];
  return (
    <span className={cn("inline-flex font-display text-[25px] font-black italic leading-none tracking-[-0.03em] [font-stretch:112%] [font-variation-settings:'wdth'_112]", tone === "light" ? "text-white" : "text-texto", animado && "logo-entra", className)}>
      {head}
      {tail ? <span className={tone === "light" ? "text-lima" : "logo-filete"}>{tail}</span> : null}
    </span>
  );
}
