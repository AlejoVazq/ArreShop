import { describe, expect, it } from "vitest";
import { applyOp, bulkRows, rowsKey, type PriceOp } from "@/lib/domain/price-bulk";

const op = (o: Partial<PriceOp> = {}): PriceOp => ({ dir: "up", unit: "percent", value: 10, round: 0, asOffer: false, ...o });

describe("precios en masa", () => {
  it("sube por porcentaje y redondea a pesos", () => {
    expect(applyOp(123400, op())).toBe(135740);
    expect(applyOp(123400, op({ round: 100 }))).toBe(140000);
    expect(applyOp(123400, op({ round: 10 }))).toBe(136000);
  });
  it("baja por monto y nunca deja un precio en cero", () => {
    expect(applyOp(100000, op({ dir: "down", unit: "amount", value: 30000 }))).toBe(70000);
    expect(applyOp(100000, op({ dir: "down", unit: "amount", value: 100000 }))).toBe(100000);
    expect(applyOp(3000, op({ dir: "down", round: 1000 }))).toBe(3000);
  });
  it("incluye variantes con precio propio y deja afuera lo que no cambia", () => {
    const rows = bulkRows([{ id: "a", price: 1000, comparePrice: null, variants: [{ id: "v1", price: null }, { id: "v2", price: 2000 }] }], op());
    expect(rows.map((r) => [r.k, r.id, r.to])).toEqual([["p", "a", 1100], ["v", "v2", 2200]]);
    expect(bulkRows([{ id: "a", price: 1000, comparePrice: null, variants: [] }], op({ value: 0 }))).toEqual([]);
  });
  it("como oferta tacha el precio de hoy, y conserva el tachado mayor", () => {
    const down = op({ dir: "down", asOffer: true });
    expect(bulkRows([{ id: "a", price: 1000, comparePrice: null, variants: [] }], down)[0]).toMatchObject({ to: 900, ct: 1000 });
    expect(bulkRows([{ id: "a", price: 1000, comparePrice: 1500, variants: [] }], down)[0].ct).toBe(1500);
  });
  it("el tachado acompaña la suba, así la oferta sigue siendo la misma", () => {
    expect(bulkRows([{ id: "a", price: 1000, comparePrice: 2000, variants: [] }], op())[0]).toMatchObject({ to: 1100, ct: 2200 });
  });
  it("la huella cambia si cambió un precio", () => {
    const p = { id: "a", price: 1000, comparePrice: null, variants: [] };
    expect(rowsKey(bulkRows([p], op()))).not.toBe(rowsKey(bulkRows([{ ...p, price: 1001 }], op())));
  });
});
