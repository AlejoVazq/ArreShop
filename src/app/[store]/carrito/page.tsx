import { CartView } from "@/components/store/cart-view";

export const metadata = { title: "Carrito" };

export default async function CartPage({ params }: { params: Promise<{ store: string }> }) {
  const { store } = await params;
  return <CartView storeSlug={store} />;
}
