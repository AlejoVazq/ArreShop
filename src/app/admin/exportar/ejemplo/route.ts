import { requireStore } from "@/lib/auth";
import { toCsv } from "@/lib/domain/csv";
import { COLUMNS } from "@/lib/domain/product-sheet";
import { csvResponse } from "@/lib/download";

/** Un producto simple y otro con talles: alcanza para entender cómo se arma. */
export async function GET() {
  await requireStore();
  return csvResponse(toCsv([
    [...COLUMNS],
    ["", "Yerba mate x 1 kg", "Con palo, estacionada.", "Almacén", "5200", "", "", "", "", "", "", "", "", 20, "", "", "Sí", "No", 1050],
    ["", "Remera lisa", "Algodón peinado.", "Ropa", "15000", "18000", "Talle", "S", "Color", "Negro", "", "", "", 5, "", "", "Sí", "Sí", 200],
    ["", "Remera lisa", "", "", "", "", "Talle", "M", "Color", "Negro", "", "", "", 3, "", "", "", "", ""],
    ["", "Remera lisa", "", "", "", "", "Talle", "M", "Color", "Blanco", "", "", "16000", 2, "", "", "", "", ""],
  ]), "ejemplo-productos");
}
