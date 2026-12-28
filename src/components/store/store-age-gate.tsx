"use client";
import { useConfirmAdult } from "./age-gate";
import { brandBtn, outlineBtn } from "./styles";

/** Tienda +18 al entrar. El layout la muestra en lugar de la tienda cuando falta la confirmación (la tienda no se manda). */
export function StoreAgeGate({ storeSlug, name, logoUrl }: { storeSlug: string; name: string; logoUrl: string | null }) {
  const [confirm, busy] = useConfirmAdult(storeSlug);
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
          <button type="button" onClick={confirm} disabled={busy} className={brandBtn}>Soy mayor de 18</button>
          <a href="/" className={outlineBtn}>Salir</a>
        </div>
      </div>
    </section>
  );
}
