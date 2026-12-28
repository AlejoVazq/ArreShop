import "server-only";
import { activePromotions } from "./promotions";
import { getPublicStore } from "./store-public";
import { asStoreStyle } from "./store-style";

/** Lo que todas las tarjetas de una tienda comparten. Las dos consultas se hacen una sola vez por página (cache). */
export async function cardContext(storeSlug: string) {
  const s = await getPublicStore(storeSlug);
  return { promos: s ? await activePromotions(s.id) : [], installments: s?.installments ?? 0, urban: !!s && asStoreStyle(s.fontStyle) === "urbana" };
}
