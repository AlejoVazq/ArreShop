"use client";
import { useEffect, useRef, useState } from "react";
import { Maximize2 } from "lucide-react";
import { ProductThumb } from "@/components/product-thumb";
import { imageIndexForColor } from "@/lib/domain/colors";
import { cn } from "@/lib/utils";
import { useChoice } from "./choice";
import { useNovedades } from "./novedades";
import { Visor } from "./visor";
import { desplazar } from "@/lib/movimiento";

/** Galería deslizable (scroll-snap) con miniaturas; en celular se pasa con el dedo. Al elegir un color, salta a su foto. */
export function Gallery({ images, name, urban = false }: { images: { url: string; color: string | null }[]; name: string; urban?: boolean }) {
  const { color } = useChoice();
  const [i, setI] = useState(0);
  const nuevo = useNovedades();
  const [visor, setVisor] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  useEffect(() => {
    const smooth = !first.current && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    first.current = false;
    const j = imageIndexForColor(images, color);
    const el = track.current;
    if (j < 0 || !el) return;
    el.scrollTo({ left: j * el.clientWidth, behavior: smooth ? "smooth" : "instant" });
  }, [color, images]);
  if (!images.length) return <ProductThumb name={name} />;
  const go = (j: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: j * el.clientWidth, behavior: desplazar() });
    setI(j);
  };
  // Urbana en pantallas grandes: todas las fotos en dos columnas (la del color elegido primero).
  const sel = imageIndexForColor(images, color);
  const grilla = urban && images.length > 1 ? (sel > 0 ? [images[sel], ...images.filter((_, k) => k !== sel)] : images) : null;
  return (
    <div className="min-w-0">
      {grilla ? (
        <div className="hidden grid-cols-2 gap-0.5 md:grid">
          {grilla.map((im, j) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={im.url} src={im.url} onClick={nuevo ? () => { setI(images.indexOf(im)); setVisor(true); } : undefined} alt={[name, im.color, j ? `foto ${j + 1}` : null].filter(Boolean).join(", ")} className={cn(nuevo && "cursor-zoom-in", "aspect-[var(--foto,1/1)] w-full bg-black/[0.04] object-cover")} loading={j < 2 ? "eager" : "lazy"} />
          ))}
        </div>
      ) : null}
      <div className={cn("relative", urban && "-mx-4 sm:mx-0", grilla && "md:hidden")}>
        <div
          ref={track}
          className={cn("sin-barra flex snap-x snap-mandatory overflow-x-auto bg-black/[0.04]", !urban && "rounded-[6px]")}
          onScroll={(e) => {
            const el = e.currentTarget;
            const j = Math.round(el.scrollLeft / el.clientWidth);
            if (j !== i) setI(j);
          }}
          aria-roledescription="carrusel"
          aria-label={`Fotos de ${name}`}
        >
          {images.map((im, j) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={im.url} src={im.url} onClick={nuevo ? () => setVisor(true) : undefined} alt={[name, im.color, j ? `foto ${j + 1}` : null].filter(Boolean).join(", ")} className={cn(nuevo && "cursor-zoom-in", "aspect-[var(--foto,1/1)] w-full shrink-0 snap-center object-cover")} loading={j === 0 ? "eager" : "lazy"} />
          ))}
        </div>
        {nuevo ? (
          <button type="button" onClick={() => setVisor(true)} aria-label="Ver la foto a pantalla completa" className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-white/90 transition-transform active:scale-95"><Maximize2 className="h-4.5 w-4.5" /></button>
        ) : null}
        {visor ? <Visor images={images} name={name} desde={i} onClose={(j) => { setVisor(false); const el = track.current; if (el) el.scrollLeft = j * el.clientWidth; }} /> : null}
        {images.length > 1 && urban ? (
          <span aria-hidden className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
            {images.map((im, j) => <span key={im.url} className={cn("h-1.5 rounded-full transition-[width,background-color] duration-300", j === i ? "w-5 bg-t-ink" : "w-1.5 bg-t-ink/30")} />)}
          </span>
        ) : images.length > 1 ? (
          <span className="tabular absolute bottom-3 right-3 rounded-[3px] bg-white/90 px-2 py-1 text-[12.5px] font-semibold md:hidden">
            {i + 1} / {images.length}
          </span>
        ) : null}
      </div>
      {images.length > 1 && !urban ? (
        <div className="sin-barra mt-3 hidden gap-2 overflow-x-auto md:flex">
          {images.map((im, j) => (
            <button
              key={im.url}
              type="button"
              onClick={() => go(j)}
              aria-label={`Ver foto ${j + 1}`}
              aria-current={j === i}
              className={cn("h-18 w-18 shrink-0 overflow-hidden rounded-[4px] border-2 transition-[opacity,border-color]", j === i ? "border-t-ink" : "border-transparent opacity-70 hover:opacity-100")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
