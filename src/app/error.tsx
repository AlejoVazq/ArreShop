"use client";
import { useEffect } from "react";

/** Falla inesperada en cualquier pantalla: se explica y se puede reintentar. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="grid min-h-[70dvh] place-items-center px-6 py-16 text-center">
      <div>
        <h1 className="text-[30px] font-extrabold leading-tight">Algo falló de nuestro lado</h1>
        <p className="mx-auto mt-2 max-w-[42ch] text-[16.5px] text-texto-2">Probá de nuevo. Si sigue igual, volvé en unos minutos.</p>
        <button onClick={reset} className="mt-6 h-12 rounded-[10px] bg-texto px-6 text-[16px] font-bold text-white transition-transform active:scale-[0.97]">Probar de nuevo</button>
        {error.digest ? <p className="mt-4 text-[13px] text-texto-2">Código del error: {error.digest}</p> : null}
      </div>
    </div>
  );
}
