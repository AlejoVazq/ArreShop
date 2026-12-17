import { salesWindows } from "./dates";

export type ReportOrder = {
  total: number; createdAt: Date; channel: string; paymentMethod: string;
  items: { productId: string | null; name: string; quantity: number; unitPrice: number }[];
};
export const PERIODS = [7, 30, 90] as const;
export const asPeriod = (v: unknown): (typeof PERIODS)[number] => PERIODS.find((p) => String(p) === v) ?? 30;

/** Desde la medianoche argentina de hace `days` días (hoy incluido), y el mismo tramo inmediatamente anterior. */
export function periodRange(days: number, now: Date) {
  const { today } = salesWindows(now);
  const from = new Date(today.getTime() - (days - 1) * 86400_000);
  return { from, prevFrom: new Date(from.getTime() - days * 86400_000) };
}

const sum = (o: { total: number }[]) => o.reduce((s, x) => s + x.total, 0);
function group(orders: ReportOrder[], key: (o: ReportOrder) => string) {
  const m = new Map<string, { key: string; total: number; orders: number }>();
  for (const o of orders) {
    const g = m.get(key(o)) ?? { key: key(o), total: 0, orders: 0 };
    g.total += o.total; g.orders++;
    m.set(g.key, g);
  }
  return [...m.values()].sort((a, b) => b.total - a.total);
}

export function buildReport(orders: ReportOrder[], from: Date) {
  const cur = orders.filter((o) => o.createdAt >= from), prev = orders.filter((o) => o.createdAt < from);
  const products = new Map<string, { name: string; qty: number; total: number }>();
  for (const o of cur) for (const i of o.items) {
    const k = i.productId ?? i.name;
    const p = products.get(k) ?? { name: i.name, qty: 0, total: 0 };
    p.qty += i.quantity; p.total += i.quantity * i.unitPrice;
    products.set(k, p);
  }
  const total = sum(cur), before = sum(prev);
  return {
    total, orders: cur.length, average: cur.length ? Math.round(total / cur.length) : 0,
    /** Cambio en % contra el tramo anterior; null si no hay con qué comparar. */
    change: before > 0 ? Math.round(((total - before) / before) * 100) : null,
    products: [...products.values()].sort((a, b) => b.qty - a.qty || b.total - a.total).slice(0, 10),
    payments: group(cur, (o) => o.paymentMethod), channels: group(cur, (o) => o.channel),
  };
}
