import { describe, expect, it } from "vitest";
import { homeBlocks } from "@/lib/domain/home-blocks";

const ids = (b: { id: string }[]) => b.map((x) => x.id);

describe("bloques de la portada", () => {
  it("sin nada guardado respeta el orden de cada estilo", () => {
    expect(ids(homeBlocks(null, "moderna"))).toEqual(["beneficios", "promos", "secciones", "ofertas", "combos", "categorias", "destacados", "nuevos", "visita"]);
    expect(ids(homeBlocks(null, "urbana"))[1]).toBe("nuevos");
  });
  it("respeta el orden y lo apagado, y suma al final los que falten", () => {
    const r = homeBlocks([{ id: "visita", on: true }, { id: "ofertas", on: false }], "moderna");
    expect(r.slice(0, 2)).toEqual([{ id: "visita", on: true }, { id: "ofertas", on: false }]);
    expect(r).toHaveLength(9);
  });
  it("ignora basura, repetidos y bloques de otro estilo", () => {
    const r = homeBlocks([null, 3, { id: "nada" }, { id: "marca" }, { id: "nuevos" }, { id: "nuevos", on: false }], "clasica");
    expect(r[0]).toEqual({ id: "nuevos", on: true });
    expect(r).toHaveLength(9);
    expect(homeBlocks("x", "moderna")).toHaveLength(9);
  });
});
