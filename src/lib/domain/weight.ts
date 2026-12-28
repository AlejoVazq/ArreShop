type Line = { quantity: number; weightGrams: number | null | undefined };

/** Peso del pedido en gramos. `missing`: cuántos renglones usaron el peso por defecto de la tienda. */
export function orderWeight(lines: Line[], defaultGrams: number): { grams: number; missing: number } {
  return {
    grams: lines.reduce((s, l) => s + (l.weightGrams ?? defaultGrams) * l.quantity, 0),
    missing: lines.filter((l) => l.weightGrams == null).length,
  };
}

/** 1250 -> "1,25 kg"; 400 -> "400 g" */
export const formatWeight = (g: number) => (g < 1000 ? `${g} g` : `${(g / 1000).toLocaleString("es-AR", { maximumFractionDigits: 2 })} kg`);
