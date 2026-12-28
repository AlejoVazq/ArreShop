import { z } from "zod";
import { normalizeValue } from "./colors";

export type SizeRow = { size: string; values: string[] };
export type SizeChartData = { name: string; note: string | null; columns: string[]; rows: SizeRow[] };

const schema = z.object({
  name: z.string().trim().min(2, "Ponele un nombre a la guía").max(60, "El nombre puede tener hasta 60 caracteres"),
  note: z.string().trim().max(200, "La aclaración puede tener hasta 200 caracteres").nullish(),
  columns: z.array(z.string().trim().min(1, "Completá el nombre de cada medida").max(30, "Cada medida puede tener hasta 30 caracteres")).min(1, "Agregá al menos una medida").max(6, "Hasta 6 medidas"),
  rows: z.array(z.object({
    size: z.string().trim().min(1, "Completá el talle de cada fila").max(12, "El talle puede tener hasta 12 caracteres"),
    values: z.array(z.string().trim().max(12, "Cada medida puede tener hasta 12 caracteres")),
  })).min(1, "Agregá al menos un talle").max(25, "Hasta 25 talles"),
});

export function parseChart(input: unknown): { error: string } | { value: SizeChartData } {
  const r = schema.safeParse(input);
  if (!r.success) return { error: r.error.issues[0]?.message ?? "Revisá la guía" };
  const { name, note, columns, rows } = r.data;
  const seen = new Set<string>();
  for (const row of rows) {
    const k = normalizeValue(row.size);
    if (seen.has(k)) return { error: `El talle ${row.size} está repetido` };
    seen.add(k);
    if (row.values.length !== columns.length || row.values.some((v) => !v)) return { error: `Completá todas las medidas del talle ${row.size}` };
  }
  return { value: { name, note: note || null, columns, rows } };
}

/** Guía que corresponde mostrar: la del producto o, si no tiene, la de su categoría. */
export function chartFor<C>(p: { sizeChart: C | null; category: { sizeChart: C | null } | null }): C | null {
  return p.sizeChart ?? p.category?.sizeChart ?? null;
}

/** Las filas se guardan como JSON: se leen sin confiar en la forma. */
export function chartRows(raw: unknown): SizeRow[] {
  const r = z.array(z.object({ size: z.string(), values: z.array(z.string()) })).safeParse(raw);
  return r.success ? r.data : [];
}
