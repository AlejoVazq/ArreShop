import { contrastText } from "./color";

/** Estilos de tienda que se eligen en Diseño (Store.fontStyle). "urbana" cambia más que la letra: ver globals.css. */
export const STORE_STYLES = ["moderna", "clasica", "amigable", "urbana"] as const;
export type StoreStyle = (typeof STORE_STYLES)[number];

export const asStoreStyle = (s: string): StoreStyle => ((STORE_STYLES as readonly string[]).includes(s) ? (s as StoreStyle) : "moderna");

const INK = "#111111";

/**
 * Colores de la tienda. --brand pinta los botones y --promo las ofertas y la barra de anuncios.
 * En Urbana los botones son negros y el color del comercio queda reservado para las promos.
 */
export function storeStyleVars(color: string, style: string) {
  const brand = asStoreStyle(style) === "urbana" ? INK : color;
  return {
    "--brand": brand,
    "--brand-contrast": contrastText(brand),
    "--promo": color,
    "--promo-contrast": contrastText(color),
  };
}
