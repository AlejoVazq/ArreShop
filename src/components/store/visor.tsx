"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { desplazar } from "@/lib/movimiento";
import { cn } from "@/lib/utils";

/** Fotos a pantalla completa. Se pasa con el dedo o las flechas; tocar una foto la agranda. */
export function Visor({ images, name, desde, onClose }: { images: { url: string }[]; name: string; desde: number; onClose: (ultima: number) => void }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const pista = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(desde);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    const d = dialogo.current, p = pista.current, fondo = document.body.style.overflow;
    d?.showModal();
    if (p) p.scrollLeft = desde * p.clientWidth;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = fondo; };
  }, [desde]);

  const ir = (j: number) => {
    const p = pista.current;
    if (!p || j < 0 || j >= images.length) return;
    setZoom(false);
    p.scrollTo({ left: j * p.clientWidth, behavior: desplazar() });
  };
  const boton = "grid h-12 w-12 place-items-center rounded-full bg-white text-t-ink shadow-[0_2px_10px_rgb(0_0_0/0.18)] disabled:invisible";
  return (
    <dialog
      ref={dialogo}
      aria-label={`Fotos de ${name}`}
      onClose={() => onClose(i)}
      onKeyDown={(e) => { if (e.key === "ArrowRight") ir(i + 1); if (e.key === "ArrowLeft") ir(i - 1); }}
      className="visor m-0 h-dvh max-h-none w-screen max-w-none bg-white p-0 text-t-ink"
    >
      <div
        ref={pista}
        onScroll={(e) => {
          const j = Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth);
          if (j !== i) { setI(j); setZoom(false); }
        }}
        className={cn("sin-barra flex h-full overscroll-contain", zoom ? "overflow-hidden" : "snap-x snap-mandatory overflow-x-auto")}
      >
        {images.map((im, j) => {
          const grande = zoom && j === i;
          return (
            <div key={im.url} className={cn("sin-barra h-full w-full shrink-0 snap-center", grande ? "overflow-auto" : "overflow-hidden")}>
              <button type="button" tabIndex={j === i ? 0 : -1} aria-label={grande ? "Achicar la foto" : `Agrandar la foto ${j + 1}`} onClick={() => setZoom(!grande)} className={cn("block", grande ? "w-[220%] cursor-zoom-out" : "h-full w-full cursor-zoom-in")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={im.url} alt={`${name}, foto ${j + 1}`} className={grande ? "w-full max-w-none" : "h-full w-full object-contain"} />
              </button>
            </div>
          );
        })}
      </div>
      <button type="button" onClick={() => dialogo.current?.close()} aria-label="Cerrar" className={cn(boton, "absolute right-4 top-4")}><X className="h-5 w-5" /></button>
      {images.length > 1 ? (
        <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-4">
          <button type="button" onClick={() => ir(i - 1)} disabled={i === 0} aria-label="Foto anterior" className={boton}><ArrowLeft className="h-5 w-5" /></button>
          <span className="tabular rounded-full bg-white px-3 py-1.5 text-[15px] font-semibold shadow-[0_2px_10px_rgb(0_0_0/0.18)]">{i + 1} de {images.length}</span>
          <button type="button" onClick={() => ir(i + 1)} disabled={i === images.length - 1} aria-label="Foto siguiente" className={boton}><ArrowRight className="h-5 w-5" /></button>
        </div>
      ) : null}
    </dialog>
  );
}
