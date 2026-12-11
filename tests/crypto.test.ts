import { describe, it, expect, beforeEach } from "vitest";
import { decryptSecret, encryptSecret, readMaybeEncrypted, safeReadSecret } from "@/lib/crypto";
import { vi } from "vitest";
import { appSecretProblem } from "@/lib/domain/guards";

const KEY = "una-clave-de-prueba-bien-larga-de-32-caracteres!";

describe("encryptSecret / decryptSecret", () => {
  beforeEach(() => { process.env.APP_SECRET = KEY; });

  it("ida y vuelta", () => {
    expect(decryptSecret(encryptSecret("APP_USR-123"))).toBe("APP_USR-123");
  });
  it("usa formato v1 y IV aleatorio", () => {
    const a = encryptSecret("x"), b = encryptSecret("x");
    expect(a).toMatch(/^v1:[^:]+:[^:]+:[^:]+$/);
    expect(a).not.toBe(b);
  });
  it("dato alterado falla", () => {
    const [v, iv, tag, data] = encryptSecret("secreto").split(":");
    const flipped = Buffer.from(data, "base64"); flipped[0] ^= 1;
    expect(() => decryptSecret([v, iv, tag, flipped.toString("base64")].join(":"))).toThrow("secreto inválido");
  });
  it("otra APP_SECRET falla", () => {
    const enc = encryptSecret("secreto");
    process.env.APP_SECRET = KEY + "otra";
    expect(() => decryptSecret(enc)).toThrow("secreto inválido");
  });
  it("basura falla", () => {
    expect(() => decryptSecret("v1:nada")).toThrow("secreto inválido");
  });
  it("readMaybeEncrypted tolera datos viejos sin cifrar y null", () => {
    expect(readMaybeEncrypted("APP_USR-viejo")).toBe("APP_USR-viejo");
    expect(readMaybeEncrypted(encryptSecret("nuevo"))).toBe("nuevo");
    expect(readMaybeEncrypted(null)).toBeNull();
  });
});

describe("safeReadSecret", () => {
  beforeEach(() => { process.env.APP_SECRET = KEY; });
  it("devuelve null y registra el error si el secreto es ilegible", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(safeReadSecret("v1:basura:x:y", "mp")).toBeNull();
    expect(err).toHaveBeenCalled();
    err.mockRestore();
  });
  it("lee cifrados y planos", () => {
    expect(safeReadSecret(encryptSecret("ok"), "mp")).toBe("ok");
    expect(safeReadSecret("plano", "mp")).toBe("plano");
  });
});

describe("appSecretProblem", () => {
  it("en producción exige 32+ caracteres", () => {
    expect(appSecretProblem({ nodeEnv: "production", secret: undefined })).toMatch(/APP_SECRET/);
    expect(appSecretProblem({ nodeEnv: "production", secret: "corta" })).toMatch(/32/);
    expect(appSecretProblem({ nodeEnv: "production", secret: KEY })).toBeNull();
  });
  it("en desarrollo no exige", () => {
    expect(appSecretProblem({ nodeEnv: "development", secret: undefined })).toBeNull();
  });
});
