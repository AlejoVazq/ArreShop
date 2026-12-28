import { formatARS } from "./money";

export const ROUNDINGS = [0, 10, 50, 100, 500, 1000] as const; // pesos; 0 = sin redondear
export type PriceOp = {
  dir: "up" | "down";
  unit: "percent" | "amount";
  /** Por ciento (puede llevar decimales) o centavos. */
  value: number;
  /** Redondeo en pesos. */
  round: number;
  /** Al bajar: dejar el precio de hoy como "precio anterior" tachado. */
  asOffer: boolean;
};
/** k: "p" producto, "v" variante con precio propio. cf/ct: precio anterior (tachado) antes y después. */
export type PriceRow = { k: "p" | "v"; id: string; from: number; to: number; cf: number | null; ct: number | null };

/** Nuevo precio en centavos. Nunca llega a cero: en ese caso queda como estaba. */
export function applyOp(cents: number, op: PriceOp): number {
  const sign = op.dir === "up" ? 1 : -1;
  const raw = op.unit === "percent" ? cents * (1 + (sign * op.value) / 100) : cents + sign * op.value;
  const step = op.round > 0 ? op.round * 100 : 1;
  const out = Math.round(raw / step) * step;
  return out > 0 ? out : cents;
}

type P = { id: string; price: number; comparePrice: number | null; variants: { id: string; price: number | null }[] };

/** Todo lo que cambiaría. Lo que queda igual no se incluye. */
export function bulkRows(products: P[], op: PriceOp): PriceRow[] {
  const out: PriceRow[] = [];
  for (const p of products) {
    const to = applyOp(p.price, op);
    let ct = p.comparePrice === null ? null : applyOp(p.comparePrice, op);
    if (op.dir === "down" && op.asOffer) ct = Math.max(p.comparePrice ?? 0, p.price);
    if (ct !== null && ct <= to) ct = null;
    if (to !== p.price || ct !== p.comparePrice) out.push({ k: "p", id: p.id, from: p.price, to, cf: p.comparePrice, ct });
    for (const v of p.variants) {
      if (v.price === null) continue;
      const vt = applyOp(v.price, op);
      if (vt !== v.price) out.push({ k: "v", id: v.id, from: v.price, to: vt, cf: null, ct: null });
    }
  }
  return out;
}

export function describeOp(op: PriceOp, scope: string): string {
  const n = op.unit === "percent" ? `${op.value.toLocaleString("es-AR")}%` : formatARS(op.value);
  return `${op.dir === "up" ? "Subir" : "Bajar"} ${n} · ${scope}`;
}

/** Huella de la vista previa: si algo cambió entre mirar y confirmar, no coincide. */
export const rowsKey = (rows: PriceRow[]) => rows.map((r) => `${r.id}:${r.from}:${r.to}:${r.ct ?? ""}`).sort().join("|");
