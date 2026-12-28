import "server-only";
import { cookies } from "next/headers";
import { adultConfirmedIn } from "./domain/adult-consent";

/** Si quien pide la página ya confirmó que es mayor de 18 en esta tienda. */
export async function adultConfirmed(storeSlug: string): Promise<boolean> {
  const jar = await cookies();
  return adultConfirmedIn((n) => jar.get(n), storeSlug);
}

/**
 * Tienda +18 al entrar todavía sin confirmar. Cada página con productos tiene que cortar acá: aunque el layout
 * muestre solo el aviso, Next manda igual lo que arma la página.
 */
export async function storeLocked(s: { slug: string; adultOnly: boolean }): Promise<boolean> {
  return s.adultOnly && !(await adultConfirmed(s.slug));
}
