import { wrap } from "@/components/store/styles";
import { cn } from "@/lib/utils";

/** Catálogo cargando: la misma grilla, en gris. Solo en la lista: en una ficha taparía el 404 de un producto que no existe. */
export default function Loading() {
  return (
    <div className={cn(wrap, "py-8 sm:py-10")} role="status">
      <span className="sr-only">Cargando productos…</span>
      <div className="h-9 w-56 rounded-[6px] bg-t-soft" />
      <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i}>
            <div className="aspect-[var(--foto,1/1)] rounded-[6px] bg-t-soft" />
            <div className="mt-3 h-4 w-4/5 rounded bg-t-soft" />
            <div className="mt-2 h-4 w-2/5 rounded bg-t-soft" />
          </div>
        ))}
      </div>
    </div>
  );
}
