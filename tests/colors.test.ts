import { describe, it, expect } from "vitest";
import { colorHex, imageForColor, isColorOption, isSizeOption, normalizeValue, sortSizes, variantImage } from "@/lib/domain/colors";

describe("valores escritos a mano", () => {
  it("mayúsculas, tildes y espacios no cambian el valor", () => {
    expect(normalizeValue("  Marrón  ")).toBe("marron");
    expect(colorHex(" NEGRO ")).toBe(colorHex("negro"));
    expect(colorHex("negro")).not.toBeNull();
  });
  it("un color desconocido no inventa muestra; uno compuesto usa el primero conocido", () => {
    expect(colorHex("Tornasol cósmico")).toBeNull();
    expect(colorHex("Azul marino")).toBe("#1f2a44");
    expect(colorHex("Verde con rayas")).toBe(colorHex("verde"));
  });
  it("reconoce las opciones de talle y de color", () => {
    for (const n of ["Talle", "TALLES", "Número", "Talle de pantalón"]) expect(isSizeOption(n), n).toBe(true);
    for (const n of ["Sabor", "Tamaño", "Color"]) expect(isSizeOption(n), n).toBe(false);
    expect(isColorOption("color")).toBe(true);
    expect(isColorOption("Colores")).toBe(true);
    expect(isColorOption("Sabor")).toBe(false);
  });
  it("ordena talles: letras, números y el resto", () => {
    expect(sortSizes(["XL", "S", "42", "M", "38", "Único", "3XL", "XXL"])).toEqual(["S", "M", "XL", "XXL", "3XL", "38", "42", "Único"]);
  });
});

describe("foto según el color", () => {
  const images = [{ url: "a", color: "Negro" }, { url: "b", color: "crudo " }, { url: "c", color: null }];
  it("usa la foto del color aunque esté escrito distinto", () => {
    expect(imageForColor(images, "CRUDO")).toBe("b");
  });
  it("sin foto de ese color, usa la primera; sin fotos, null", () => {
    expect(imageForColor(images, "Verde")).toBe("a");
    expect(imageForColor(images, null)).toBe("a");
    expect(imageForColor([], "Negro")).toBeNull();
  });
  it("variantImage toma el color de los valores de la variante", () => {
    expect(variantImage(images, [{ name: "Talle" }, { name: "Color" }], ["M", "Crudo"])).toBe("b");
    expect(variantImage(images, [], [])).toBe("a");
  });
});
