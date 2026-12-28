/** Catálogo de productos para Google Merchant Center y Meta (RSS 2.0 con campos g:). */
export type FeedItem = {
  id: string; group: string; title: string; description: string; link: string; images: string[]; inStock: boolean;
  price: number; comparePrice: number | null; productType: string | null; color: string | null; size: string | null; barcode: string | null;
};

// Los caracteres de control no son XML válido: uno solo haría rechazar el catálogo entero.
// eslint-disable-next-line no-control-regex
const x = (s: string) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const money = (c: number) => `${(c / 100).toFixed(2)} ARS`;

/** Código de barras real. Los que empiezan con 2 son internos de cada comercio: Google los rechaza. */
export function gtin(code: string | null): string | null {
  if (!code || !/^(\d{8}|\d{12,14})$/.test(code) || (code.length === 13 && code.startsWith("2"))) return null;
  const d = [...code].map(Number), check = d.pop()!;
  const sum = d.reverse().reduce((s, n, i) => s + n * (i % 2 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === check ? code : null;
}

export function feedXml(store: { name: string; link: string }, items: FeedItem[]): string {
  const tag = (k: string, v: string | null) => (v ? `<g:${k}>${x(v)}</g:${k}>` : "");
  const body = items.map((i) => {
    const offer = i.comparePrice !== null && i.comparePrice > i.price;
    const code = gtin(i.barcode);
    return `<item>${tag("id", i.id)}${tag("item_group_id", i.group)}${tag("title", i.title.slice(0, 150))}${tag("description", (i.description.trim() || i.title).slice(0, 5000))}${tag("link", i.link)}${tag("image_link", i.images[0] ?? null)}${i.images.slice(1, 10).map((u) => tag("additional_image_link", u)).join("")}${tag("availability", i.inStock ? "in_stock" : "out_of_stock")}${tag("price", money(offer ? i.comparePrice! : i.price))}${offer ? tag("sale_price", money(i.price)) : ""}${tag("condition", "new")}${tag("product_type", i.productType)}${tag("color", i.color)}${tag("size", i.size)}${code ? tag("gtin", code) : tag("identifier_exists", "no")}</item>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>${x(store.name)}</title><link>${x(store.link)}</link><description>${x(`Productos de ${store.name}`)}</description>\n${body.join("\n")}\n</channel></rss>\n`;
}
