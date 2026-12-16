import { describe, it, expect } from "vitest";
import { askFor, findVariant, initialSelection, isAvailable, missingOption } from "@/lib/domain/variant-select";
import { matchesVariant, variantFacets } from "@/lib/variant-filters";

const v = (optionValues: string[], stock: number | null = 5) => ({ optionValues, stock });
const CT = [{ name: "Color", values: ["Negro", "Crudo"] }, { name: "Talle", values: ["S", "M"] }];

describe("selección inicial", () => {
  it("con varios talles no elige ninguno; el color sí, el primero con stock", () => {
    const vs = [v(["Negro", "S"], 0), v(["Negro", "M"], 0), v(["Crudo", "S"]), v(["Crudo", "M"])];
    expect(initialSelection(CT, vs)).toEqual(["Crudo", null]);
    expect(missingOption(CT, ["Crudo", null])).toBe("Talle");
  });
  it("con un solo talle, queda elegido", () => {
    const o = [{ name: "Talle", values: ["Único"] }];
    expect(initialSelection(o, [v(["Único"])])).toEqual(["Único"]);
    expect(missingOption(o, ["Único"])).toBeNull();
  });
  it("sin opciones no pide nada", () => {
    expect(initialSelection([], [v([])])).toEqual([]);
    expect(missingOption([], [])).toBeNull();
    expect(findVariant([], [v([], 3)], [])?.stock).toBe(3);
  });
  it("otras opciones se siguen preseleccionando como siempre", () => {
    expect(initialSelection([{ name: "Sabor", values: ["Dulce", "Salado"] }], [v(["Dulce"], 0), v(["Salado"])])).toEqual(["Salado"]);
  });
  it("todo agotado o sin variantes: no rompe", () => {
    expect(initialSelection(CT, [v(["Negro", "S"], 0)])).toEqual(["Negro", null]);
    expect(initialSelection(CT, [])).toEqual(["Negro", null]);
  });
});

it("pide la opción con su artículo", () => {
  expect(askFor("Talle")).toBe("Elegí un talle");
  expect(askFor("Talla")).toBe("Elegí una talla");
  expect(askFor("Color")).toBe("Elegí un color");
});

describe("disponibilidad", () => {
  const vs = [v(["Negro", "S"], 0), v(["Negro", "M"]), v(["Crudo", "S"], null)];
  it("un talle está disponible si hay stock con el color elegido", () => {
    expect(isAvailable(vs, ["Negro", null], 1, "S")).toBe(false);
    expect(isAvailable(vs, ["Crudo", null], 1, "S")).toBe(true);
    expect(isAvailable(vs, ["Crudo", null], 1, "M")).toBe(false);
  });
  it("un color está disponible si queda algún talle, cuando todavía no se eligió talle", () => {
    expect(isAvailable(vs, ["Crudo", null], 0, "Negro")).toBe(true);
  });
  it("sin la selección completa no hay variante", () => {
    expect(findVariant(CT, vs, ["Negro", null])).toBeNull();
    expect(findVariant(CT, vs, ["Negro", "M"])).toBe(vs[1]);
  });
});

const p = (variants: [string, string, number | null][]) => ({ options: [{ name: "Color" }, { name: "Talle" }], variants: variants.map(([c, t, stock]) => ({ optionValues: [c, t], stock })) });

describe("filtros por talle y color", () => {
  const tee = p([["Negro", "M", 0], ["Blanco", "M", 4], ["Negro", "L", 2]]);
  it("talle y color tienen que cumplirse en la misma variante con stock", () => {
    expect(matchesVariant(tee, { size: "m", color: "negro" })).toBe(false);
    expect(matchesVariant(tee, { size: "m", color: "blanco" })).toBe(true);
    expect(matchesVariant(tee, { size: "l" })).toBe(true);
    expect(matchesVariant(tee, {})).toBe(true);
  });
  it("un producto sin talle no aparece al filtrar por talle", () => {
    expect(matchesVariant({ options: [], variants: [{ optionValues: [], stock: 3 }] }, { size: "m" })).toBe(false);
  });
  it("los valores escritos distinto son un solo filtro y los agotados no se ofrecen", () => {
    const f = variantFacets([tee, p([["NEGRO ", "XL", null], ["Verde", "S", 0]])]);
    expect(f.colors.map((c) => c.key)).toEqual(["blanco", "negro"]);
    expect(f.sizes.map((s) => s.label)).toEqual(["M", "L", "XL"]);
  });
});
