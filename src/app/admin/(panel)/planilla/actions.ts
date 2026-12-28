"use server";
import { revalidatePath } from "next/cache";
import { requireStore } from "@/lib/auth";
import { decodeCsv, parseCsv } from "@/lib/domain/csv";
import { readSheet } from "@/lib/domain/product-sheet";
import { previewImport, runImport, type ImportRow } from "@/lib/product-import";

const MAX_BYTES = 3 * 1024 * 1024;

/** `apply` vacío: solo revisa. El archivo se vuelve a leer al confirmar: no se confía en lo que mandó la pantalla. */
export async function importAction(fd: FormData): Promise<{ error: string } | { applied: boolean; rows: ImportRow[] }> {
  const { store } = await requireStore();
  const f = fd.get("file");
  if (!(f instanceof File) || !f.size) return { error: "Elegí el archivo de la planilla" };
  if (/\.(xlsx?|ods|numbers)$/i.test(f.name)) return { error: "Ese es el archivo de Excel. En Excel elegí Guardar como, tipo CSV, y subí ese." };
  if (f.size > MAX_BYTES) return { error: "El archivo pesa más de 3 MB. Partilo en dos." };
  const sheet = readSheet(parseCsv(decodeCsv(await f.arrayBuffer())));
  if ("error" in sheet) return sheet;
  if (!fd.get("apply")) return { applied: false, rows: await previewImport(store, sheet.products) };
  const rows = await runImport(store, sheet.products, { stock: fd.get("stock") === "on" });
  revalidatePath("/admin", "layout");
  revalidatePath(`/${store.slug}`, "layout");
  return { applied: true, rows };
}
