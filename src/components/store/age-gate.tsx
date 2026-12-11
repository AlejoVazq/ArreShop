"use client";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { brandBtn, outlineBtn } from "./styles";

const key = (storeSlug: string) => `mt-adult-${storeSlug}`;
const EVENT = "mt-adult";

/** Si el comprador ya confirmó que es mayor de 18 en esta tienda (se recuerda en este navegador). null = todavía no se sabe. */
export function useAdultConfirmed(storeSlug: string): [boolean | null, () => void] {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    const read = () => {
      try {
        setOk(localStorage.getItem(key(storeSlug)) === "1");
      } catch {
        setOk(false);
      }
    };
    read();
    window.addEventListener(EVENT, read);
    return () => window.removeEventListener(EVENT, read);
  }, [storeSlug]);
  const confirm = () => {
    try {
      localStorage.setItem(key(storeSlug), "1");
    } catch {}
    setOk(true);
    window.dispatchEvent(new Event(EVENT));
  };
  return [ok, confirm];
}

/** Aviso en línea para productos o categorías +18: el contenido aparece al confirmar. No usa diálogos del navegador. */
export function AgeGate({ storeSlug, backHref, children }: { storeSlug: string; backHref: string; children: ReactNode }) {
  const [ok, confirm] = useAdultConfirmed(storeSlug);
  if (ok) return <>{children}</>;
  return (
    <section aria-labelledby="age-gate-title" className={cn("mx-auto my-6 max-w-lg rounded-[8px] border border-t-line bg-t-soft px-6 py-8 text-center", ok === null && "invisible")}>
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border-2 border-t-ink text-[15px] font-bold">+18</span>
      <h2 id="age-gate-title" className="mt-4 text-[20px] font-bold">Productos para mayores de 18</h2>
      <p className="mt-2 text-[15px] text-t-ink-2">Para ver y comprar estos productos tenés que confirmar que sos mayor de edad.</p>
      <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
        <button type="button" onClick={confirm} className={brandBtn}>Soy mayor de 18</button>
        <a href={backHref} className={outlineBtn}>Volver</a>
      </div>
    </section>
  );
}

/** Foto de un producto +18 en el catálogo: borrosa hasta confirmar la edad. */
export function AdultBlur({ storeSlug, children }: { storeSlug: string; children: ReactNode }) {
  const [ok] = useAdultConfirmed(storeSlug);
  if (ok) return <>{children}</>;
  return (
    <div className="relative">
      <div className="blur-xl" aria-hidden>{children}</div>
      <span className="absolute inset-0 grid place-items-center">
        <span className="rounded-[3px] bg-white px-2 py-1 text-[12px] font-bold text-t-ink">+18</span>
      </span>
    </div>
  );
}
