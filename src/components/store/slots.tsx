/**
 * Ranuras de la ficha de producto. Cada parte del roadmap v2 llena la suya:
 *  - ProductSpecs     → P2 (ficha del rubro: cuidados de la planta, talles, etc.)
 *  - ReviewsSummary   → P3 (reseñas)
 *  - StockAlertForm   → P3 (avisame cuando entre)
 *  - RelatedProducts  → recibe las recomendaciones de relatedProducts (misma categoría, comprados juntos, destacados).
 * Mientras no tengan contenido devuelven null: la ficha no reserva espacio vacío.
 */
import { ProductCard, type CardProduct } from "./product-card";
import { ProductSpecsView } from "./product-specs";

type ProductRef = { id: string; storeId: string };

export function ProductSpecs({ attributes, vertical }: { product: ProductRef; attributes: unknown; vertical: string | null }) {
  return <ProductSpecsView attributes={attributes} vertical={vertical} />;
}

export function ReviewsSummary(props: { product: ProductRef }) {
  void props;
  return null;
}

export function StockAlertForm(props: { product: ProductRef; soldOut: boolean }) {
  void props;
  return null;
}

export function RelatedProducts({ storeSlug, products, transferPct }: { storeSlug: string; products: (CardProduct & { id: string })[]; transferPct: number }) {
  if (!products.length) return null;
  return (
    <section className="mt-16">
      <h2 className="border-b border-t-line pb-3 text-[22px] font-bold tracking-[-0.015em]">También te puede gustar</h2>
      <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} storeSlug={storeSlug} p={p} transferPct={transferPct} />)}
      </div>
    </section>
  );
}
