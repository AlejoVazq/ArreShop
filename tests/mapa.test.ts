import { describe, it, expect } from "vitest";
import { faseDe, PALETAS, pinturaDe } from "@/components/mapa/fases";
import { estiloPlano } from "@/components/mapa/estilo";
import { autos, bordeTablero, nubes, paradaDelRecorrido, puntoEn, rutasDesde } from "@/components/mapa/ambiente";
import { linkDelLocal } from "@/lib/mapa-link";

const M = 111320; // metros por grado de latitud
const LAT = -34.0675;
const mLng = M * Math.cos((LAT * Math.PI) / 180);
/** Línea recta hacia el este, de `metros` de largo. */
const recta = (metros: number, lng0 = -60.1): GeoJSON.Feature => ({
  type: "Feature",
  properties: {},
  geometry: { type: "LineString", coordinates: [[lng0, LAT], [lng0 + metros / mLng, LAT]] },
});

describe("faseDe (hora de Buenos Aires)", () => {
  it("12:00 → día", () => expect(faseDe(new Date("2026-12-12T15:00:00Z"))).toBe("dia"));
  it("19:30 → atardecer", () => expect(faseDe(new Date("2026-12-12T22:30:00Z"))).toBe("atardecer"));
  it("23:00 → noche", () => expect(faseDe(new Date("2026-12-13T02:00:00Z"))).toBe("noche"));
  it("6:30 → amanecer", () => expect(faseDe(new Date("2026-12-12T09:30:00Z"))).toBe("amanecer"));
  it("?hora=noche la fuerza", () => expect(faseDe(new Date("2026-12-12T15:00:00Z"), "noche")).toBe("noche"));
  it("?hora inválida se ignora", () => expect(faseDe(new Date("2026-12-12T15:00:00Z"), "xyz")).toBe("dia"));
});

describe("paletas", () => {
  it("cada capa que pinta la paleta existe en el estilo", () => {
    const capas = new Set(estiloPlano(null).layers.map((l) => l.id));
    for (const [capa] of pinturaDe(PALETAS.noche)) expect(capas.has(capa), capa).toBe(true);
  });
  it("el estilo de noche usa el fondo de la noche", () => {
    const fondo = estiloPlano(null, PALETAS.noche).layers.find((l) => l.id === "fondo") as { paint: Record<string, unknown> };
    expect(fondo.paint["background-color"]).toBe(PALETAS.noche.manzana);
  });
});

describe("rutasDesde", () => {
  it("descarta calles de menos de 120 m", () => expect(rutasDesde([recta(50)])).toEqual([]));
  it("descarta lo que no es línea", () =>
    expect(rutasDesde([{ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: [-60.1, LAT] } }])).toEqual([]));
  it("un MultiLineString de dos tramos de 200 m da 2 rutas", () => {
    const a = recta(200).geometry as GeoJSON.LineString;
    const b = recta(200, -60.09).geometry as GeoJSON.LineString;
    const multi: GeoJSON.Feature = { type: "Feature", properties: {}, geometry: { type: "MultiLineString", coordinates: [a.coordinates, b.coordinates] } };
    expect(rutasDesde([multi])).toHaveLength(2);
  });
  it("con zona, solo usa lo que cae dentro del pueblo", () => {
    const [r] = rutasDesde([recta(5000)], 12, { centro: [-60.1, LAT], radio: 1000 });
    expect(r.largo).toBeGreaterThan(900);
    expect(r.largo).toBeLessThan(1100);
  });
  it("con zona, una ruta que no entra al pueblo no cuenta", () =>
    expect(rutasDesde([recta(3000, -60.0)], 12, { centro: [-60.1, LAT], radio: 1000 })).toEqual([]));
  it("se queda con las más largas", () => {
    const r = rutasDesde([recta(200), recta(900, -60.09), recta(500, -60.08)], 2);
    expect(r.map((x) => Math.round(x.largo / 100))).toEqual([9, 5]);
  });
});

describe("puntoEn", () => {
  const [r] = rutasDesde([recta(1000)]);
  it("en 0 está al principio", () => {
    const p = puntoEn(r, 0);
    expect(p.lng).toBeCloseTo(-60.1, 6);
    expect(p.rumbo).toBeCloseTo(90, 0);
  });
  it("a 1500 m ya volvió 500 m, mirando al oeste", () => {
    const p = puntoEn(r, 1500);
    expect((p.lng + 60.1) * mLng).toBeCloseTo(500, -1);
    expect(p.rumbo).toBeCloseTo(270, 0);
  });
});

describe("autos y nubes", () => {
  it("sin calles no hay autos", () => expect(autos([], 5).features).toEqual([]));
  it("las nubes no se van del cuadrado de ±2,5 km", () => {
    const c: [number, number] = [-60.1075, LAT];
    for (const t of [0, 1e4, 1e6]) {
      for (const f of nubes(t, c).features) {
        const [lng, lat] = (f.geometry as GeoJSON.Point).coordinates;
        expect(Math.abs((lng - c[0]) * mLng)).toBeLessThanOrEqual(2501);
        expect(Math.abs((lat - c[1]) * M)).toBeLessThanOrEqual(2501);
      }
    }
  });
  it("el borde del tablero son 4 anillos de opacidad creciente", () => {
    const f = bordeTablero([-60.1075, LAT]).features;
    expect(f).toHaveLength(4);
    const op = f.map((x) => x.properties?.opacidad as number);
    expect([...op].sort((a, b) => a - b)).toEqual(op);
  });
});

describe("paradaDelRecorrido", () => {
  it("sin locales no hay recorrido", () => expect(paradaDelRecorrido(0, 0, -28)).toBeNull());
  it("da la vuelta y el rumbo avanza 40° por parada", () => expect(paradaDelRecorrido(5, 3, -28)).toEqual({ indice: 2, bearing: 172 }));
});

describe("linkDelLocal", () => {
  it("arma el link del mapa al local", () => expect(linkDelLocal("krubarber", "https://arrecifes.ar")).toBe("https://arrecifes.ar/mapa?local=krubarber"));
  it("codifica el id", () => expect(linkDelLocal("la esquina", "https://arrecifes.ar")).toBe("https://arrecifes.ar/mapa?local=la%20esquina"));
});
