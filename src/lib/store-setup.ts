import { db } from "./db";
import { ensurePlans, TRIAL_DAYS } from "./plans";
import { getVertical, type Vertical } from "./verticals";
import { demoCatalog } from "./demo-catalogs";
import { slugify } from "./domain/slug";
import { STORE_STYLES } from "./store-style";

export async function uniqueProductSlug(storeId: string, name: string, excludeId?: string) {
  const base = slugify(name) || "producto";
  let slug = base;
  for (let i = 2; ; i++) {
    const hit = await db.product.findFirst({ where: { storeId, slug, NOT: excludeId ? { id: excludeId } : undefined } });
    if (!hit) return slug;
    slug = `${base}-${i}`;
  }
}

/** Genera todas las combinaciones de opciones: [["S","M"],["Rojo"]] -> [["S","Rojo"],["M","Rojo"]] */
export function combinations(values: string[][]): string[][] {
  return values.reduce<string[][]>((acc, vals) => acc.flatMap((a) => vals.map((v) => [...a, v])), [[]]);
}

export async function createStoreFor(opts: {
  ownerId: string; name: string; slug: string; vertical: string | null; whatsapp: string | null; withSamples: boolean;
  /** Paso 3 del onboarding: color de marca (#RRGGBB) y logo ya subido. */
  primaryColor?: string | null; logoUrl?: string | null;
  /** Estilo elegido en la portada; si no vino, el del rubro. */
  fontStyle?: string | null;
}) {
  const vertical = getVertical(opts.vertical);
  const estilo = (STORE_STYLES as readonly string[]).includes(opts.fontStyle ?? "") ? opts.fontStyle! : vertical.defaultStyle;
  const color = opts.primaryColor && /^#[0-9a-f]{6}$/i.test(opts.primaryColor) ? opts.primaryColor : undefined;
  await ensurePlans();
  const plan = await db.plan.findUniqueOrThrow({ where: { code: "comercio" } });
  const store = await db.store.create({
    data: {
      ownerId: opts.ownerId, name: opts.name, slug: opts.slug, vertical: vertical.id, category: vertical.name, whatsapp: opts.whatsapp,
      ...(color ? { primaryColor: color } : {}), ...(estilo ? { fontStyle: estilo } : {}), logoUrl: opts.logoUrl ?? null,
      bannerTitle: opts.name, bannerText: vertical.bannerText, adultOnly: vertical.features.adultOnly ?? false,
      subscription: { create: { planId: plan.id, status: "TRIAL", trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 86400_000) } },
      pages: {
        create: [
          { title: "Cómo comprar", slug: "como-comprar", content: "1. Elegí tus productos y agregalos al carrito.\n2. Elegí cómo recibirlo: retiro en el local o envío.\n3. Pagá por transferencia, en efectivo o con Mercado Pago.\n4. Te avisamos por WhatsApp cuando esté listo." },
          { title: "Cambios y devoluciones", slug: "cambios", content: "Tenés 30 días para cambiar tu compra presentando el comprobante. El producto tiene que estar sin uso y con su etiqueta." },
          ...(vertical.pages ?? []),
        ],
      },
    },
  });
  if (opts.withSamples) await addSampleProducts(store.id, vertical.id, demoCatalog(store.slug));
  return store;
}

/** Carga las categorías y los productos de ejemplo del rubro (o de `catalog`, en una demo con marca propia). El código de barras va en la primera variante. */
export async function addSampleProducts(storeId: string, verticalId: string | null, catalog?: Vertical | null) {
  const v = catalog ?? getVertical(verticalId);
  const ownFeatured = v.samples.some((x) => x.featured !== undefined);
  const sections = new Map<string, string>();
  for (const [i, sec] of (v.sections ?? []).entries()) {
    const row = await db.section.upsert({
      where: { storeId_slug: { storeId, slug: sec.slug } },
      update: {},
      create: { storeId, name: sec.name, slug: sec.slug, description: sec.description, sortOrder: i, ageRestricted: sec.ageRestricted ?? false },
    });
    sections.set(sec.slug, row.id);
  }
  const charts: string[] = [];
  for (const { cats: _, ...c } of v.sizeCharts ?? []) {
    const had = await db.sizeChart.findFirst({ where: { storeId, name: c.name }, select: { id: true } });
    charts.push((had ?? (await db.sizeChart.create({ data: { storeId, ...c }, select: { id: true } }))).id);
  }
  const chartOfCat = (i: number) => charts[(v.sizeCharts ?? []).findIndex((c) => c.cats.includes(i))] ?? null;
  const cats = [];
  for (const [i, c] of v.categories.entries())
    cats.push(await db.category.upsert({
      where: { storeId_slug: { storeId, slug: slugify(c.name) } },
      update: {},
      create: { storeId, name: c.name, slug: slugify(c.name), sortOrder: i, ageRestricted: c.ageRestricted ?? false, sectionId: (c.section && sections.get(c.section)) || null, sizeChartId: chartOfCat(i) },
    }));
  const created: { variants: { id: string }[] }[] = [];
  for (const [i, it] of v.samples.entries()) {
    const options = it.options ?? [];
    const combos = options.length ? combinations(options.map((o) => o.values)) : [[]];
    created.push(await db.product.create({
      select: { variants: { select: { id: true }, orderBy: { id: "asc" }, take: 1 } },
      data: {
        storeId, name: it.name, slug: await uniqueProductSlug(storeId, it.name), description: it.desc, price: it.price,
        comparePrice: it.compare ?? null, categoryId: cats[it.cat]?.id, featured: ownFeatured ? !!it.featured : i < 8,
        attributes: it.attributes ?? {}, images: { create: (it.images ?? (it.image ? [{ url: it.image }] : [])).map((x, j) => ({ url: x.url, color: x.color ?? null, sortOrder: j })) },
        sizeChartId: it.chart === undefined ? null : (charts[it.chart] ?? null),
        ageRestricted: v.categories[it.cat]?.ageRestricted ?? false,
        options: { create: options.map((o, j) => ({ name: o.name, values: o.values, sortOrder: j })) },
        variants: { create: combos.map((c, j) => ({ title: c.join(" / "), optionValues: c, stock: it.stock?.[c.join(" / ")] ?? 10, barcode: j === 0 ? (it.barcode ?? null) : null })) },
      },
    }));
  }
  for (const b of v.sampleBundles ?? []) await createSampleBundle(storeId, b, cats[b.cat]?.id, v.categories[b.cat]?.ageRestricted ?? false, (i) => created[i]?.variants[0]?.id);
}

type SampleBundle = NonNullable<ReturnType<typeof getVertical>["sampleBundles"]>[number];

/**
 * Crea un combo de muestra. El stock sale de los componentes, así que su variante no lleva stock propio.
 * Sin foto propia usa la del primer componente que tenga.
 */
async function createSampleBundle(storeId: string, b: SampleBundle, categoryId: string | undefined, ageRestricted: boolean, variantOf: (sample: number) => string | undefined) {
  const items = b.items.map((it) => ({ variantId: variantOf(it.sample), qty: it.qty }));
  if (items.some((it) => !it.variantId)) return false;
  const image = b.image ?? (await db.productImage.findFirst({
    where: { product: { variants: { some: { id: { in: items.map((it) => it.variantId!) } } } } },
    orderBy: { sortOrder: "asc" }, select: { url: true },
  }))?.url;
  await db.product.create({
    data: {
      storeId, name: b.name, slug: await uniqueProductSlug(storeId, b.name), description: b.desc, price: b.price, kind: "BUNDLE",
      categoryId, ageRestricted, featured: true,
      images: image ? { create: [{ url: image }] } : undefined,
      variants: { create: [{ title: "", optionValues: [], stock: null }] },
      bundleItems: { create: items.map((it) => ({ variantId: it.variantId!, qty: it.qty })) },
    },
  });
  return true;
}

/**
 * Agrega a una tienda que ya existe los combos de muestra de su rubro que todavía no tiene (por nombre),
 * armados con sus productos de igual nombre. No toca nada más. Devuelve los nombres que creó.
 */
export async function addMissingSampleBundles(storeId: string, verticalId: string | null): Promise<string[]> {
  const v = getVertical(verticalId);
  const made: string[] = [];
  for (const b of v.sampleBundles ?? []) {
    if (await db.product.findFirst({ where: { storeId, name: b.name }, select: { id: true } })) continue;
    const variants = new Map<number, string>();
    for (const it of b.items) {
      const p = await db.product.findFirst({ where: { storeId, name: v.samples[it.sample].name }, select: { variants: { select: { id: true }, orderBy: { id: "asc" }, take: 1 } } });
      if (p?.variants[0]) variants.set(it.sample, p.variants[0].id);
    }
    const cat = await db.category.findFirst({ where: { storeId, slug: slugify(v.categories[b.cat]?.name ?? "") }, select: { id: true, ageRestricted: true } });
    if (await createSampleBundle(storeId, b, cat?.id, cat?.ageRestricted ?? false, (i) => variants.get(i))) made.push(b.name);
  }
  return made;
}
