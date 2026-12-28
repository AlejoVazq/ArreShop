"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { adultConsentCookie } from "@/lib/domain/adult-consent";
import { brandBtn, outlineBtn } from "./styles";

/** Guarda la confirmación en la cookie de la tienda y vuelve a pedir la página: el servidor ahora manda el contenido. */
export function useConfirmAdult(storeSlug: string): [() => void, boolean] {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [clicked, setClicked] = useState(false);
  const confirm = () => {
    document.cookie = adultConsentCookie(storeSlug);
    setClicked(true);
    start(() => router.refresh());
  };
  return [confirm, pending || clicked];
}

/** Aviso en línea para productos o secciones +18. Lo muestra el servidor solo si falta la confirmación. */
export function AgeGatePrompt({ storeSlug, backHref }: { storeSlug: string; backHref: string }) {
  const [confirm, busy] = useConfirmAdult(storeSlug);
  return (
    <section aria-labelledby="age-gate-title" className="mx-auto my-6 max-w-lg rounded-[8px] border border-t-line bg-t-soft px-6 py-8 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border-2 border-t-ink text-[15px] font-bold">+18</span>
      <h2 id="age-gate-title" className="mt-4 text-[20px] font-bold">Productos para mayores de 18</h2>
      <p className="mt-2 text-[15px] text-t-ink-2">Para ver y comprar estos productos tenés que confirmar que sos mayor de edad.</p>
      <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
        <button type="button" onClick={confirm} disabled={busy} className={brandBtn}>Soy mayor de 18</button>
        <a href={backHref} className={outlineBtn}>Volver</a>
      </div>
    </section>
  );
}
