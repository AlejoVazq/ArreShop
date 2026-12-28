import { requireStore } from "@/lib/auth";
import { csvResponse } from "@/lib/download";
import { exportProducts } from "@/lib/product-import";

export async function GET() {
  const { store } = await requireStore();
  return csvResponse(await exportProducts(store.id), `productos-${store.slug}`);
}
