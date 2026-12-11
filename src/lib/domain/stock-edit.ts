export type StockEdit = { kind: "none" } | { kind: "delta"; delta: number } | { kind: "set"; value: number | null };

/**
 * Traduce lo que el comercio editó en el formulario a un cambio de stock.
 * Se compara contra el valor que vio al abrir (original), no contra la base: así no se pisan
 * las ventas que entraron mientras el formulario estaba abierto.
 */
export function stockEdit(original: number | null | undefined, edited: number | null): StockEdit {
  if (original === undefined) return { kind: "set", value: edited };
  if (original === edited) return { kind: "none" };
  if (original === null || edited === null) return { kind: "set", value: edited };
  return { kind: "delta", delta: edited - original };
}
