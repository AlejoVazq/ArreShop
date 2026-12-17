import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { demoSlugs } from "@/lib/demo-slugs";
import { isAdultProduct } from "@/lib/domain/adult";
import { adultSelect } from "@/lib/store-public";
import { appUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Lo que Google puede mostrar: tiendas reales y activas, sin demostraciones ni nada para mayores de 18. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const stores = await db.store.findMany({
    where: { status: "ACTIVE", isDemo: false, adultOnly: false, slug: { notIn: demoSlugs() } },
    select: {
      slug: true,
      pages: { where: { published: true }, select: { slug: true } },
      products: { where: { published: true }, select: { slug: true, updatedAt: true, ...adultSelect }, orderBy: { updatedAt: "desc" }, take: 2000 },
    },
  });
  const fixed = ["", "/mapa", "/terminos", "/privacidad"].map((u) => ({ url: appUrl(u) || appUrl("/") }));
  const shops = stores.flatMap((s) => {
    const open = s.products.filter((p) => !isAdultProduct(p));
    if (!open.length) return [];
    const base = appUrl(`/${s.slug}`);
    return [
      { url: base, lastModified: open[0].updatedAt }, { url: `${base}/productos` },
      ...s.pages.map((p) => ({ url: `${base}/p/${p.slug}` })),
      ...open.map((p) => ({ url: `${base}/productos/${p.slug}`, lastModified: p.updatedAt })),
    ];
  });
  return [...fixed, ...shops].slice(0, 50_000);
}
