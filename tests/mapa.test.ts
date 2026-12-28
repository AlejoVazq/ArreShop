import { describe, it, expect } from "vitest";
import { validateStyleMin } from "@maplibre/maplibre-gl-style-spec";
import { contraste, faseDe, momentoDe, PALETAS, paletaDe, pinturaDe, solDe } from "@/components/mapa/fases";
import { estiloPlano } from "@/components/mapa/estilo";
import { autos, bordeTablero, crearPlantacion, nubes, paradaDelRecorrido, puntoEn, rutasDesde } from "@/components/mapa/ambiente";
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

describe("el ciclo sigue al sol de cada estación", () => {
  const verano = new Date("2026-12-15T15:00:00Z");
  const invierno = new Date("2026-06-21T15:00:00Z");
  it("sol de verano y de invierno en Arrecifes", () => {
    expect(solDe(verano).sale).toBeCloseTo(5.73, 0);
    expect(solDe(verano).pone).toBeCloseTo(20.15, 0);
    expect(solDe(invierno).sale).toBeCloseTo(8.1, 0);
    expect(solDe(invierno).pone).toBeCloseTo(17.97, 0);
  });
  it("a las 18:10 en verano es de día", () => expect(faseDe(verano, "18:10")).toBe("dia"));
  it("a las 18:40 en invierno es de noche", () => expect(faseDe(invierno, "18:40")).toBe("noche"));
  it("a las 7:00 en invierno todavía es de noche", () => expect(faseDe(invierno, "7:00")).toBe("noche"));
  it("una hora imposible se ignora", () => expect(faseDe(verano, "27:90")).toBe("dia"));
  it("cruza la medianoche sin cortes", () => {
    for (const h of ["23:59", "0:00", "0:01"]) expect(momentoDe(verano, h)).toEqual({ desde: "noche", hasta: "noche", k: 0 });
  });
  it("no hay saltos de color de un minuto al otro, y las calles se leen siempre", () => {
    const gris = (hex: string) => parseInt(hex.slice(3, 5), 16);
    for (const dia of [verano, invierno]) {
      let antes: number | null = null;
      for (let min = 0; min < 1440; min++) {
        const p = paletaDe(dia, `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`);
        if (antes !== null) expect(Math.abs(gris(p.manzana) - antes), `minuto ${min}`).toBeLessThanOrEqual(6);
        antes = gris(p.manzana);
        expect(contraste(p.tinta2, p.calle), `minuto ${min}`).toBeGreaterThanOrEqual(3.5);
      }
    }
  });
});

describe("árboles y alumbrado", () => {
  const centro: [number, number] = [-60.1, LAT];
  const punto = (x: number, y: number) => [centro[0] + x / mLng, LAT + y / M];
  const calle = (a: number[], b: number[]): GeoJSON.Feature => ({ type: "Feature", properties: { class: "minor" }, geometry: { type: "LineString", coordinates: [punto(a[0], a[1]), punto(b[0], b[1])] } });
  const este = calle([-300, 0], [300, 0]);
  const norte = calle([0, -300], [0, 300]);
  const metros = ([lng, lat]: number[]) => ({ x: (lng - centro[0]) * mLng, y: (lat - LAT) * M });

  it("cuando llegan más teselas, lo que ya estaba no se mueve", () => {
    const p = crearPlantacion({ centro, radio: 1000 });
    expect(p.sumar([este], [])).toBe(true);
    const antes = { luces: [...p.luces], arboles: [...p.arboles] };
    p.sumar([calle([-260, 0], [420, 0]), norte], []);
    expect(p.luces.slice(0, antes.luces.length)).toEqual(antes.luces);
    expect(p.arboles.slice(0, antes.arboles.length)).toEqual(antes.arboles);
    expect(p.luces.length).toBeGreaterThan(antes.luces.length);
  });
  it("la misma calle dos veces no duplica nada", () => {
    const p = crearPlantacion({ centro, radio: 1000 });
    p.sumar([este], []);
    expect(p.sumar([este], [])).toBe(false);
  });
  it("nada queda sobre el asfalto, tampoco en la esquina", () => {
    const p = crearPlantacion({ centro, radio: 1000 });
    p.sumar([este, norte], []);
    for (const c of [...p.luces, ...p.arboles]) {
      const { x, y } = metros(c);
      expect(Math.min(Math.abs(x), Math.abs(y))).toBeGreaterThan(5);
    }
  });
  it("los árboles de una plaza caen adentro", () => {
    const p = crearPlantacion({ centro, radio: 1000 });
    const plaza: GeoJSON.Feature = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[punto(0, 0), punto(100, 0), punto(100, 100), punto(0, 100), punto(0, 0)]] } };
    p.sumar([], [plaza]);
    expect(p.arboles.length).toBeGreaterThan(15);
    for (const c of p.arboles) {
      const { x, y } = metros(c);
      expect(x > -0.1 && x < 100.1 && y > -0.1 && y < 100.1).toBe(true);
    }
  });
  it("ninguna capa del estilo usa punteados ni patrones (se corren con el zoom)", () => {
    for (const l of estiloPlano(null).layers) {
      const claves = Object.keys((l as { paint?: object }).paint ?? {});
      expect(claves.some((k) => k.endsWith("dasharray") || k.endsWith("pattern")), l.id).toBe(false);
    }
  });
});

describe("paletas", () => {
  it("MapLibre acepta el estilo de cada fase", () => {
    for (const p of Object.values(PALETAS)) expect(validateStyleMin(estiloPlano(null, p)).map((e) => e.message)).toEqual([]);
  });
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
