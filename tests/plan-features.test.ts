import { describe, it, expect } from "vitest";
import { planAllows, featureMinPlanName } from "@/lib/domain/plan-features";

const store = (code: string | null, status: "TRIAL" | "ACTIVE" | "PAST_DUE" | "CANCELED" = "ACTIVE", isDemo = false) => ({
  isDemo, subscription: code ? { status, plan: { code, sortOrder: { emprendedor: 1, comercio: 2, pro: 3 }[code] ?? 9 } } : null,
});

describe("planAllows", () => {
  it("Emprendedor no tiene puntos, carritos ni reseñas", () => {
    for (const f of ["loyalty", "cartRecovery", "reviews"] as const) expect(planAllows(store("emprendedor"), f)).toBe(false);
  });
  it("Comercio y Pro sí", () => {
    expect(planAllows(store("comercio"), "loyalty")).toBe(true);
    expect(planAllows(store("pro"), "reviews")).toBe(true);
  });
  it("en la prueba gratis se puede probar todo", () => expect(planAllows(store("emprendedor", "TRIAL"), "cartRecovery")).toBe(true));
  it("con la suscripción cancelada o sin suscripción, no", () => {
    expect(planAllows(store("pro", "CANCELED"), "loyalty")).toBe(false);
    expect(planAllows(store(null), "loyalty")).toBe(false);
  });
  it("las demos tienen todo", () => expect(planAllows(store(null, "ACTIVE", true), "reviews")).toBe(true));
  it("un plan con código nuevo usa su orden", () => expect(planAllows(store("mayorista"), "loyalty")).toBe(true));
  it("nombre del plan mínimo para el aviso", () => expect(featureMinPlanName("loyalty")).toBe("Comercio"));
});
