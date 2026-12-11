/** Lo mínimo de un producto para saber si es +18 (la forma que devuelve `adultSelect`). */
export type AdultInfo = {
  ageRestricted: boolean;
  category?: { ageRestricted: boolean; section?: { ageRestricted: boolean } | null } | null;
  bundleItems?: { variant: { product: Omit<AdultInfo, "bundleItems"> } }[];
};

function ownAdult(p: Omit<AdultInfo, "bundleItems">): boolean {
  return p.ageRestricted || !!p.category?.ageRestricted || !!p.category?.section?.ageRestricted;
}

/**
 * Un producto es +18 si lo es él, su categoría, la sección de su categoría o, si es un combo,
 * cualquiera de los productos que trae. En una tienda +18 al entrar, todo lo es.
 */
export function isAdultProduct(p: AdultInfo, storeAdultOnly = false): boolean {
  if (storeAdultOnly || ownAdult(p)) return true;
  return (p.bundleItems ?? []).some((b) => ownAdult(b.variant.product));
}
