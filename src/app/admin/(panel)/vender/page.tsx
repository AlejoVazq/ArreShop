import { requireStore } from "@/lib/auth";
import { saleCatalog } from "@/lib/counter-sale";
import { EmptyState, LinkButton, PageHeader } from "@/components/ui";
import { SaleForm } from "./sale-form";

export const metadata = { title: "Cargar una venta" };

export default async function SalePage() {
  const { store } = await requireStore();
  const products = await saleCatalog(store.id);
  return (
    <>
      <PageHeader title="Cargar una venta" description="Para lo que vendés en el local o por WhatsApp: descuenta el stock y suma en tus reportes." />
      {products.length ? <SaleForm products={products} /> : <EmptyState title="Primero cargá tus productos" text="Cuando tengas productos los vas a poder vender desde acá." action={<LinkButton href="/admin/productos/nuevo">Nuevo producto</LinkButton>} />}
    </>
  );
}
