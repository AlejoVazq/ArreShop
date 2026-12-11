import { cn } from "@/lib/utils";

/** Foto del producto o, si no tiene, una etiqueta de papel madera con la inicial. */
export function ProductThumb({ url, name, className, rounded = "rounded-[10px]" }: { url?: string | null; name: string; className?: string; rounded?: string }) {
  if (url)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={url} alt={name} className={cn("aspect-square w-full bg-paper-2 object-cover", rounded, className)} loading="lazy" />;
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  return (
    <div className={cn("kraft-surface @container grid aspect-square w-full place-items-center", rounded, className)} aria-label={name} role="img">
      <span className="font-wide text-[26cqw] font-extrabold text-kraft-ink/70">{initials}</span>
    </div>
  );
}
