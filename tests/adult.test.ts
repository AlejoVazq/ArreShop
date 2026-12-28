import { describe, it, expect } from "vitest";
import { isAdultProduct } from "@/lib/domain/adult";

describe("isAdultProduct", () => {
  it("un producto común no es +18", () => {
    expect(isAdultProduct({ ageRestricted: false })).toBe(false);
  });
  it("el producto marcado es +18", () => {
    expect(isAdultProduct({ ageRestricted: true })).toBe(true);
  });
  it("la categoría +18 alcanza", () => {
    expect(isAdultProduct({ ageRestricted: false, category: { ageRestricted: true } })).toBe(true);
  });
  it("la sección +18 de la categoría alcanza", () => {
    expect(isAdultProduct({ ageRestricted: false, category: { ageRestricted: false, section: { ageRestricted: true } } })).toBe(true);
  });
  it("una categoría sin sección no es +18", () => {
    expect(isAdultProduct({ ageRestricted: false, category: { ageRestricted: false, section: null } })).toBe(false);
  });
  it("un combo con un producto de sección +18 es +18", () => {
    expect(
      isAdultProduct({
        ageRestricted: false,
        bundleItems: [{ variant: { product: { ageRestricted: false, category: { ageRestricted: false, section: { ageRestricted: true } } } } }],
      }),
    ).toBe(true);
  });
  it("en una tienda +18 al entrar, todo es +18", () => {
    expect(isAdultProduct({ ageRestricted: false }, true)).toBe(true);
  });
});
