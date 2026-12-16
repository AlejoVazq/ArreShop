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
import { StockAlertFormView } from "./stock-alert-form";
import { ReviewsSummaryView } from "./reviews-summary";

type ProductRef = { id: string; storeId: string };

export function ProductSpecs({ attributes, vertical, plain }: { product: ProductRef; attributes: unknown; vertical: string | null; plain?: boolean }) {
  return <ProductSpecsView attributes={attributes} vertical={vertical} plain={plain} />;
}

/** Estrellas junto al título: solo si la tienda tiene reseñas activas y hay alguna publicada. */
export function ReviewsSummary({ stats }: { stats: { count: number; average: number } | null }) {
  if (!stats?.count) return null;
  return <ReviewsSummaryView count={stats.count} average={stats.average} />;
}

/** Solo para variantes agotadas (stock 0); las de stock ilimitado nunca se agotan. */
export function StockAlertForm({ storeSlug, variants }: { storeSlug: string; variants: { id: string; title: string; stock: number | null }[] }) {
  const out = variants.filter((v) => v.stock !== null && v.stock <= 0).map((v) => ({ id: v.id, title: v.title || "Única" }));
  if (!out.length) return null;
  return <StockAlertFormView storeSlug={storeSlug} variants={out} />;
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
