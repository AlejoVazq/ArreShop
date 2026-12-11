import type { Prisma, Product, Store, Variant } from "@prisma/client";
import { db } from "@/lib/db";

let n = 0;
const uid = () => `${Date.now().toString(36)}${(n++).toString(36)}`;

/** Trunca todas las tablas de la app (no las migraciones). */
export async function resetDb(): Promise<void> {
  const rows = await db.$queryRaw<{ tablename: string }[]>`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (rows.length) await db.$executeRawUnsafe(`TRUNCATE ${rows.map((r) => `"${r.tablename}"`).join(", ")} RESTART IDENTITY CASCADE`);
}

/** Usuario + tienda activa con transferencia y retiro habilitados. */
export async function makeStore(over: Partial<Prisma.StoreUncheckedCreateInput> = {}): Promise<Store> {
  const id = uid();
  const user = await db.user.create({ data: { name: "Dueño", email: `d${id}@test.local`, passwordHash: "x" } });
  return db.store.create({
    data: { ownerId: user.id, slug: `tienda-${id}`, name: `Tienda ${id}`, transferEnabled: true, transferAlias: "tienda.test", ...over },
  });
}

export async function makeProduct(
  storeId: string,
  opts: { price?: number; stock?: number | null; variants?: { title: string; stock: number | null }[] } = {},
): Promise<Product & { variants: Variant[] }> {
  const id = uid();
  const variants = opts.variants ?? [{ title: "", stock: opts.stock === undefined ? 10 : opts.stock }];
  return db.product.create({
    data: {
      storeId, name: `Producto ${id}`, slug: `producto-${id}`, price: opts.price ?? 100000,
      variants: { create: variants.map((v) => ({ title: v.title, optionValues: v.title ? [v.title] : [], stock: v.stock })) },
    },
    include: { variants: true },
  });
}

export const baseCheckout = { name: "Ana Pérez", email: "ana@test.local", phone: "2478123456" };
