import { describe, it, expect } from "vitest";
import { adultCookieName, adultConfirmedIn, adultConsentCookie } from "@/lib/domain/adult-consent";

describe("confirmación de edad por cookie", () => {
  const jar = (v: Record<string, string>) => (name: string) => (name in v ? { value: v[name] } : undefined);
  it("cada tienda tiene su propia cookie", () => {
    expect(adultCookieName("rollup")).toBe("mt-adult-rollup");
  });
  it("cuenta solo si la cookie de esa tienda vale 1", () => {
    expect(adultConfirmedIn(jar({ "mt-adult-rollup": "1" }), "rollup")).toBe(true);
    expect(adultConfirmedIn(jar({ "mt-adult-otra": "1" }), "rollup")).toBe(false);
    expect(adultConfirmedIn(jar({ "mt-adult-rollup": "0" }), "rollup")).toBe(false);
    expect(adultConfirmedIn(jar({}), "rollup")).toBe(false);
  });
  it("la cookie que escribe el navegador dura un año y vale para toda la tienda", () => {
    expect(adultConsentCookie("rollup")).toBe("mt-adult-rollup=1; path=/; max-age=31536000; samesite=lax");
  });
});
