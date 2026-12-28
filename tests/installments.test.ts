import { describe, it, expect } from "vitest";
import { installmentARS } from "@/lib/domain/money";

describe("cuotas", () => {
  it("muestra pesos enteros, hacia arriba", () => {
    expect(installmentARS(4_400_000, 3)).toBe("$ 14.667");
    expect(installmentARS(4_800_000, 3)).toBe("$ 16.000");
  });
});
