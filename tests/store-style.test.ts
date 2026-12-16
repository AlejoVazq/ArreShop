import { describe, it, expect } from "vitest";
import { asStoreStyle, storeStyleVars } from "@/lib/store-style";

describe("estilo de la tienda", () => {
  it("en los estilos de siempre, botones y promos usan el color del comercio", () => {
    for (const s of ["moderna", "clasica", "amigable", "inventado"]) {
      const v = storeStyleVars("#1F6F5C", s);
      expect(v["--brand"], s).toBe("#1F6F5C");
      expect(v["--promo"], s).toBe("#1F6F5C");
    }
  });
  it("en Urbana los botones son negros y el color queda para las promos", () => {
    const v = storeStyleVars("#FF4B1F", "urbana");
    expect(v["--brand"]).toBe("#111111");
    expect(v["--brand-contrast"]).toBe("#ffffff");
    expect(v["--promo"]).toBe("#FF4B1F");
  });
  it("un estilo desconocido es Moderna", () => {
    expect(asStoreStyle("redondeada")).toBe("moderna");
    expect(asStoreStyle("urbana")).toBe("urbana");
  });
});
