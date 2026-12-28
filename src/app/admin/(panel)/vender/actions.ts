"use server";
import { revalidatePath } from "next/cache";
import { requireStore } from "@/lib/auth";
import { SaleError, placeCounterSale, type SaleInput } from "@/lib/counter-sale";

export async function saleAction(input: SaleInput): Promise<{ error: string } | { orderId: string; number: number }> {
  const { store } = await requireStore();
  try {
    const r = await placeCounterSale(store.id, input);
    revalidatePath("/admin", "layout");
    revalidatePath(`/${store.slug}`, "layout");
    return r;
  } catch (e) {
    if (e instanceof SaleError) return { error: e.message };
    console.error("[venta]", e);
    return { error: "No pudimos guardar la venta. Probá de nuevo: si ya se había guardado, no se duplica." };
  }
}
