import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { demoCatalog, ROPA_DEMO_SLUG } from "@/lib/demo-catalogs";
import { parseChart } from "@/lib/domain/size-chart";
import { normalizeValue } from "@/lib/domain/colors";
import { attributesSchema, getVertical, listVerticals } from "@/lib/verticals";

/** Las fotos llevan "?v=N" para saltar la caché del navegador: el archivo es el mismo sin eso. */
const fotoExiste = (url: string) => existsSync(`public${url.split("?")[0]}`);

describe("registro de rubros", () => {
  for (const v of listVerticals()) {
    describe(v.id, () => {
      it("toda category.section existe en sections y no hay slugs de sección repetidos", () => {
        const slugs = (v.sections ?? []).map((x) => x.slug);
        expect(new Set(slugs).size).toBe(slugs.length);
        for (const c of v.categories) if (c.section) expect(slugs, c.name).toContain(c.section);
      });
      it("todo combo de ejemplo apunta a muestras y categoría válidas", () => {
        for (const b of v.sampleBundles ?? []) {
          expect(v.categories[b.cat], b.name).toBeDefined();
          for (const it of b.items) expect(v.samples[it.sample], `${b.name}: ${it.sample}`).toBeDefined();
        }
      });
      it("todo sample.cat es un índice válido de categoría", () => {
        for (const s of v.samples) expect(v.categories[s.cat], s.name).toBeDefined();
      });
      it("toda clave de sample.attributes existe en attributeFields y los select usan opciones válidas", () => {
        for (const s of v.samples)
          for (const [k, val] of Object.entries(s.attributes ?? {})) {
            const f = v.attributeFields.find((x) => x.key === k);
            expect(f, `${s.name}: ${k}`).toBeDefined();
            if (f?.type === "select") expect(f.options, `${s.name}: ${k}`).toContain(val);
            if (f?.type === "boolean") expect(typeof val).toBe("boolean");
          }
      });
    });
  }

  it("growshop: tienda +18, ~30 productos, 2 combos y sin semillas", () => {
    const g = getVertical("growshop");
    expect(g.id).toBe("growshop");
    expect(g.features.adultOnly).toBe(true);
    expect(g.samples.length).toBeGreaterThanOrEqual(28);
    expect(g.samples.length).toBeLessThanOrEqual(34);
    expect(g.sampleBundles?.length).toBe(2);
    for (const x of [...g.samples, ...(g.sampleBundles ?? [])]) expect(`${x.name} ${x.desc}`, x.name).not.toMatch(/semilla/i);
    expect(g.categories.find((c) => c.name === "Parafernalia")?.ageRestricted).toBe(true);
  });

  it("vivero-growshop: lo que sirve para jardinería va en Vivero; lo propio de grow, en Grow +18", () => {
    const v = getVertical("vivero-growshop");
    expect(v.sections?.map((x) => x.slug)).toEqual(["vivero", "grow"]);
    expect(v.sections?.find((x) => x.slug === "grow")?.ageRestricted).toBe(true);
    for (const c of v.categories) expect(c.section, c.name).toBeDefined();
    const sectionOf = (name: string) => {
      const p = v.samples.find((x) => x.name === name);
      expect(p, name).toBeDefined();
      return v.categories[p!.cat].section;
    };
    for (const n of ["Top Crop Veg 250 ml", "Top Crop Candy 250 ml", "Fertilizante líquido para floración 1 L", "Medidor de pH digital", "Termohigrómetro digital"])
      expect(sectionOf(n), n).toBe("vivero");
    for (const n of ["Carpa indoor 80×80×160 cm", "Panel LED de cultivo 100 W", "Kit hidropónico para lechugas", "Timer analógico", "Extractor de aire 4\" (100 mm)", "Ventilador clip 15 cm", "Picador de aluminio 4 partes", "Librillo de papel de armar x 50", "Frasco hermético de vidrio 500 ml"])
      expect(sectionOf(n), n).toBe("grow");
    expect(v.categories.filter((c) => c.section === "vivero").map((c) => c.name)).toEqual(expect.arrayContaining(["Fertilizantes", "Medición"]));
    expect(v.samples.some((x) => /esqueje de potus/i.test(x.name))).toBe(true);
  });

  it("los fertilizantes no usan fotos de plantas de cannabis (no muestran el producto y en Vivero no hay aviso +18)", () => {
    for (const id of ["growshop", "vivero-growshop"])
      for (const p of getVertical(id).samples.filter((x) => /top crop/i.test(x.name)))
        expect(p.image ?? "", `${id}: ${p.name}`).not.toMatch(/grow-plantas-floracion|grow-hoja/);
  });

  it("un rubro desconocido o vacío cae en general", () => {
    expect(getVertical("nope").id).toBe("general");
    expect(getVertical(null).id).toBe("general");
    expect(getVertical(undefined).id).toBe("general");
  });

  it("incluye los rubros que antes tenían muestras", () => {
    expect(listVerticals().map((v) => v.id)).toEqual(expect.arrayContaining(["general", "indumentaria", "almacen", "panaderia"]));
  });

  it("attributesSchema rechaza claves desconocidas y valores fuera de opciones, y acepta {}", () => {
    const v = { ...getVertical("general"), attributeFields: [
      { key: "luz", label: "Luz", type: "select" as const, options: ["Sol pleno", "Sombra"] },
      { key: "mascotas", label: "Apta mascotas", type: "boolean" as const },
      { key: "tamano", label: "Tamaño", type: "text" as const },
    ] };
    const sch = attributesSchema(v);
    expect(sch.safeParse({}).success).toBe(true);
    expect(sch.safeParse({ luz: "Sombra", mascotas: true, tamano: "40 cm" }).success).toBe(true);
    expect(sch.safeParse({ color: "rojo" }).success).toBe(false);
    expect(sch.safeParse({ luz: "Luna llena" }).success).toBe(false);
    expect(sch.safeParse({ mascotas: "sí" }).success).toBe(false);
  });
});

describe("rubro vivero y growshop", () => {
  const v = getVertical("vivero-growshop");
  it("existe con su ficha de cuidados y aviso +18", () => {
    expect(v.id).toBe("vivero-growshop");
    expect(v.specsTitle).toBe("Ficha de cuidados");
    expect(v.features.ageGate).toBe(true);
    expect(v.categories.find((c) => c.name === "Parafernalia")?.ageRestricted).toBe(true);
    expect(v.attributeFields.map((f) => f.key)).toEqual(["luz", "riego", "ubicacion", "mascotas", "tamano", "maceta", "contenido"]);
  });
  it("tiene 33 muestras, al menos 2 por categoría", () => {
    expect(v.samples).toHaveLength(33);
    v.categories.forEach((_, i) => expect(v.samples.filter((s) => s.cat === i).length, v.categories[i].name).toBeGreaterThanOrEqual(2));
  });
  it("todos los códigos de barras son únicos, de 13 dígitos e internos (200…)", () => {
    const codes = v.samples.map((s) => s.barcode);
    codes.forEach((c) => expect(c).toMatch(/^200\d{10}$/));
    expect(new Set(codes).size).toBe(33);
  });
  it("una muestra tiene variantes de maceta N°12 / N°16 / N°20", () => {
    expect(v.samples.some((s) => s.options?.some((o) => o.values.join() === "N°12,N°16,N°20"))).toBe(true);
  });
  it("trae la página de cuidados al recibir la planta", () => {
    expect(v.pages?.some((p) => p.title === "Cuidados al recibir tu planta")).toBe(true);
  });
});

describe("rubro indumentaria y demo SIESTA", () => {
  const v = getVertical("indumentaria");
  const siesta = demoCatalog(ROPA_DEMO_SLUG)!;
  it("arranca con el estilo Urbana, 7 categorías con productos y entre 16 y 20 muestras", () => {
    expect(v.defaultStyle).toBe("urbana");
    expect(v.categories.map((c) => c.name)).toEqual(["Remeras", "Básicos", "Buzos", "Pantalones", "Camperas", "Calzado", "Accesorios"]);
    v.categories.forEach((c, i) => expect(v.samples.some((s) => s.cat === i), c.name).toBe(true));
    expect(v.samples.length).toBeGreaterThanOrEqual(16);
    expect(v.samples.length).toBeLessThanOrEqual(20);
  });
  it("cada clave de stock y cada color de foto corresponden a una variante que existe", () => {
    for (const s of [...v.samples, ...siesta.samples]) {
      const titles = (s.options ?? []).reduce<string[][]>((a, o) => a.flatMap((x) => o.values.map((y) => [...x, y])), [[]]).map((x) => x.join(" / "));
      for (const k of Object.keys(s.stock ?? {})) expect(titles, `${s.name}: ${k}`).toContain(k);
      const colors = s.options?.find((o) => o.name === "Color")?.values ?? [];
      for (const i of s.images ?? []) if (i.color) expect(colors, s.name).toContain(i.color);
    }
  });
  it("cada guía es válida y cubre todos los talles de los productos que la usan", () => {
    for (const { cats: _, ...c } of v.sizeCharts!) expect("value" in parseChart(c), c.name).toBe(true);
    for (const s of v.samples) {
      const sizes = s.options?.find((o) => o.name === "Talle")?.values;
      const chart = s.chart !== undefined ? v.sizeCharts![s.chart] : v.sizeCharts!.find((c) => c.cats.includes(s.cat));
      if (!sizes || !chart) continue;
      expect(chart.rows.map((r) => normalizeValue(r.size)), s.name).toEqual(expect.arrayContaining(sizes.map(normalizeValue)));
    }
  });
  it("las promos y colecciones de la demo apuntan a muestras que existen y convienen", () => {
    for (const cat of [v, siesta]) {
      for (const p of cat.demo!.promotions) {
        const list = cat.samples.filter((s) => p.cats.includes(s.cat));
        expect(list.length, p.name).toBeGreaterThan(0);
        if (p.packPrice) expect(Math.max(...list.map((s) => s.price)) * p.buyQty, p.name).toBeGreaterThan(p.packPrice);
      }
      for (const c of cat.demo!.collections) {
        for (const i of c.samples) expect(cat.samples[i], `${c.name}: ${i}`).toBeDefined();
        if (c.image) expect(fotoExiste(c.image), c.image).toBe(true);
      }
    }
  });
  it("todas las fotos existen en el repo", () => {
    for (const s of [...v.samples, ...siesta.samples]) for (const i of s.images ?? []) expect(fotoExiste(i.url), i.url).toBe(true);
  });
  it("SIESTA cambia 9 productos y el resto queda igual; el catálogo neutro no la nombra", () => {
    expect(siesta.samples.length).toBe(v.samples.length);
    expect(siesta.samples.filter((s, i) => s.name !== v.samples[i].name)).toHaveLength(9);
    expect(JSON.stringify(v)).not.toMatch(/siesta/i);
    expect(demoCatalog("otra-tienda")).toBeNull();
  });
  it("no usa marcas ajenas", () => {
    expect(JSON.stringify(siesta)).not.toMatch(/nike|adidas|corteiz|stussy|supreme|travis|messi|levi/i);
  });
});
