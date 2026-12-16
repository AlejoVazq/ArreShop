"use client";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { formatARS } from "@/lib/domain/money";
import { cn } from "@/lib/utils";

const PRECIO = 4800000;
const h3 = "font-display text-[clamp(1.9rem,3vw,2.75rem)] leading-[0.98]";
const boton = "grid h-12 min-w-12 place-items-center rounded-[10px] text-[17px] font-bold transition-[background-color,color,transform] duration-(--t-rapido) active:scale-[0.94]";

/** Tres funciones que se prueban acá mismo, en vez de leerlas. */
export function Demostraciones() {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <Talles />
      <div className="grid gap-3">
        <Promo />
        <Puntos />
      </div>
    </div>
  );
}

const STOCK: Record<string, Record<string, number>> = { crudo: { S: 4, M: 1, L: 0, XL: 6 }, negro: { S: 0, M: 5, L: 3, XL: 2 } };
function Talles() {
  const [color, setColor] = useState("crudo");
  const [talle, setTalle] = useState("M");
  const queda = STOCK[color][talle];
  return (
    <div className="flex flex-col overflow-hidden rounded-[14px] bg-[#f0f0f0]">
      <div className="relative min-h-[300px] flex-1">
        {["crudo", "negro"].map((c) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={c} src={`/fotos/ropa/remera-tres-de-la-tarde-${c}.jpg`} alt={c === color ? `Remera color ${c}` : ""} loading="lazy" className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-(--t-medio)", c === color ? "opacity-100" : "opacity-0")} />
        ))}
      </div>
      <div className="p-6 sm:p-8">
        <h3 className={h3}>Cada talle con su stock</h3>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Color">
          {["crudo", "negro"].map((c) => <button key={c} type="button" aria-pressed={c === color} onClick={() => setColor(c)} className={cn(boton, "px-4 capitalize", c === color ? "bg-texto text-white" : "bg-white")}>{c}</button>)}
        </div>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Talle">
          {["S", "M", "L", "XL"].map((t) => <button key={t} type="button" aria-pressed={t === talle} onClick={() => setTalle(t)} className={cn(boton, t === talle ? "bg-texto text-white" : "bg-white", STOCK[color][t] === 0 && "line-through")}>{t}</button>)}
        </div>
        <p aria-live="polite" className="mt-4 min-h-[3em] max-w-[44ch] text-[17px]">
          {queda === 0 ? "Agotado. El cliente deja su mail y le avisamos solos cuando lo repongas." : queda === 1 ? "Queda la última." : `Quedan ${queda}.`}
        </p>
      </div>
    </div>
  );
}

function Promo() {
  const [n, setN] = useState(3);
  const gratis = Math.floor(n / 3);
  const faltan = 3 - (n % 3);
  return (
    <div className="rounded-[14px] bg-[#ffbe0b] p-6 sm:p-8">
      <h3 className={h3}>Llevá 3, pagá 2</h3>
      <p className="mt-2 max-w-[44ch] text-[17px]">La promo se aplica sola en el carrito. Vos elegís en qué productos.</p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Sacar una remera" disabled={n === 1} onClick={() => setN(n - 1)} className={cn(boton, "bg-white disabled:opacity-50")}><Minus className="h-5 w-5" /></button>
          <span className="w-12 text-center text-[20px] font-bold">{n}</span>
          <button type="button" aria-label="Sumar una remera" disabled={n === 9} onClick={() => setN(n + 1)} className={cn(boton, "bg-white disabled:opacity-50")}><Plus className="h-5 w-5" /></button>
        </div>
        <p aria-live="polite" className="text-right">
          {gratis ? <s className="mr-2 text-[17px]"><span className="sr-only">Antes </span>{formatARS(n * PRECIO)}</s> : null}
          <b className="font-display text-[34px] leading-none">{formatARS((n - gratis) * PRECIO)}</b>
          <span className="block text-[15px]">{gratis ? `${gratis} ${gratis === 1 ? "va" : "van"} de regalo` : `Con ${faltan} más, una va de regalo`}</span>
        </p>
      </div>
    </div>
  );
}

function Puntos() {
  const [compras, setCompras] = useState(1);
  const puntos = compras * 480, meta = 1440, llego = puntos >= meta;
  return (
    <div className="rounded-[14px] bg-[#5b2bd9] p-6 text-white sm:p-8">
      <h3 className={h3}>Puntos para que vuelvan</h3>
      <p aria-live="polite" className="mt-2 min-h-[3em] max-w-[44ch] text-[17px]">
        {llego ? `Con ${puntos} puntos, Marta tiene $ 5.000 de descuento en la próxima.` : `Marta compró ${compras === 1 ? "una vez" : `${compras} veces`} y junta ${puntos} puntos. Le faltan ${meta - puntos} para un descuento.`}
      </p>
      <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/25"><div className="h-full w-full origin-left rounded-full bg-white transition-transform duration-(--t-largo) ease-(--ease-out-expo)" style={{ transform: `scaleX(${Math.min(1, puntos / meta)})` }} /></div>
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="button" onClick={() => setCompras(llego ? 1 : compras + 1)} className={cn(boton, "bg-white px-5 text-texto")}>{llego ? "Empezar de nuevo" : "Que compre otra vez"}</button>
        <span className="text-[15px]">Es un ejemplo: los valores los ponés vos.</span>
      </div>
    </div>
  );
}
