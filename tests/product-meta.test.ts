import { describe, it, expect } from "vitest";
import { productMetadata } from "@/lib/domain/product-meta";

const p = { name: "Pipa de vidrio", description: "Pipa de borosilicato", images: [{ url: "/uploads/products/pipa.jpg" }] };

describe("vista previa de links de un producto", () => {
  it("un producto común muestra nombre, descripción y foto", () => {
    expect(productMetadata(p, false, "Roll Up!")).toEqual({ title: "Pipa de vidrio", description: "Pipa de borosilicato", openGraph: { images: ["/uploads/products/pipa.jpg"] } });
  });
  it("un producto +18 no muestra ni nombre, ni descripción, ni foto", () => {
    const m = productMetadata(p, true, "Roll Up!");
    expect(JSON.stringify(m)).not.toContain("Pipa");
    expect(JSON.stringify(m)).not.toContain("pipa.jpg");
    expect(m).toEqual({ title: "Producto para mayores de 18", description: "Producto para mayores de 18 en Roll Up!.", robots: { index: false } });
  });
});
