/**
 * Confirmación de edad: se guarda en una cookie por tienda para que el servidor sepa si puede mandar
 * contenido +18. Mientras no esté, ni las fotos ni las fichas +18 viajan en la página.
 */
export const adultCookieName = (storeSlug: string) => `mt-adult-${storeSlug}`;

export function adultConfirmedIn(get: (name: string) => { value: string } | undefined, storeSlug: string): boolean {
  return get(adultCookieName(storeSlug))?.value === "1";
}

/** Lo que escribe el navegador al tocar "Soy mayor de 18". */
export function adultConsentCookie(storeSlug: string): string {
  return `${adultCookieName(storeSlug)}=1; path=/; max-age=31536000; samesite=lax`;
}
