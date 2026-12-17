/** Eventos de la tienda para Google Analytics y el píxel de Meta. Si el comercio no los activó, no se manda nada a nadie. */
export type Medida = {
  que: "ver" | "agregar" | "iniciar" | "comprar";
  /** En centavos. */
  total: number;
  items: { id: string; name: string; price: number; qty: number }[];
  /** Solo en la compra: evita contarla dos veces. */
  pedido?: string;
};
type Conf = { pixel: string | null; google: string | null };
type W = Window & { fbq?: (...a: unknown[]) => void; gtag?: (...a: unknown[]) => void };

let activa: { slug: string; conf: Conf } | null = null;
let espera: { slug: string; m: Medida }[] = [];

/** Páginas con un código privado en la dirección: no se miden, para no mandarle ese código a nadie. */
export const esPrivada = (path: string) => /^\/[^/]+\/(pedido|opinar|carrito\/r)\//.test(path);
export const mideTienda = (slug: string) => activa?.slug === slug;

export function activarMedicion(slug: string, conf: Conf | null) {
  activa = conf ? { slug, conf } : null;
  const listos = conf ? espera.filter((e) => e.slug === slug) : [];
  espera = [];
  listos.forEach((e) => medir(slug, e.m));
}

const META = { ver: "ViewContent", agregar: "AddToCart", iniciar: "InitiateCheckout", comprar: "Purchase" } as const;
const GOOGLE = { ver: "view_item", agregar: "add_to_cart", iniciar: "begin_checkout", comprar: "purchase" } as const;

export function medir(slug: string, m: Medida) {
  // Los componentes de adentro avisan antes de que la medición termine de arrancar.
  if (!activa) { espera = [...espera.slice(-9), { slug, m }]; return; }
  if (activa.slug !== slug) return;
  const { pixel, google } = activa.conf, w = window as W, value = m.total / 100;
  if (pixel && w.fbq)
    w.fbq("trackSingle", pixel, META[m.que], {
      value, currency: "ARS", content_type: m.que === "ver" ? "product_group" : "product", content_ids: m.items.map((i) => i.id),
      contents: m.items.map((i) => ({ id: i.id, quantity: i.qty, item_price: i.price / 100 })),
    }, m.pedido ? { eventID: m.pedido } : undefined);
  if (google && w.gtag)
    w.gtag("event", GOOGLE[m.que], {
      send_to: google, value, currency: "ARS", ...(m.pedido ? { transaction_id: m.pedido } : {}),
      items: m.items.map((i) => ({ item_id: i.id, item_name: i.name, price: i.price / 100, quantity: i.qty })),
    });
}
