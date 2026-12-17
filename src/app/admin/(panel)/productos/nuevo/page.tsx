import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import { ProductForm } from "@/components/admin/product-form";
import { verticalForForm } from "@/lib/verticals";
import { canDescribe } from "@/lib/describe";
import { bundleOptionsFor } from "@/lib/products";
import { describeAction, saveProductAction } from "../actions";

export const metadata = { title: "Nuevo producto" };

export default async function NewProductPage() {
  const { store } = await requireStore();
  const [categories, bundleOptions, sizeCharts] = await Promise.all([
    db.category.findMany({ where: { storeId: store.id }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    bundleOptionsFor(store.id),
    db.sizeChart.findMany({ where: { storeId: store.id }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  return (
    <>
      <PageHeader title="Nuevo producto" back={{ href: "/admin/productos", label: "Productos" }} />
      <ProductForm
        action={saveProductAction}
        describe={canDescribe() ? describeAction : undefined}
        categories={categories}
        vertical={verticalForForm(store.vertical)}
        bundleOptions={bundleOptions}
        sizeCharts={sizeCharts}
        initial={{ name: "", description: "", price: null, comparePrice: null, categoryId: null, published: true, featured: false, images: [], options: [], variants: [{ optionValues: [], price: null, stock: null, sku: null, barcode: null }], attributes: {}, ageRestricted: false }}
      />
    </>
  );
}
