"use server";
import { ReviewError, submitReview } from "@/lib/reviews";

export async function submitReviewAction(storeSlug: string, token: string, raw: { productId: string; rating: number; text?: string; authorName: string }): Promise<{ ok: true } | { error: string }> {
  try {
    await submitReview(storeSlug, token, raw);
    return { ok: true };
  } catch (e) {
    if (e instanceof ReviewError) return { error: e.message };
    console.error("[reseñas]", e);
    return { error: "No pudimos guardar tu opinión. Probá de nuevo." };
  }
}
