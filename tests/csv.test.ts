import { describe, expect, it } from "vitest";
import { decodeCsv, parseCsv, toCsv } from "@/lib/domain/csv";
import { COLUMNS, readSheet } from "@/lib/domain/product-sheet";

describe("csv", () => {
  it("ida y vuelta con comillas, saltos, punto y coma y fórmulas", () => {
    const rows = [["a", "b"], ['dijo "hola"; chau', "dos\nrenglones"], ["=1+1", "-5"]];
    const out = toCsv(rows);
    expect(out).toContain("'=1+1");
    expect(parseCsv(out)).toEqual(rows);
  });
  it("detecta la coma y la tabulación, y saltea renglones vacíos", () => {
    expect(parseCsv("a,b\n1,2\n\n,\n")).toEqual([["a", "b"], ["1", "2"]]);
    expect(parseCsv("a\tb\r\n1\t2")).toEqual([["a", "b"], ["1", "2"]]);
  });
  it("entiende lo que guarda Excel", () => {
    expect(decodeCsv(new Uint8Array([67, 97, 102, 0xe9]).buffer)).toBe("Café");
    expect(decodeCsv(new TextEncoder().encode("Café").buffer as ArrayBuffer)).toBe("Café");
  });
});

describe("planilla de productos", () => {
  const read = (text: string) => { const r = readSheet(parseCsv(text)); if ("error" in r) throw new Error(r.error); return r.products; };
  it("junta las variantes de un producto", () => {
    const [p, q] = read("Nombre;Precio;Opción 1;Valor 1;Stock\nRemera;10.000;Talle;S;3\nRemera;;;M;\nGorra;5000;;;1");
    expect(p).toMatchObject({ name: "Remera", price: 1000000, options: [{ name: "Talle", values: ["S", "M"] }], error: null });
    expect(p.variants.map((v) => [v.values[0], v.stock])).toEqual([["S", 3], ["M", null]]);
    expect(q).toMatchObject({ name: "Gorra", options: [], error: null });
  });
  it("los títulos valen sin tildes ni mayúsculas, y la columna que falta no se toca", () => {
    const [p] = read("NOMBRE,precio,descripcion\nYerba,\"1.500,50\",Rica");
    expect(p).toMatchObject({ price: 150050, description: "Rica" });
    expect(p.variants[0]).not.toHaveProperty("stock");
    expect(p).not.toHaveProperty("published");
  });
  it("dice en qué renglón está el problema", () => {
    expect(read("Nombre;Precio\nYerba;mucho")[0].error).toContain("Renglón 2");
    expect(read("Nombre;Precio\nYerba;1\nYerba;1")[0].error).toContain("repetido");
    expect(read("Nombre;Precio;Stock\nYerba;1;-4")[0].error).toContain("Stock");
  });
  it("sin las columnas necesarias avisa", () => {
    expect(readSheet([["Producto"], ["x"]])).toHaveProperty("error");
    expect(readSheet([[...COLUMNS]])).toHaveProperty("error");
  });
});
