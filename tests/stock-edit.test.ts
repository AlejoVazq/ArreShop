import { describe, it, expect } from "vitest";
import { stockEdit } from "@/lib/domain/stock-edit";

describe("stockEdit (edición de stock desde el formulario)", () => {
  it("sin cambios → nada (no pisa ventas hechas mientras el form estaba abierto)", () => {
    expect(stockEdit(5, 5)).toEqual({ kind: "none" });
    expect(stockEdit(null, null)).toEqual({ kind: "none" });
  });
  it("cambio numérico → delta respecto de lo que se vio al abrir", () => {
    expect(stockEdit(5, 7)).toEqual({ kind: "delta", delta: 2 });
    expect(stockEdit(5, 1)).toEqual({ kind: "delta", delta: -4 });
  });
  it("pasar a o desde ilimitado → fijar el valor", () => {
    expect(stockEdit(5, null)).toEqual({ kind: "set", value: null });
    expect(stockEdit(null, 8)).toEqual({ kind: "set", value: 8 });
  });
  it("sin valor original conocido → fijar el valor", () => {
    expect(stockEdit(undefined, 4)).toEqual({ kind: "set", value: 4 });
  });
});
