import { CartView } from "@/components/store/cart-view";
import { activePromotions } from "@/lib/promotions";
import { getPublicStore } from "@/lib/store-public";

export const metadata = { title: "Carrito" };

export default async function CartPage({ params }: { params: Promise<{ store: string }> }) {
  const { store } = await params;
  const s = await getPublicStore(store);
  return <CartView storeSlug={store} hasPromos={!!s && (await activePromotions(s.id)).length > 0} />;
}
