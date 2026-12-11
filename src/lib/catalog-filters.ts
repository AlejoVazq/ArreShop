import type { AttributeField, Vertical } from "./verticals";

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

/**
 * Filtros que tiene sentido mostrar: los que usa algún producto de la vista, más los que ya están activos
 * (para poder sacarlos aunque no haya resultados). En "Grow" no aparecen luz, riego ni ubicación.
 */
export function relevantFilterFields(fields: AttributeField[], products: { attributes: unknown }[], active: ActiveFilter[]): AttributeField[] {
  return fields.filter(
    (f) => active.some((a) => a.key === f.key) || products.some((p) => !!p.attributes && typeof p.attributes === "object" && f.key in (p.attributes as object)),
  );
}
