"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { LocalMapa } from "@/lib/mapa";
import type { Teselas } from "./estilo";

// MapLibre usa WebGL y window: solo en el navegador.
const Mapa3D = dynamic(() => import("./mapa-3d").then((m) => m.Mapa3D), {
  ssr: false,
  loading: () => <div className="plano-surface h-full min-h-[inherit] w-full" aria-hidden />,
});

/** Carga el mapa cuando entra en pantalla (en la landing está más abajo; no tiene sentido bajar WebGL antes). */
export function MapaCliente({
  locales,
  modo,
  teselas = null,
  hora = null,
  inicial = null,
}: {
  locales: LocalMapa[];
  modo: "completo" | "vitrina";
  teselas?: Teselas;
  hora?: string | null;
  inicial?: string | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [ver, setVer] = useState(modo === "completo");
  useEffect(() => {
    if (ver || !ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVer(true), { rootMargin: "300px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ver]);
  return (
    <div ref={ref} className={modo === "vitrina" ? "h-full w-full" : "min-h-[calc(100dvh-64px)]"}>
      {ver ? <Mapa3D locales={locales} modo={modo} teselas={teselas} hora={hora} inicial={inicial} /> : <div className="plano-surface h-full w-full" aria-hidden />}
    </div>
  );
}
