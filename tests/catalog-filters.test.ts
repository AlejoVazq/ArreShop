import { describe, it, expect } from "vitest";
import { activeFilters } from "@/lib/catalog-filters";
import { getVertical } from "@/lib/verticals";

const v = getVertical("vivero-growshop");

describe("filtros del catálogo por ficha", () => {
  it("toma solo valores válidos de campos filtrables", () => {
    expect(activeFilters(v, { luz: "Sombra", riego: "Inventado", mascotas: "si", tamano: "40 cm" })).toEqual([
      { key: "luz", value: "Sombra" },
      { key: "mascotas", value: true },
    ]);
  });
  it("ignora arrays, vacíos y rubros sin campos", () => {
    expect(activeFilters(v, { luz: ["Sombra", "Sol pleno"] as unknown as string, mascotas: "" })).toEqual([]);
    expect(activeFilters(getVertical("general"), { luz: "Sombra" })).toEqual([]);
  });
});
