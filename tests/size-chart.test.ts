import { describe, it, expect } from "vitest";
import { chartFor, parseChart } from "@/lib/domain/size-chart";

const base = { name: "Remera", note: "", columns: ["Ancho", "Largo"], rows: [{ size: "S", values: ["50", "70"] }, { size: "M", values: ["52", "72"] }] };

describe("guía de talles", () => {
  it("acepta una tabla completa y limpia espacios", () => {
    const r = parseChart({ ...base, name: "  Remera " });
    expect(r).toEqual({ value: { name: "Remera", note: null, columns: ["Ancho", "Largo"], rows: base.rows } });
  });
  it("una fila con datos de más o de menos dice qué talle es", () => {
    const r = parseChart({ ...base, rows: [...base.rows, { size: "XXL", values: ["54"] }] });
    expect("error" in r && r.error).toContain("XXL");
  });
  it("un talle repetido, aunque esté escrito distinto, es un error", () => {
    const r = parseChart({ ...base, rows: [...base.rows, { size: " m", values: ["1", "2"] }] });
    expect("error" in r && r.error).toMatch(/repetido/);
  });
  it("sin medidas o sin talles, error", () => {
    expect("error" in parseChart({ ...base, columns: [] })).toBe(true);
    expect("error" in parseChart({ ...base, rows: [] })).toBe(true);
    expect("error" in parseChart(null)).toBe(true);
  });
  it("la guía del producto gana a la de su categoría", () => {
    expect(chartFor({ sizeChart: "p", category: { sizeChart: "c" } })).toBe("p");
    expect(chartFor({ sizeChart: null, category: { sizeChart: "c" } })).toBe("c");
    expect(chartFor({ sizeChart: null, category: null })).toBeNull();
  });
});
