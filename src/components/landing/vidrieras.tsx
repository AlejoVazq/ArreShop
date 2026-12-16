"use client";
import Link from "next/link";
import { useState } from "react";

const SHOPS = [
  { name: "SIESTA", kind: "Ropa", href: "/ropa-de-muestra", photo: "/fotos/ropa/remera-tres-de-la-tarde-negro.jpg", bg: "#ff4b1f", ink: "#151515" },
  { name: "Vivero de muestra", kind: "Plantas", href: "/vivero-de-muestra", photo: "/fotos/lavanda-maceta-barro.jpg", bg: "#1d7a45", ink: "#ffffff" },
  { name: "Raíz Grow", kind: "Growshop", href: "/growshop-de-muestra", photo: "/fotos/hidroponia-plantines.jpg", bg: "#5b2bd9", ink: "#ffffff" },
];

/** Portada: una cuadra de vidrieras. Tres son tiendas de muestra; la cuarta toma el nombre que escribís. */
export function Vidrieras({ price }: { price: string }) {
  const [name, setName] = useState("");
  const shown = name.trim();
  return (
    <section className="flex flex-col lg:min-h-[calc(100svh-4rem)]">
      <div className="mx-auto grid w-full max-w-[1440px] gap-x-12 gap-y-6 px-4 pb-9 pt-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-end lg:pb-12 lg:pt-10">
        <h1 className="max-w-[11ch] font-display text-[clamp(3.1rem,7.2vw,6rem)] leading-[0.92]">La vidriera que no cierra nunca</h1>
        <div>
          <p className="max-w-[40ch] text-[18px] leading-relaxed">Tu tienda online con tus fotos y tus colores. Cobrás directo en tu cuenta, sin comisión por venta.</p>
          <form action="/registro" className="mt-5 flex flex-col gap-2.5">
            <label htmlFor="tienda" className="text-[15px] font-bold">¿Cómo se llama tu local?</label>
            <input id="tienda" name="tienda" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="organization" className="h-13 w-full rounded-[10px] border border-borde-fuerte bg-superficie px-4 text-[18px] outline-none focus:border-texto focus:ring-2 focus:ring-texto" />
            <button className="h-13 rounded-[10px] bg-accion px-6 text-[18px] font-bold text-white transition-[background-color,transform] active:scale-[0.97] hover:bg-accion-fuerte">Abrir mi tienda gratis</button>
          </form>
          <p className="mt-3 text-[15px] text-texto-2">14 días gratis, sin tarjeta. Después, desde {price} por mes.</p>
        </div>
      </div>

      <ul className="grid flex-1 grid-cols-2 lg:min-h-[400px] lg:grid-cols-[1.2fr_1.25fr_0.95fr_1fr]">
        <li className="flex min-h-[300px] flex-col bg-[#ffbe0b] p-3 pb-0 text-texto sm:p-4 sm:pb-0 lg:min-h-0">
          <div className="vidrio grid flex-1 place-items-center rounded-md bg-white p-3">
            <p aria-live="polite" className={`relative z-10 w-full break-words text-center font-display leading-[0.95] ${shown.length > 24 ? "text-[24px] sm:text-[32px]" : shown.length > 11 ? "text-[32px] sm:text-[44px]" : "text-[42px] sm:text-[60px]"}`}>{shown || "Tu local"}</p>
          </div>
          <Sign name={shown ? "Abre hoy" : "Acá vas vos"} kind="" />
        </li>
        {SHOPS.map((s) => (
          <li key={s.href} className="flex min-h-[300px] lg:min-h-0" style={{ background: s.bg, color: s.ink }}>
            <Link href={s.href} className="flex min-w-0 flex-1 flex-col p-3 pb-0 outline-offset-[-6px] focus-visible:outline-current sm:p-4 sm:pb-0">
              <span className="vidrio block flex-1 rounded-md bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.photo} alt="" className="absolute inset-0 h-full w-full object-cover" />
              </span>
              <Sign name={s.name} kind={s.kind} />
            </Link>
          </li>
        ))}
      </ul>
      <p className="px-4 py-3 text-[14px] text-texto-2 sm:px-8">Son tiendas de muestra: entrá y probalas como si fueras a comprar.</p>
    </section>
  );
}

function Sign({ name, kind }: { name: string; kind: string }) {
  return (
    <span className="flex min-h-14 flex-wrap items-center justify-between gap-x-3 py-2.5 sm:min-h-16">
      <span className="text-[17px] font-bold leading-tight sm:text-[21px]">{name}</span>
      {kind ? <span className="text-[15px]">{kind}</span> : null}
    </span>
  );
}
