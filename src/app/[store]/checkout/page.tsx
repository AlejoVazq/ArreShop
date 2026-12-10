import { CheckoutView } from "@/components/store/checkout-view";

export const metadata = { title: "Finalizar compra" };

export default async function CheckoutPage({ params }: { params: Promise<{ store: string }> }) {
  const { store } = await params;
  return <CheckoutView storeSlug={store} />;
}
