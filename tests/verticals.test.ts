import { describe, it, expect } from "vitest";
import { attributesSchema, getVertical, listVerticals } from "@/lib/verticals";

describe("registro de rubros", () => {
  for (const v of listVerticals()) {
    describe(v.id, () => {
      it("todo sample.cat es un índice válido de categoría", () => {
        for (const s of v.samples) expect(v.categories[s.cat], s.name).toBeDefined();
      });
      it("toda clave de sample.attributes existe en attributeFields y los select usan opciones válidas", () => {
        for (const s of v.samples)
          for (const [k, val] of Object.entries(s.attributes ?? {})) {
            const f = v.attributeFields.find((x) => x.key === k);
            expect(f, `${s.name}: ${k}`).toBeDefined();
            if (f?.type === "select") expect(f.options, `${s.name}: ${k}`).toContain(val);
            if (f?.type === "boolean") expect(typeof val).toBe("boolean");
          }
      });
    });
  }

  it("un rubro desconocido o vacío cae en general", () => {
    expect(getVertical("nope").id).toBe("general");
    expect(getVertical(null).id).toBe("general");
    expect(getVertical(undefined).id).toBe("general");
  });

  it("incluye los rubros que antes tenían muestras", () => {
    expect(listVerticals().map((v) => v.id)).toEqual(expect.arrayContaining(["general", "indumentaria", "almacen", "panaderia"]));
  });

  it("attributesSchema rechaza claves desconocidas y valores fuera de opciones, y acepta {}", () => {
    const v = { ...getVertical("general"), attributeFields: [
      { key: "luz", label: "Luz", type: "select" as const, options: ["Sol pleno", "Sombra"] },
      { key: "mascotas", label: "Apta mascotas", type: "boolean" as const },
      { key: "tamano", label: "Tamaño", type: "text" as const },
    ] };
    const sch = attributesSchema(v);
    expect(sch.safeParse({}).success).toBe(true);
    expect(sch.safeParse({ luz: "Sombra", mascotas: true, tamano: "40 cm" }).success).toBe(true);
    expect(sch.safeParse({ color: "rojo" }).success).toBe(false);
    expect(sch.safeParse({ luz: "Luna llena" }).success).toBe(false);
    expect(sch.safeParse({ mascotas: "sí" }).success).toBe(false);
  });
});
