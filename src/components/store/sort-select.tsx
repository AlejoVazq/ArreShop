"use client";
import { useRouter } from "next/navigation";

/** Orden del catálogo: navega al elegir, sin botón "Aplicar". */
export function SortSelect({ value, hrefs }: { value: string; hrefs: Record<string, string> }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-[14px] text-t-ink-2">
      Ordenar
      <select
        value={value}
        onChange={(e) => router.push(hrefs[e.target.value], { scroll: false })}
        className="h-11 rounded-[6px] border border-t-line-strong bg-white px-2.5 text-[14.5px] font-semibold text-t-ink"
      >
        <option value="nuevos">Más nuevos</option>
        <option value="menor-precio">Menor precio</option>
        <option value="mayor-precio">Mayor precio</option>
        <option value="az">A–Z</option>
      </select>
    </label>
  );
}
