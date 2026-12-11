import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { requireStore } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader, buttonClass } from "@/components/ui";
import { ProductForm } from "@/components/admin/product-form";
import { verticalForForm } from "@/lib/verticals";
import { deleteProductAction, saveProductAction } from "../actions";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Editar producto" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { store } = await requireStore();
  const { id } = await params;
  const [p, categories] = await Promise.all([
    db.product.findFirst({
      where: { id, storeId: store.id },
      include: { images: { orderBy: { sortOrder: "asc" } }, options: { orderBy: { sortOrder: "asc" } }, variants: true },
    }),
    db.category.findMany({ where: { storeId: store.id }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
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
      <ProductForm
        action={saveProductAction}
        categories={categories}
        vertical={verticalForForm(store.vertical)}
        initial={{
          id: p.id,
          name: p.name,
          description: p.description ?? "",
          price: p.price,
          comparePrice: p.comparePrice,
          categoryId: p.categoryId,
          published: p.published,
          featured: p.featured,
          images: p.images.map((i) => i.url),
          options: p.options.map((o) => ({ name: o.name, values: o.values })),
          variants: p.variants.map((v) => ({ id: v.id, optionValues: v.optionValues, price: v.price, stock: v.stock, sku: v.sku, barcode: v.barcode })),
          attributes: (p.attributes ?? {}) as Record<string, string | boolean>,
          ageRestricted: p.ageRestricted,
        }}
      />
    </>
  );
}
