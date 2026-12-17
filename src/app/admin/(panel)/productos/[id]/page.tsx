import { notFound } from "next/navigation";
import { BellRing, ExternalLink, Trash2 } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader, buttonClass } from "@/components/ui";
import { ProductForm } from "@/components/admin/product-form";
import { verticalForForm } from "@/lib/verticals";
import { canDescribe } from "@/lib/describe";
import { bundleOptionsFor } from "@/lib/products";
import { deleteProductAction, describeAction, saveProductAction } from "../actions";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Editar producto" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { store } = await requireStore();
  const { id } = await params;
  const [p, categories, waiting, bundleOptions, sizeCharts] = await Promise.all([
    db.product.findFirst({
      where: { id, storeId: store.id },
      include: { images: { orderBy: { sortOrder: "asc" } }, options: { orderBy: { sortOrder: "asc" } }, variants: true, bundleItems: { select: { variantId: true, qty: true } } },
    }),
    db.category.findMany({ where: { storeId: store.id }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
    db.stockAlert.count({ where: { storeId: store.id, notifiedAt: null, variant: { productId: id } } }),
    bundleOptionsFor(store.id, id),
    db.sizeChart.findMany({ where: { storeId: store.id }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!p) notFound();
  return (
    <>
      <PageHeader
        title={p.name}
        back={{ href: "/admin/productos", label: "Productos" }}
        actions={
          <>
            <a href={`/${store.slug}/productos/${p.slug}`} target="_blank" className={buttonClass("secondary")}>
              <ExternalLink className="h-4 w-4" /> Ver en la tienda
            </a>
            <form action={deleteProductAction}>
              <input type="hidden" name="id" value={p.id} />
              <ConfirmButton message="¿Seguro que querés borrar este producto? No se puede deshacer.">
                <Trash2 className="h-4 w-4" /> Borrar
              </ConfirmButton>
            </form>
          </>
        }
      />
      {waiting > 0 ? (
        <p className="mb-5 flex items-center gap-2 rounded-lg border border-borde bg-fondo px-4 py-3 text-[15px]">
          <BellRing className="h-5 w-5 shrink-0 text-accion" />
          <span><b>{waiting === 1 ? "1 persona espera" : `${waiting} personas esperan`} que vuelva el stock.</b> Cuando cargues stock les avisamos por email.</span>
        </p>
      ) : null}
      <ProductForm
        action={saveProductAction}
        describe={canDescribe() ? describeAction : undefined}
        categories={categories}
        vertical={verticalForForm(store.vertical)}
        bundleOptions={bundleOptions}
        sizeCharts={sizeCharts}
        initial={{
          id: p.id,
          name: p.name,
          description: p.description ?? "",
          price: p.price,
          comparePrice: p.comparePrice,
          categoryId: p.categoryId,
          sizeChartId: p.sizeChartId,
          published: p.published,
          featured: p.featured,
          images: p.images.map((i) => ({ url: i.url, color: i.color })),
          options: p.options.map((o) => ({ name: o.name, values: o.values })),
          variants: p.variants.map((v) => ({ id: v.id, optionValues: v.optionValues, price: v.price, stock: v.stock, sku: v.sku, barcode: v.barcode })),
          attributes: (p.attributes ?? {}) as Record<string, string | boolean>,
          ageRestricted: p.ageRestricted,
          size: { weightGrams: p.weightGrams, heightCm: p.heightCm, widthCm: p.widthCm, lengthCm: p.lengthCm },
          kind: p.kind,
          bundleItems: p.bundleItems,
        }}
      />
    </>
  );
}
