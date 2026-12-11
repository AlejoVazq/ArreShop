import { describe, it, expect } from "vitest";
import { canSimulateCvu, superadminPasswordProblem } from "@/lib/domain/guards";
import { pickKey } from "@/lib/domain/guards";

describe("canSimulateCvu", () => {
  it("permite simular en desarrollo", () => {
    expect(canSimulateCvu({ nodeEnv: "development", demoSlugs: "", storeSlug: "cualquiera", isDemo: false, providerSimulated: true })).toBe(true);
  });
  it("en producción NO permite simular en una tienda real", () => {
    expect(canSimulateCvu({ nodeEnv: "production", demoSlugs: "la-esquina", storeSlug: "almacen-pepe", isDemo: false, providerSimulated: true })).toBe(false);
  });
  it("en producción permite simular solo en tiendas demo", () => {
    expect(canSimulateCvu({ nodeEnv: "production", demoSlugs: "la-esquina, otra", storeSlug: "otra", isDemo: false, providerSimulated: true })).toBe(true);
  });
  it("con proveedor real nunca se simula", () => {
    expect(canSimulateCvu({ nodeEnv: "development", demoSlugs: "", storeSlug: "x", isDemo: true, providerSimulated: false })).toBe(false);
  });
});

describe("canSimulateCvu con demos gestionadas", () => {
  it("en producción permite simular en una tienda marcada isDemo aunque no esté en DEMO_STORE_SLUGS", () => {
    expect(canSimulateCvu({ nodeEnv: "production", demoSlugs: "", storeSlug: "vivero-de-muestra", isDemo: true, providerSimulated: true })).toBe(true);
  });
});

describe("superadminPasswordProblem", () => {
  it("en producción rechaza contraseña vacía o de ejemplo", () => {
    expect(superadminPasswordProblem({ nodeEnv: "production", password: undefined })).toMatch(/SUPERADMIN_PASSWORD/);
    expect(superadminPasswordProblem({ nodeEnv: "production", password: "admin1234" })).toMatch(/SUPERADMIN_PASSWORD/);
    expect(superadminPasswordProblem({ nodeEnv: "production", password: "corta" })).toMatch(/SUPERADMIN_PASSWORD/);
  });
  it("acepta una contraseña fuerte en producción y cualquiera en desarrollo", () => {
    expect(superadminPasswordProblem({ nodeEnv: "production", password: "una-clave-bien-larga-2026" })).toBeNull();
    expect(superadminPasswordProblem({ nodeEnv: "development", password: undefined })).toBeNull();
  });
});

describe("pickKey", () => {
  const SORTS = { nuevos: 1, az: 2 };
  it("ignora claves heredadas como toString o constructor", () => {
    expect(pickKey(SORTS, "toString", "nuevos")).toBe("nuevos");
    expect(pickKey(SORTS, "constructor", "nuevos")).toBe("nuevos");
    expect(pickKey(SORTS, "az", "nuevos")).toBe("az");
    expect(pickKey(SORTS, undefined, "nuevos")).toBe("nuevos");
  });
});
