import type { Vertical } from "./verticals";

export type ActiveFilter = { key: string; value: string | boolean };

/** Lee los filtros de la URL (?luz=Sombra&mascotas=si) y se queda solo con valores válidos del rubro. */
export function activeFilters(v: Vertical, sp: Record<string, string | string[] | undefined>): ActiveFilter[] {
  const out: ActiveFilter[] = [];
  for (const f of v.attributeFields) {
    if (f.type === "text" || !f.filterable) continue;
    const raw = sp[f.key];
    if (typeof raw !== "string" || !raw) continue;
    if (f.type === "select" && f.options.includes(raw)) out.push({ key: f.key, value: raw });
    if (f.type === "boolean" && raw === "si") out.push({ key: f.key, value: true });
  }
  return out;
}
