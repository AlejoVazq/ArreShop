import { db } from "./db";
import { ensurePlans, TRIAL_DAYS } from "./plans";
import { getVertical } from "./verticals";
import { slugify } from "./domain/slug";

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
}) {
  const vertical = getVertical(opts.vertical);
  const color = opts.primaryColor && /^#[0-9a-f]{6}$/i.test(opts.primaryColor) ? opts.primaryColor : undefined;
  await ensurePlans();
  const plan = await db.plan.findUniqueOrThrow({ where: { code: "comercio" } });
  const store = await db.store.create({
    data: {
      ownerId: opts.ownerId, name: opts.name, slug: opts.slug, vertical: vertical.id, category: vertical.name, whatsapp: opts.whatsapp,
      ...(color ? { primaryColor: color } : {}), logoUrl: opts.logoUrl ?? null,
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
  if (opts.withSamples) await addSampleProducts(store.id, vertical.id);
  return store;
}

/** Carga las categorías y los productos de ejemplo del rubro. El código de barras va en la primera variante. */
export async function addSampleProducts(storeId: string, verticalId: string | null) {
  const v = getVertical(verticalId);
  const sections = new Map<string, string>();
  for (const [i, sec] of (v.sections ?? []).entries()) {
    const row = await db.section.upsert({
      where: { storeId_slug: { storeId, slug: sec.slug } },
      update: {},
      create: { storeId, name: sec.name, slug: sec.slug, description: sec.description, sortOrder: i, ageRestricted: sec.ageRestricted ?? false },
    });
    sections.set(sec.slug, row.id);
  }
  const cats = [];
  for (const [i, c] of v.categories.entries())
    cats.push(await db.category.upsert({
      where: { storeId_slug: { storeId, slug: slugify(c.name) } },
      update: {},
      create: { storeId, name: c.name, slug: slugify(c.name), sortOrder: i, ageRestricted: c.ageRestricted ?? false, sectionId: (c.section && sections.get(c.section)) || null },
    }));
  const created: { variants: { id: string }[] }[] = [];
  for (const [i, it] of v.samples.entries()) {
    const options = it.options ?? [];
    const combos = options.length ? combinations(options.map((o) => o.values)) : [[]];
    created.push(await db.product.create({
      select: { variants: { select: { id: true }, orderBy: { id: "asc" }, take: 1 } },
      data: {
        storeId, name: it.name, slug: await uniqueProductSlug(storeId, it.name), description: it.desc, price: it.price,
        comparePrice: it.compare ?? null, categoryId: cats[it.cat]?.id, featured: i < 4,
        attributes: it.attributes ?? {}, images: it.image ? { create: [{ url: it.image }] } : undefined,
        ageRestricted: v.categories[it.cat]?.ageRestricted ?? false,
        options: { create: options.map((o, j) => ({ name: o.name, values: o.values, sortOrder: j })) },
        variants: { create: combos.map((c, j) => ({ title: c.join(" / "), optionValues: c, stock: 10, barcode: j === 0 ? (it.barcode ?? null) : null })) },
      },
    }));
  }
  // Combos de ejemplo: el stock sale de los componentes, así que su variante no lleva stock propio.
  for (const b of v.sampleBundles ?? []) {
    await db.product.create({
      data: {
        storeId, name: b.name, slug: await uniqueProductSlug(storeId, b.name), description: b.desc, price: b.price, kind: "BUNDLE",
        categoryId: cats[b.cat]?.id, ageRestricted: v.categories[b.cat]?.ageRestricted ?? false,
        images: b.image ? { create: [{ url: b.image }] } : undefined,
        variants: { create: [{ title: "", optionValues: [], stock: null }] },
        bundleItems: { create: b.items.map((it) => ({ variantId: created[it.sample].variants[0].id, qty: it.qty })) },
      },
    });
  }
}
