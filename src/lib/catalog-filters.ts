import type { Prisma } from "@prisma/client";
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

/** Valores de la ficha que cumplen un filtro: "Hombre" también trae lo Unisex. */
export function filterValues(v: Vertical, f: ActiveFilter): (string | boolean)[] {
  const field = v.attributeFields.find((x) => x.key === f.key);
  const all = field?.type === "select" ? field.matchAll : undefined;
  return all && all.in.includes(String(f.value)) ? [f.value, all.value] : [f.value];
}

export function filterWhere(v: Vertical, f: ActiveFilter): Prisma.ProductWhereInput {
  return { OR: filterValues(v, f).map((value) => ({ attributes: { path: [f.key], equals: value } })) };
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
