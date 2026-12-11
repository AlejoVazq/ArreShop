"use client";
import type { ReactNode } from "react";
import { useAdultConfirmed } from "./age-gate";
import { brandBtn, outlineBtn } from "./styles";

/** Tienda +18 al entrar: antes de cualquier página pide confirmar la edad (una vez por navegador, la misma clave que el aviso por categoría). */
export function StoreAgeGate({ storeSlug, name, logoUrl, children }: { storeSlug: string; name: string; logoUrl: string | null; children: ReactNode }) {
  const [ok, confirm] = useAdultConfirmed(storeSlug);
  if (ok) return <>{children}</>;
  // Mientras se lee el navegador no se muestra nada: así quien ya confirmó no ve el aviso parpadear.
  if (ok === null) return <div className="min-h-[70dvh]" aria-hidden />;
  return (
    <section aria-labelledby="store-age-title" className="grid min-h-[80dvh] place-items-center px-6 py-12 text-center">
      <div className="w-full max-w-md">
        {logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt={name} className="mx-auto h-24 w-auto max-w-56 object-contain" />
        ) : (
          <p className="text-[24px] font-bold tracking-[-0.015em]">{name}</p>
        )}
        <span className="mx-auto mt-8 grid h-14 w-14 place-items-center rounded-full border-2 border-t-ink text-[17px] font-bold">+18</span>
        <h1 id="store-age-title" className="mt-4 text-balance text-[24px] font-bold leading-tight">Esta tienda es para mayores de 18</h1>
        <p className="mt-2 text-[15.5px] text-t-ink-2">Para entrar, confirmá que sos mayor de edad.</p>
        <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
          <button type="button" onClick={confirm} className={brandBtn}>Soy mayor de 18</button>
          <a href="/" className={outlineBtn}>Salir</a>
        </div>
      </div>
    </section>
  );
}
