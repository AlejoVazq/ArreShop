"use server";
import { StockAlertError, subscribeStockAlert } from "@/lib/stock-alerts";

export async function subscribeStockAlertAction(storeSlug: string, variantId: string, email: string): Promise<{ ok: true } | { error: string }> {
  try {
    await subscribeStockAlert(storeSlug, variantId, email);
    return { ok: true };
  } catch (e) {
    if (e instanceof StockAlertError) return { error: e.message };
    console.error("[stock-alert]", e);
    return { error: "No pudimos anotarte. Probá de nuevo." };
  }
}
