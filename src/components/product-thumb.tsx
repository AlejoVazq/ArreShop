import { cn } from "@/lib/utils";

/** Foto del producto o, si no tiene, un cuadro neutro con las iniciales (sirve en la tienda y en el panel). */
export function ProductThumb({ url, name, className, rounded = "rounded-[6px]" }: { url?: string | null; name: string; className?: string; rounded?: string }) {
  if (url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={name} className={cn("aspect-[var(--foto,1/1)] w-full bg-black/[0.04] object-cover", rounded, className)} loading="lazy" />;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  return (
    <div className={cn("@container grid aspect-[var(--foto,1/1)] w-full place-items-center bg-black/[0.045]", rounded, className)} aria-label={name} role="img">
      <span aria-hidden className="text-[24cqw] font-bold tracking-[-0.03em] text-black/60">{initials}</span>
    </div>
  );
}
