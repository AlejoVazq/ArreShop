import { db } from "./db";
import { ensurePlans, TRIAL_DAYS } from "./plans";
import { samplesFor } from "./samples";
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
  ownerId: string; name: string; slug: string; category: string | null; whatsapp: string | null; withSamples: boolean;
  /** Paso 3 del onboarding: color de marca (#RRGGBB) y logo ya subido. */
  primaryColor?: string | null; logoUrl?: string | null;
}) {
  const color = opts.primaryColor && /^#[0-9a-f]{6}$/i.test(opts.primaryColor) ? opts.primaryColor : undefined;
  await ensurePlans();
  const plan = await db.plan.findUniqueOrThrow({ where: { code: "comercio" } });
  const store = await db.store.create({
    data: {
      ownerId: opts.ownerId, name: opts.name, slug: opts.slug, category: opts.category, whatsapp: opts.whatsapp,
      ...(color ? { primaryColor: color } : {}), logoUrl: opts.logoUrl ?? null,
      bannerTitle: opts.name, bannerText: "Comprá online y retirá en el local o recibilo en tu casa.",
      subscription: { create: { planId: plan.id, status: "TRIAL", trialEndsAt: new Date(Date.now() + TRIAL_DAYS * 86400_000) } },
      pages: {
        create: [
          { title: "Cómo comprar", slug: "como-comprar", content: "1. Elegí tus productos y agregalos al carrito.\n2. Elegí cómo recibirlo: retiro en el local o envío.\n3. Pagá por transferencia, en efectivo o con Mercado Pago.\n4. Te avisamos por WhatsApp cuando esté listo." },
          { title: "Cambios y devoluciones", slug: "cambios", content: "Tenés 30 días para cambiar tu compra presentando el comprobante. El producto tiene que estar sin uso y con su etiqueta." },
        ],
      },
    },
  });
  if (opts.withSamples) await addSampleProducts(store.id, opts.category);
  return store;
}

export async function addSampleProducts(storeId: string, category: string | null) {
  const s = samplesFor(category);
  const cats = [];
  for (const [i, name] of s.cats.entries())
    cats.push(await db.category.create({ data: { storeId, name, slug: slugify(name), sortOrder: i } }));
  for (const [i, it] of s.items.entries()) {
    const options = it.options ?? [];
    const combos = options.length ? combinations(options.map((o) => o.values)) : [[]];
    await db.product.create({
      data: {
        storeId, name: it.name, slug: await uniqueProductSlug(storeId, it.name), description: it.desc, price: it.price,
        comparePrice: it.compare ?? null, categoryId: cats[it.cat]?.id, featured: i < 4,
        options: { create: options.map((o, j) => ({ name: o.name, values: o.values, sortOrder: j })) },
        variants: { create: combos.map((c) => ({ title: c.join(" / "), optionValues: c, stock: 10 })) },
      },
    });
  }
}
