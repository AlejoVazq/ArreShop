"use client";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { COLORES_MARCA, contrastText } from "@/lib/color";
import { formatARS } from "@/lib/domain/money";
import { cn } from "@/lib/utils";

const R = "/fotos/ropa/", A = "/fotos/almacen/", F = "/fotos/";
type Producto = [nombre: string, precio: number, foto: string];
/** Los ids son los de src/lib/verticals: viajan al alta. */
const RUBROS: { id: string; label: string; frase: string; productos: Producto[] }[] = [
  { id: "indumentaria", label: "Ropa", frase: "Entró la temporada nueva", productos: [["Remera Vereda", 4800000, R + "remera-vereda-crudo.jpg"], ["Buzo Domingo", 8900000, R + "buzo-domingo-gris.jpg"], ["Zapatilla blanca", 11500000, R + "zapatilla-blanca.jpg"], ["Gorro de lana", 2200000, R + "gorro-lana.jpg"]] },
  { id: "panaderia", label: "Panadería", frase: "Encargá y pasá a buscarlo recién hecho", productos: [["Medialunas, docena", 720000, A + "medialunas.jpg"], ["Pan de masa madre", 450000, A + "pan-masa-madre.jpg"], ["Torta, porción", 580000, A + "torta.jpg"], ["Baguette", 190000, A + "baguettes.jpg"]] },
  { id: "almacen", label: "Almacén", frase: "Pedí online y te lo llevamos", productos: [["Aceite de oliva", 890000, A + "aceite-oliva.jpg"], ["Frutos secos", 690000, A + "frutos-secos.jpg"], ["Miel pura", 540000, A + "miel.jpg"], ["Yerba barbacuá", 520000, A + "mate.jpg"]] },
  { id: "vivero-growshop", label: "Vivero", frase: "Plantas sanas, listas para tu casa", productos: [["Lavanda en maceta", 650000, F + "lavanda-maceta-barro.jpg"], ["Suculentas", 380000, F + "suculentas-macetas-blancas.jpg"], ["Aloe vera", 720000, F + "aloe-maceta-blanca.jpg"], ["Regadera", 940000, F + "regadera-verde.jpg"]] },
  { id: "general", label: "Otro", frase: "Comprá online, retirá en el local", productos: [["Bolso de cuero", 9800000, R + "bolso-cuero.jpg"], ["Anteojos de sol", 4200000, R + "anteojos.jpg"], ["Cinturón", 2600000, R + "cinturon.jpg"], ["Miel pura", 540000, A + "miel.jpg"]] },
];

/** Portada: escribís el nombre, elegís rubro y color, y la tienda se arma en el celular. Lo elegido viaja al alta. */
export function Armador({ price }: { price: string }) {
  const [name, setName] = useState("");
  const [rubro, setRubro] = useState(RUBROS[0]);
  const [color, setColor] = useState(COLORES_MARCA[0]);
  const shown = name.trim() || "Tu local";
  const ink = contrastText(color);

  return (
    <section className="grid lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="flex-col justify-center max-lg:contents lg:flex lg:py-10 lg:pl-[max(2rem,calc((100vw-1440px)/2+2rem))] lg:pr-14">
        <div className="px-4 pb-8 pt-8 sm:px-8 lg:p-0">
          <h1 className="max-w-[11ch] font-display text-[clamp(3rem,5.6vw,5.4rem)] leading-[0.92]">La vidriera que no cierra nunca</h1>
          <p className="mt-5 max-w-[44ch] text-[18px] leading-relaxed">Tu tienda online con tus fotos y tus colores. Cobrás directo en tu cuenta, sin comisión por venta.</p>
        </div>
        <form action="/registro" className="flex max-w-[520px] flex-col gap-5 px-4 pb-10 pt-7 max-lg:order-3 sm:px-8 lg:p-0 lg:pt-7">
          <div>
            <label htmlFor="tienda" className="text-[16px] font-bold">¿Cómo se llama tu local?</label>
            <input id="tienda" name="tienda" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} autoComplete="organization" placeholder="Escribilo y miralo armarse" className="mt-2 h-13 w-full rounded-[10px] border border-borde-fuerte bg-superficie px-4 text-[18px] outline-none focus:border-texto focus:ring-2 focus:ring-texto" />
          </div>
          <fieldset>
            <legend className="text-[16px] font-bold">¿Qué vendés?</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {RUBROS.map((r) => (
                <label key={r.id} className="cursor-pointer">
                  <input type="radio" name="rubro" value={r.id} checked={r.id === rubro.id} onChange={() => setRubro(r)} className="peer sr-only" />
                  <span className="flex h-11 items-center rounded-[10px] bg-relleno px-4 text-[16px] font-semibold transition-[background-color,color,transform] duration-(--t-rapido) active:scale-[0.97] peer-checked:bg-texto peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-texto">{r.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-[16px] font-bold">Tu color</legend>
            <div className="mt-2 grid max-w-[408px] grid-cols-8 gap-2">
              {COLORES_MARCA.map((c, i) => (
                <label key={c} className="cursor-pointer">
                  <input type="radio" name="color" value={c} checked={c === color} onChange={() => setColor(c)} aria-label={`Color ${i + 1}`} className="peer sr-only" />
                  <span style={{ background: c }} className="block aspect-square rounded-[10px] transition-transform duration-(--t-rapido) active:scale-[0.94] peer-checked:ring-2 peer-checked:ring-texto peer-checked:ring-offset-2 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-texto" />
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <button className="h-14 w-full rounded-[10px] bg-accion px-7 text-[18px] font-bold text-white transition-[background-color,transform] duration-(--t-rapido) hover:bg-accion-fuerte active:scale-[0.97] sm:w-auto">Abrir mi tienda gratis</button>
            <p className="mt-3 text-[15px] text-texto-2">14 días gratis, sin tarjeta. Después, desde {price} por mes.</p>
          </div>
        </form>
      </div>

      <div aria-hidden className="grid justify-items-center overflow-hidden bg-[#ffbe0b] px-4 max-lg:order-2 max-lg:h-[330px] max-lg:pt-6 lg:place-items-center lg:py-8">
        <div className="celular">
          <div className="store-theme flex h-full flex-col overflow-hidden rounded-[30px] bg-white text-t-ink">
            <div className="flex h-13 shrink-0 items-center justify-between gap-3 px-4">
              <span className="truncate text-[17px] font-bold">{shown}</span>
              <ShoppingBag className="h-5 w-5 shrink-0" strokeWidth={1.8} />
            </div>
            <div className="shrink-0 px-4 pb-5 pt-6 transition-[background-color,color] duration-(--t-medio)" style={{ background: color, color: ink }}>
              <p className={cn("line-clamp-3 break-words font-display", shown.length > 26 ? "text-[24px]" : shown.length > 13 ? "text-[31px]" : "text-[40px]", "leading-[0.98]")}>{shown}</p>
              <p className="mt-2 text-[14px] leading-snug">{rubro.frase}</p>
            </div>
            <ul key={rubro.id} className="arma grid grid-cols-2 gap-x-3 gap-y-4 p-4">
              {rubro.productos.map(([n, p, foto]) => (
                <li key={n} className="min-w-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={foto} alt="" className="aspect-square w-full rounded-[10px] bg-t-soft object-cover" />
                  <p className="mt-1.5 truncate text-[13px]">{n}</p>
                  <p className="text-[14px] font-bold">{formatARS(p)}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
