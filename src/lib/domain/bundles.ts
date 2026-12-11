/** Cuántos combos se pueden armar: el mínimo de floor(stock/qty) entre componentes; los ilimitados (null) no limitan. */
export function bundleStock(items: { qty: number; stock: number | null }[]): number | null {
  if (!items.length) return 0;
  let min: number | null = null;
  for (const i of items) {
    if (i.stock === null) continue;
    const n = Math.floor(Math.max(0, i.stock) / Math.max(1, i.qty));
    min = min === null ? n : Math.min(min, n);
  }
  return min;
}

/** Precio de comprar los componentes por separado y cuánto se ahorra con el combo (nunca negativo). */
export function bundleSavings(bundlePrice: number, items: { qty: number; price: number }[]) {
  const separate = items.reduce((s, i) => s + i.qty * i.price, 0);
  return { separate, savings: Math.max(0, separate - bundlePrice) };
}
