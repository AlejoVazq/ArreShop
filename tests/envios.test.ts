import { describe, expect, it } from "vitest";
import { PROVINCES, fullAddress, postalCode } from "@/lib/domain/provinces";
import { formatWeight, orderWeight } from "@/lib/domain/weight";

describe("base de envíos", () => {
  it("el código postal nuevo y el viejo son el mismo", () => {
    for (const c of ["B2740ABC", "b 2740", "2740", "B2740"]) expect(postalCode(c)).toBe("2740");
    for (const c of ["", "274", "27400", "Arrecifes", null]) expect(postalCode(c)).toBeNull();
  });
  it("están las 24 jurisdicciones", () => expect(Object.keys(PROVINCES)).toHaveLength(24));
  it("arma la dirección con lo que haya", () => {
    expect(fullAddress({ shippingAddress: "Mitre 1", shippingCity: "Arrecifes", shippingPostalCode: "2740", shippingProvince: "B" })).toBe("Mitre 1, Arrecifes (2740), Buenos Aires");
    expect(fullAddress({ shippingAddress: "Mitre 1", shippingCity: null })).toBe("Mitre 1");
  });
  it("suma el peso y avisa cuántos usaron el de la tienda", () => {
    expect(orderWeight([{ quantity: 2, weightGrams: 300 }, { quantity: 1, weightGrams: null }], 500)).toEqual({ grams: 1100, missing: 1 });
    expect(formatWeight(1250)).toBe("1,25 kg");
    expect(formatWeight(400)).toBe("400 g");
  });
});
