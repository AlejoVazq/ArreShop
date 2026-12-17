import "server-only";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "./db";
import { ROUNDINGS, bulkRows, describeOp, rowsKey, type PriceOp, type PriceRow } from "./domain/price-bulk";

export const opSchema = z.object({
  dir: z.enum(["up", "down"]), unit: z.enum(["percent", "amount"]),
  value: z.number({ message: "Poné cuánto" }).positive("Poné cuánto"),
  round: z.number().refine((n) => (ROUNDINGS as readonly number[]).includes(n)),
  asOffer: z.boolean(),
}).refine((o) => o.unit !== "percent" || o.value <= (o.dir === "down" ? 90 : 500), { message: "Ese porcentaje es demasiado grande. Revisalo." });

/** categoryId: "" = todos; "none" = sin categoría. */
async function compute(storeId: string, categoryId: string, op: PriceOp) {
  const category = categoryId && categoryId !== "none" ? await db.category.findFirst({ where: { id: categoryId, storeId }, select: { name: true } }) : null;
  if (categoryId && categoryId !== "none" && !category) return null;
  const products = await db.product.findMany({
    where: { storeId, ...(categoryId === "none" ? { categoryId: null } : categoryId ? { categoryId } : {}) },
    orderBy: { name: "asc" },
    select: { id: true, name: true, price: true, comparePrice: true, variants: { select: { id: true, price: true, title: true } } },
  });
  const rows = bulkRows(products, op);
  const names = new Map(products.flatMap((p) => [[p.id, p.name] as const, ...p.variants.map((v) => [v.id, v.title ? `${p.name} (${v.title})` : p.name] as const)]));
  return { rows, names, scope: category?.name ?? (categoryId === "none" ? "sin categoría" : "todos los productos") };
}

export async function previewPrices(storeId: string, categoryId: string, op: PriceOp) {
  const r = await compute(storeId, categoryId, op);
  if (!r) return null;
  return { key: rowsKey(r.rows), count: r.rows.length, sample: r.rows.slice(0, 200).map((x) => ({ name: r.names.get(x.id) ?? "", from: x.from, to: x.to, strike: x.ct })) };
}

/** Escribe todos los precios juntos, solo donde el precio sigue siendo el esperado. Devuelve los ids que cambió. */
async function write(tx: Prisma.TransactionClient, storeId: string, rows: PriceRow[]): Promise<Set<string>> {
  const done = new Set<string>();
  const p = rows.filter((r) => r.k === "p"), v = rows.filter((r) => r.k === "v");
  if (p.length) {
    const out = await tx.$queryRaw<{ id: string }[]>`
      UPDATE "Product" t SET "price" = d.b, "comparePrice" = NULLIF(d.c, -1), "updatedAt" = now()
      FROM unnest(${p.map((r) => r.id)}::text[], ${p.map((r) => r.from)}::int[], ${p.map((r) => r.to)}::int[], ${p.map((r) => r.ct ?? -1)}::int[]) AS d(id, a, b, c)
      WHERE t."id" = d.id AND t."storeId" = ${storeId} AND t."price" = d.a RETURNING t."id"`;
    out.forEach((r) => done.add(r.id));
  }
  if (v.length) {
    const out = await tx.$queryRaw<{ id: string }[]>`
      UPDATE "Variant" t SET "price" = d.b
      FROM unnest(${v.map((r) => r.id)}::text[], ${v.map((r) => r.from)}::int[], ${v.map((r) => r.to)}::int[]) AS d(id, a, b), "Product" q
      WHERE t."id" = d.id AND q."id" = t."productId" AND q."storeId" = ${storeId} AND t."price" = d.a RETURNING t."id"`;
    out.forEach((r) => done.add(r.id));
  }
  return done;
}

class Moved extends Error {}

export async function applyPrices(storeId: string, categoryId: string, op: PriceOp, key: string): Promise<{ error: string } | { count: number }> {
  const r = await compute(storeId, categoryId, op);
  const moved = { error: "Cambió algún precio mientras mirabas. Volvé a ver cómo queda y confirmá." };
  if (!r || rowsKey(r.rows) !== key) return moved;
  if (!r.rows.length) return { error: "Con esos datos no cambia ningún precio" };
  try {
    await db.$transaction(async (tx) => {
      const done = await write(tx, storeId, r.rows);
      if (done.size !== r.rows.length) throw new Moved();
      await tx.priceChange.create({ data: { storeId, summary: describeOp(op, r.scope), count: r.rows.length, changes: r.rows as unknown as Prisma.InputJsonValue } });
    });
  } catch (e) {
    if (e instanceof Moved) return moved;
    throw e;
  }
  return { count: r.rows.length };
}

/** Vuelve atrás un cambio. Los precios que se tocaron después se respetan. */
export async function undoPrices(storeId: string, id: string): Promise<{ restored: number; kept: number } | null> {
  return db.$transaction(async (tx) => {
    const mark = await tx.priceChange.updateMany({ where: { id, storeId, undoneAt: null }, data: { undoneAt: new Date() } });
    if (mark.count !== 1) return null;
    const c = await tx.priceChange.findUniqueOrThrow({ where: { id } });
    const back = (c.changes as unknown as PriceRow[]).map((r) => ({ ...r, from: r.to, to: r.from, cf: r.ct, ct: r.cf }));
    const done = await write(tx, storeId, back);
    return { restored: done.size, kept: back.length - done.size };
  });
}
