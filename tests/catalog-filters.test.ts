import { describe, it, expect } from "vitest";
import { activeFilters, filterValues, relevantFilterFields } from "@/lib/catalog-filters";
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

describe("género en indumentaria", () => {
  const ropa = getVertical("indumentaria");
  it("lo Unisex aparece en Hombre y en Mujer, pero no en Niños", () => {
    expect(filterValues(ropa, { key: "genero", value: "Hombre" })).toEqual(["Hombre", "Unisex"]);
    expect(filterValues(ropa, { key: "genero", value: "Mujer" })).toEqual(["Mujer", "Unisex"]);
    expect(filterValues(ropa, { key: "genero", value: "Niños" })).toEqual(["Niños"]);
    expect(filterValues(ropa, { key: "genero", value: "Unisex" })).toEqual(["Unisex"]);
  });
});

describe("filtros que aplican a lo que se ve", () => {
  const fields = v.attributeFields.filter((f) => f.type !== "text" && f.filterable);
  it("en una vista sin plantas no muestra los filtros de plantas", () => {
    const products = [{ attributes: { contenido: "1 L" } }, { attributes: {} }];
    expect(relevantFilterFields(fields, products, [])).toEqual([]);
  });
  it("muestra los filtros que tiene algún producto de la vista", () => {
    const products = [{ attributes: { luz: "Sombra" } }, { attributes: null }];
    expect(relevantFilterFields(fields, products, []).map((f) => f.key)).toEqual(["luz"]);
  });
  it("un filtro activo se sigue mostrando aunque no haya resultados, para poder sacarlo", () => {
    expect(relevantFilterFields(fields, [], [{ key: "riego", value: "Poco" }]).map((f) => f.key)).toEqual(["riego"]);
  });
});
