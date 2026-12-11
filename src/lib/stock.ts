import "server-only";
import type { Prisma, StockReason } from "@prisma/client";
import { db } from "./db";
import type { StockEdit } from "./domain/stock-edit";

export type StockChange = {
  storeId: string;
  variantId: string;
  delta: number;
  reason: StockReason;
  refId?: string;
  /** La Caja sin conexión vende igual aunque el stock quede negativo (la venta física ya ocurrió). */
  allowNegative?: boolean;
};
export type StockResult = { ok: true; stockAfter: number | null } | { ok: false; available: number };

/**
 * Único camino para cambiar Variant.stock: aplica el delta de forma atómica y deja un StockMovement.
 * Variantes con stock ilimitado (null) no se tocan ni registran movimiento.
 */
export async function applyStockChange(tx: Prisma.TransactionClient, c: StockChange): Promise<StockResult> {
  const v = await tx.variant.findFirst({ where: { id: c.variantId, product: { storeId: c.storeId } }, select: { stock: true } });
  if (!v) throw new Error(`Variante ${c.variantId} no pertenece a la tienda`);
  if (v.stock === null || c.delta === 0) return { ok: true, stockAfter: v.stock };

  // UPDATE ... RETURNING: la condición y el valor final salen de la misma fila bloqueada (seguro ante concurrencia).
  const allowNegative = c.allowNegative === true || c.delta > 0;
  const rows = await tx.$queryRaw<{ stock: number | null }[]>`
    UPDATE "Variant" SET "stock" = "stock" + ${c.delta}
    WHERE "id" = ${c.variantId} AND "stock" IS NOT NULL AND (${allowNegative} OR "stock" + ${c.delta} >= 0)
    RETURNING "stock"`;
  if (rows.length === 0) {
    const now = await tx.variant.findUniqueOrThrow({ where: { id: c.variantId }, select: { stock: true } });
    if (now.stock === null) return { ok: true, stockAfter: null };
    return { ok: false, available: now.stock };
  }
  const stockAfter = rows[0].stock;
  await tx.stockMovement.create({
    data: { storeId: c.storeId, variantId: c.variantId, delta: c.delta, reason: c.reason, refId: c.refId ?? null, stockAfter },
  });
  return { ok: true, stockAfter };
}

/** Edición manual desde el panel: fija el stock y registra la diferencia como movimiento MANUAL. */
export async function setStockManually(storeId: string, variantId: string, newStock: number | null, userNote?: string): Promise<void> {
  await db.$transaction(async (tx) => {
    const v = await tx.variant.findFirst({ where: { id: variantId, product: { storeId } }, select: { stock: true } });
    if (!v) throw new Error("Variante inexistente");
    if (newStock === null || v.stock === null) {
      await tx.variant.update({ where: { id: variantId }, data: { stock: newStock } });
      return;
    }
    const delta = newStock - v.stock;
    if (delta === 0) return;
    const res = await applyStockChange(tx, { storeId, variantId, delta, reason: "MANUAL", refId: userNote, allowNegative: true });
    if (!res.ok) throw new Error("No se pudo ajustar el stock");
  });
}

/** Aplica una edición del formulario de producto (ver domain/stock-edit). */
export async function applyStockEdit(storeId: string, variantId: string, edit: StockEdit): Promise<void> {
  if (edit.kind === "none") return;
  if (edit.kind === "set") return setStockManually(storeId, variantId, edit.value, "Edición desde el panel");
  await db.$transaction((tx) =>
    applyStockChange(tx, { storeId, variantId, delta: edit.delta, reason: "MANUAL", refId: "Edición desde el panel", allowNegative: true }),
  );
}
