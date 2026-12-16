import { formatARS } from "./money";

/** Una línea del carrito, con lo necesario para saber si entra en una promo. */
export type PromoLine = { productId: string; categoryId: string | null; unitPrice: number; qty: number; isBundle: boolean };
export type Promo = {
  id: string; name: string; type: "N_FOR_M" | "N_FOR_PRICE";
  buyQty: number; payQty: number | null; packPrice: number | null;
  productIds: string[]; categoryIds: string[];
};
export type AppliedPromo = { id: string; name: string; times: number; discount: number };
type Unit = { line: PromoLine; used: boolean };

const eligible = (p: Promo, l: { productId: string; categoryId: string | null; isBundle: boolean }) =>
  !l.isBundle && (p.productIds.includes(l.productId) || (!!l.categoryId && p.categoryIds.includes(l.categoryId)));
const valid = (p: Promo) => p.buyQty >= 2 && (p.type === "N_FOR_M" ? p.payQty !== null && p.payQty >= 1 && p.payQty < p.buyQty : p.packPrice !== null && p.packPrice > 0);

/** Unidades libres que entran en la promo, de la más cara a la más barata. */
const free = (units: Unit[], p: Promo) => units.filter((u) => !u.used && eligible(p, u.line)).sort((a, b) => b.line.unitPrice - a.line.unitPrice);
const sum = (us: Unit[]) => us.reduce((s, u) => s + u.line.unitPrice, 0);

function run(lines: PromoLine[], promos: Promo[]) {
  const units: Unit[] = lines.flatMap((line) => Array.from({ length: Math.max(0, line.qty) }, () => ({ line, used: false })));
  const applied: AppliedPromo[] = [];
  for (const p of promos.filter(valid)) {
    const pool = free(units, p);
    let times = 0, discount = 0;
    for (let i = 0; i + p.buyQty <= pool.length; i += p.buyQty) {
      const group = pool.slice(i, i + p.buyQty);
      // Las gratis son las más baratas del grupo. Un pack que sale más caro que suelto no se aplica.
      const off = p.type === "N_FOR_M" ? sum(group.slice(p.payQty!)) : sum(group) - p.packPrice!;
      if (off <= 0) continue;
      group.forEach((u) => (u.used = true));
      times++;
      discount += off;
    }
    if (times) applied.push({ id: p.id, name: p.name, times, discount });
  }
  return { units, applied };
}

/** Descuento de las promos de un carrito. Cada unidad entra en una sola, en el orden que fijó el comercio. */
export function applyPromotions(lines: PromoLine[], promos: Promo[]): { discount: number; applied: AppliedPromo[] } {
  const { applied } = run(lines, promos);
  return { discount: applied.reduce((s, a) => s + a.discount, 0), applied };
}

/** La primera promo a la que le falta algo para completarse, si el carrito ya tiene al menos una unidad que cuenta. */
export function nextPromoHint(lines: PromoLine[], promos: Promo[]): { promo: Promo; missing: number } | null {
  const { units } = run(lines, promos);
  for (const p of promos.filter(valid)) {
    const left = free(units, p).length;
    if (left > 0 && left < p.buyQty) return { promo: p, missing: p.buyQty - left };
  }
  return null;
}

export function promoLabel(p: Promo): string {
  return p.type === "N_FOR_M" ? `${p.buyQty}x${p.payQty}` : `${p.buyQty} por ${formatARS(p.packPrice ?? 0)}`;
}

export function promoHintText({ promo: p, missing }: { promo: Promo; missing: number }): string {
  if (p.type === "N_FOR_PRICE") return `Sumá ${missing} más y llevás ${promoLabel(p)}`;
  return missing <= p.buyQty - p.payQty! ? `Sumá ${missing} más y ${missing === 1 ? "es" : "son"} gratis (${p.name})` : `Sumá ${missing} más y entra el ${promoLabel(p)} (${p.name})`;
}

/** Promo que se anuncia en la tarjeta y la ficha de un producto. */
export function promoFor(product: { id: string; categoryId: string | null; kind: string }, promos: Promo[]): Promo | null {
  return promos.find((p) => valid(p) && eligible(p, { productId: product.id, categoryId: product.categoryId, isBundle: product.kind === "BUNDLE" })) ?? null;
}
