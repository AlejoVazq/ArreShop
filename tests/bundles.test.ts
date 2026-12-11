import { describe, it, expect } from "vitest";
import { bundleSavings, bundleStock } from "@/lib/domain/bundles";

describe("bundleStock", () => {
  it("un componente ilimitado y otro con 2 → 2", () => expect(bundleStock([{ qty: 1, stock: null }, { qty: 1, stock: 2 }])).toBe(2));
  it("qty 2 con stock 5 → 2", () => expect(bundleStock([{ qty: 2, stock: 5 }])).toBe(2));
  it("todos ilimitados → null", () => expect(bundleStock([{ qty: 1, stock: null }, { qty: 3, stock: null }])).toBeNull());
  it("el mínimo entre componentes", () => expect(bundleStock([{ qty: 1, stock: 7 }, { qty: 3, stock: 10 }])).toBe(3));
  it("stock negativo (venta de Caja sin conexión) cuenta como 0", () => expect(bundleStock([{ qty: 1, stock: -2 }])).toBe(0));
  it("sin componentes → 0 (un combo vacío no se vende)", () => expect(bundleStock([])).toBe(0));
});

describe("bundleSavings", () => {
  it("lo que se ahorra respecto de comprar por separado", () =>
    expect(bundleSavings(9000, [{ qty: 2, price: 3000 }, { qty: 1, price: 5000 }])).toEqual({ separate: 11000, savings: 2000 }));
  it("si el combo sale más caro, ahorro 0", () => expect(bundleSavings(12000, [{ qty: 1, price: 10000 }])).toEqual({ separate: 10000, savings: 0 }));
});
