import { db } from "@/lib/db";
import { isAdultProduct } from "@/lib/domain/adult";
import { bundleStock } from "@/lib/domain/bundles";
import { isColorOption, isSizeOption, normalizeValue } from "@/lib/domain/colors";
import { feedXml } from "@/lib/domain/feed";
import { adultSelect } from "@/lib/store-public";
import { appUrl } from "@/lib/utils";

/** Catálogo para Google y Meta. Nunca lleva productos para mayores de 18, ocultos ni sin foto. */
export async function GET(_: Request, { params }: { params: Promise<{ store: string }> }) {
  const s = await db.store.findUnique({ where: { slug: (await params).store }, select: { id: true, slug: true, name: true, status: true, adultOnly: true } });
  if (!s || s.status !== "ACTIVE" || s.adultOnly) return new Response("No encontrado", { status: 404 });
  const products = await db.product.findMany({
    where: { storeId: s.id, published: true, images: { some: {} } },
    orderBy: { createdAt: "asc" },
    take: 5000,
    select: {
      id: true, slug: true, name: true, description: true, price: true, comparePrice: true, kind: true, ageRestricted: true,
      category: { select: { name: true, ...adultSelect.category.select } },
      images: { orderBy: { sortOrder: "asc" }, select: { url: true, color: true } },
      options: { orderBy: { sortOrder: "asc" }, select: { name: true } },
      variants: { select: { id: true, title: true, price: true, stock: true, barcode: true, optionValues: true } },
      bundleItems: { select: { qty: true, variant: { select: { stock: true, product: adultSelect.bundleItems.select.variant.select.product } } } },
    },
  });
  const abs = (u: string) => (u.startsWith("http") ? u : appUrl(u));
  const items = products.filter((p) => !isAdultProduct(p)).flatMap((p) => {
    const ci = p.options.findIndex((o) => isColorOption(o.name)), si = p.options.findIndex((o) => isSizeOption(o.name));
    const bundle = p.kind === "BUNDLE" ? bundleStock(p.bundleItems.map((b) => ({ qty: b.qty, stock: b.variant.stock }))) : undefined;
    return p.variants.map((v) => {
      const color = ci >= 0 ? (v.optionValues[ci] ?? null) : null;
      // Primero las fotos de ese color; después las que sirven para todos.
      const own = color ? p.images.filter((i) => i.color && normalizeValue(i.color) === normalizeValue(color)) : [];
      const rest = p.images.filter((i) => !i.color);
      const images = [...own, ...rest];
      const stock = bundle === undefined ? v.stock : bundle;
      return {
        id: v.id, group: p.id, title: v.title ? `${p.name} - ${v.title}` : p.name, description: p.description ?? "", link: appUrl(`/${s.slug}/productos/${p.slug}`),
        images: (images.length ? images : p.images).map((i) => abs(i.url)), inStock: stock === null || stock > 0,
        price: v.price ?? p.price, comparePrice: p.comparePrice, productType: p.category?.name ?? null, color, size: si >= 0 ? (v.optionValues[si] ?? null) : null, barcode: v.barcode,
      };
    });
  });
  return new Response(feedXml({ name: s.name, link: appUrl(`/${s.slug}`) }, items), { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=900" } });
}
