/** Páginas oficiales de seguimiento. Ninguna documenta un enlace directo al envío: se abre la página y se pega el código. */
export const CARRIERS: Record<string, string | null> = {
  "Correo Argentino": "https://www.correoargentino.com.ar/formularios/e-commerce",
  Andreani: "https://www.andreani.com/",
  OCA: "https://www.oca.com.ar/Busquedas/Envios",
  Otro: null,
};
export const trackingPage = (carrier: string | null | undefined): string | null => (carrier && CARRIERS[carrier]) || null;
