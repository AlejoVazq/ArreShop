import Link from "next/link";
import { ArrowRight } from "lucide-react";

export type CollectionCard = { id: string; name: string; slug: string; description: string | null; imageUrl: string | null };

/** Colección en la portada: foto a un lado y texto al otro. */
export function CollectionBanner({ storeSlug, c }: { storeSlug: string; c: CollectionCard }) {
  return (
    <Link href={`/${storeSlug}/colecciones/${c.slug}`} className="group grid overflow-hidden rounded-[6px] bg-t-soft sm:grid-cols-2">
      {c.imageUrl ? (
        <span className="block overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.imageUrl} alt="" loading="lazy" className="aspect-square h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02] sm:max-h-[640px]" />
        </span>
      ) : null}
      <span className="flex flex-col justify-center px-5 py-9 sm:px-10 sm:py-14">
        <span className="titulo-urbano max-w-[14ch] text-balance text-[30px] font-bold leading-[1.02] sm:text-[46px]">{c.name}</span>
        {c.description ? <span className="mt-3 max-w-[44ch] text-[15.5px] leading-relaxed text-t-ink-2">{c.description}</span> : null}
        <span className="mt-6 inline-flex items-center gap-2 text-[15.5px] font-bold underline-offset-4 group-hover:underline">Ver la colección <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
      </span>
    </Link>
  );
}
