import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { relevantFilterFields, type ActiveFilter } from "./catalog-filters";
import type { AttributeField } from "./verticals";

/**
 * Filtros a mostrar en una vista del catálogo: los que usa algún producto de toda la vista (no solo de los
 * cargados), más los activos. `where` va sin los filtros por atributo, para no esconder los demás al elegir uno.
 */
export async function filterFieldsFor(fields: AttributeField[], where: Prisma.ProductWhereInput, active: ActiveFilter[]): Promise<AttributeField[]> {
  if (!fields.length) return [];
  const rows = await db.product.findMany({ where, select: { attributes: true } });
  return relevantFilterFields(fields, rows, active);
}
