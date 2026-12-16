import { Droplets, Home, PawPrint, Ruler, Sprout, Sun, Tag, Zap, type LucideIcon } from "lucide-react";
import { getVertical } from "@/lib/verticals";

const ICONS: Record<string, LucideIcon> = { sun: Sun, droplet: Droplets, home: Home, paw: PawPrint, tag: Tag, sprout: Sprout, ruler: Ruler, zap: Zap };

/** Ficha del rubro en la página de producto: los campos con ícono van en fichas, el resto en una lista.
 *  Solo muestra claves que el rubro actual conoce (las viejas quedan guardadas pero ocultas). */
export function ProductSpecsView({ attributes, vertical, plain = false }: { attributes: unknown; vertical: string | null; /** Sin título ni margen: va dentro de un acordeón. */ plain?: boolean }) {
  const v = getVertical(vertical);
  const a = (attributes && typeof attributes === "object" ? attributes : {}) as Record<string, unknown>;
  const rows = v.attributeFields
    .filter((f) => a[f.key] !== undefined && a[f.key] !== "")
    .map((f) => ({ f, value: f.type === "boolean" ? (a[f.key] === true ? "Sí" : "No") : String(a[f.key]) }));
  if (!rows.length) return null;
  const tiles = rows.filter((r) => r.f.icon && ICONS[r.f.icon]);
  const list = rows.filter((r) => !(r.f.icon && ICONS[r.f.icon]));
  return (
    <section className={plain ? "-mt-3" : "mt-8"} aria-label={v.specsTitle}>
      {plain ? null : <h2 className="text-[13px] font-bold uppercase tracking-[0.08em] text-t-ink-2">{v.specsTitle}</h2>}
      {tiles.length ? (
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {tiles.map(({ f, value }) => {
            const Icon = ICONS[f.icon!];
            const negative = f.type === "boolean" && value === "No";
            return (
              <li key={f.key} className="flex flex-col gap-1.5 rounded-[6px] border border-t-line px-3 py-3">
                <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                <span className="text-[12.5px] text-t-ink-2">{f.label}</span>
                <span className="text-[14.5px] font-semibold leading-tight">{f.type === "boolean" ? (negative ? "No" : "Sí") : value}</span>
              </li>
            );
          })}
        </ul>
      ) : null}
      {list.length ? (
        <dl className="mt-3 divide-y divide-t-line border-y border-t-line text-[15px]">
          {list.map(({ f, value }) => (
            <div key={f.key} className="flex justify-between gap-4 py-2.5">
              <dt className="text-t-ink-2">{f.label}</dt>
              <dd className="text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}
