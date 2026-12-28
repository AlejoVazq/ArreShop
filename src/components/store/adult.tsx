import type { ReactNode } from "react";
import { adultConfirmed } from "@/lib/adult-consent-server";
import { cn } from "@/lib/utils";
import { AgeGatePrompt } from "./age-gate";

/**
 * Foto +18: si el cliente no confirmó la edad, en su lugar va un cuadro con "+18" y la foto real ni
 * siquiera viaja en la página. `className` le da al cuadro el tamaño de la foto que reemplaza.
 */
export async function AdultBlur({ storeSlug, className, children }: { storeSlug: string; className?: string; children: ReactNode }) {
  if (await adultConfirmed(storeSlug)) return <>{children}</>;
  return (
    <div className={cn("grid aspect-[var(--foto,1/1)] w-full place-items-center bg-gradient-to-br from-black/[0.06] via-black/[0.12] to-black/[0.2]", className)} role="img" aria-label="Contenido para mayores de 18">
      <span className="rounded-[3px] bg-white px-2 py-1 text-[12px] font-bold text-t-ink">+18</span>
    </div>
  );
}

/** Contenido +18 (ficha, grilla de una sección): sin confirmación se muestra el aviso y el contenido no se manda. */
export async function AdultGate({ storeSlug, backHref, children }: { storeSlug: string; backHref: string; children: ReactNode }) {
  if (await adultConfirmed(storeSlug)) return <>{children}</>;
  return <AgeGatePrompt storeSlug={storeSlug} backHref={backHref} />;
}
