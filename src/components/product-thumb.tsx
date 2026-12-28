import { cn } from "@/lib/utils";

/** Foto del producto o, si no tiene, su nombre sobre el color de la tienda (sirve en la tienda y en el panel). */
export function ProductThumb({ url, name, className, rounded = "rounded-xl" }: { url?: string | null; name: string; className?: string; rounded?: string }) {
  if (url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={name} className={cn("aspect-[var(--foto,1/1)] w-full bg-black/[0.04] object-cover", rounded, className)} loading="lazy" />;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  return (
    <div className={cn("sin-foto @container grid aspect-[var(--foto,1/1)] w-full place-items-center", rounded, className)} aria-label={name} role="img">
      <span aria-hidden className="sin-foto-nombre line-clamp-4 w-full break-words px-[9cqw] text-center font-bold leading-[1.1] tracking-[-0.02em] text-black/75">{name}</span>
      <span aria-hidden className="sin-foto-iniciales text-[24cqw] font-bold tracking-[-0.03em] text-black/60">{initials}</span>
    </div>
  );
}
