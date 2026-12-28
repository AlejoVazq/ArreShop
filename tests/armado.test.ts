import { describe, expect, it } from "vitest";
import { armadoQuery, leerArmado } from "@/lib/domain/armado";

const rubros = ["panaderia", "general"];

describe("datos del armador de la portada", () => {
  it("van y vuelven por la dirección sin perderse", () => {
    const a = { tienda: "Panadería Ñandú & Hijos", rubro: "panaderia", color: "#B23A48", estilo: "clasica" };
    const sp = Object.fromEntries(new URLSearchParams(armadoQuery(a)));
    expect(leerArmado(sp, rubros)).toEqual(a);
  });
  it("descartan rubros y colores que no existen", () => {
    expect(leerArmado({ rubro: "armas", color: "red;background:url(x)", estilo: "gotica" }, rubros)).toEqual({ tienda: "", rubro: "", color: "", estilo: "" });
  });
  it("recortan nombres larguísimos y toman el primero si viene repetido", () => {
    expect(leerArmado({ tienda: ["a".repeat(200), "b"] }, rubros).tienda).toBe("a".repeat(80));
  });
  it("sin nada elegido no agregan nada", () => {
    expect(armadoQuery({ tienda: "", rubro: "", color: "", estilo: "" })).toBe("");
  });
});
