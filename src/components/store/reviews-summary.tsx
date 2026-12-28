import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const fmt = (n: number) => n.toLocaleString("es-AR", { maximumFractionDigits: 1 });

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} aria-hidden>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className="h-4 w-4" strokeWidth={1.5} fill={i <= Math.round(value) ? "currentColor" : "none"} />
      ))}
    </span>
  );
}

/** Estrellas y cantidad junto al título; lleva a la lista de opiniones. */
export function ReviewsSummaryView({ count, average }: { count: number; average: number }) {
  return (
    <a href="#opiniones" className="mt-2 inline-flex items-center gap-2 text-[14px] hover:underline">
      <Stars value={average} />
      <span><b className="tabular">{fmt(average)}</b> <span className="text-t-ink-2">({count} {count === 1 ? "opinión" : "opiniones"})</span></span>
      <span className="sr-only">{fmt(average)} de 5 estrellas</span>
    </a>
  );
}

export function ReviewsListView({ count, average, reviews }: { count: number; average: number; reviews: { id: string; rating: number; text: string | null; authorName: string; createdAt: Date }[] }) {
  return (
    <section id="opiniones" className="mt-16 scroll-mt-28">
      <h2 className="flex flex-wrap items-baseline gap-x-3 border-b border-t-line pb-3 text-[22px] font-bold tracking-[-0.015em]">
        Opiniones
        <span className="text-[15px] font-normal text-t-ink-2"><b className="tabular text-t-ink">{fmt(average)}</b> de 5 · {count} {count === 1 ? "opinión" : "opiniones"}</span>
      </h2>
      <ul className="mt-2 divide-y divide-t-line">
        {reviews.map((r) => (
          <li key={r.id} className="py-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Stars value={r.rating} />
              <span className="sr-only">{r.rating} de 5 estrellas</span>
              <span className="font-semibold">{r.authorName}</span>
              <span className="text-[13px] text-t-ink-2">{r.createdAt.toLocaleDateString("es-AR", { month: "long", year: "numeric", timeZone: "America/Argentina/Buenos_Aires" })}</span>
            </div>
            {r.text ? <p className="mt-2 max-w-[68ch] text-[15px] leading-relaxed">{r.text}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
