export const RESERVED_SLUGS = new Set([
  "admin", "api", "login", "registro", "superadmin", "uploads", "_next", "planes", "ayuda",
  "salir", "dev", "static", "public", "www", "app", "tienda", "tiendas", "favicon.ico", "robots.txt", "sitemap.xml", "mapa", "maplibre",
  "recuperar", "terminos", "privacidad", "opengraph-image", "opengraph-image.png", "icon.svg", "feed",
]);

export function slugify(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function isReservedSlug(s: string): boolean {
  return RESERVED_SLUGS.has(s.toLowerCase());
}
