import { describe, it, expect } from "vitest";
import { salesWindows } from "@/lib/domain/dates";

const iso = (d: Date) => d.toISOString();

describe("salesWindows (hora de Argentina, UTC-3)", () => {
  it("una venta a las 23 h de Argentina cuenta en ese día, aunque en UTC ya sea el siguiente", () => {
    const w = salesWindows(new Date("2026-12-11T02:00:00Z")); // 10/12 23:00 ART
    expect(iso(w.today)).toBe("2026-12-10T03:00:00.000Z");
    expect(iso(w.from30)).toBe("2026-11-11T03:00:00.000Z");
    expect(iso(w.monthStart)).toBe("2026-12-01T03:00:00.000Z");
    expect(iso(w.prevMonthStart)).toBe("2026-11-01T03:00:00.000Z");
    expect(iso(w.prevMonthSameDay)).toBe("2026-11-11T03:00:00.000Z");
  });
  it("el último día del mes a la noche sigue siendo ese mes", () => {
    const w = salesWindows(new Date("2026-12-01T01:30:00Z")); // 30/11 22:30 ART
    expect(iso(w.monthStart)).toBe("2026-11-01T03:00:00.000Z");
    expect(iso(w.prevMonthStart)).toBe("2026-10-01T03:00:00.000Z");
  });
  it("el 31 de marzo compara contra todo febrero (28 días)", () => {
    const w = salesWindows(new Date("2026-03-31T15:00:00Z"));
    expect(iso(w.prevMonthSameDay)).toBe("2026-03-01T03:00:00.000Z");
  });
  it("en enero compara contra diciembre del año anterior", () => {
    const w = salesWindows(new Date("2027-01-15T12:00:00Z"));
    expect(iso(w.prevMonthStart)).toBe("2026-12-01T03:00:00.000Z");
    expect(iso(w.prevMonthSameDay)).toBe("2026-12-16T03:00:00.000Z");
  });
});
