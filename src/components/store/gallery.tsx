"use client";
import { useRef, useState } from "react";
import { ProductThumb } from "@/components/product-thumb";
import { cn } from "@/lib/utils";

/** Galería deslizable (scroll-snap) con miniaturas; en celular se pasa con el dedo. */
export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  if (!images.length) return <ProductThumb name={name} />;
  const go = (j: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: j * el.clientWidth, behavior: "smooth" });
    setI(j);
  };
  return (
    <div className="min-w-0">
      <div className="relative">
        <div
          ref={track}
          className="sin-barra flex snap-x snap-mandatory overflow-x-auto rounded-[6px] bg-black/[0.04]"
          onScroll={(e) => {
            const el = e.currentTarget;
            const j = Math.round(el.scrollLeft / el.clientWidth);
            if (j !== i) setI(j);
          }}
          aria-roledescription="carrusel"
          aria-label={`Fotos de ${name}`}
        >
          {images.map((u, j) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={u} src={u} alt={j === 0 ? name : `${name}, foto ${j + 1}`} className="aspect-[var(--foto,1/1)] w-full shrink-0 snap-center object-cover" loading={j === 0 ? "eager" : "lazy"} />
          ))}
        </div>
        {images.length > 1 ? (
          <span className="tabular absolute bottom-3 right-3 rounded-[3px] bg-white/90 px-2 py-1 text-[12.5px] font-semibold md:hidden">
            {i + 1} / {images.length}
          </span>
        ) : null}
      </div>
      {images.length > 1 ? (
        <div className="sin-barra mt-3 hidden gap-2 overflow-x-auto md:flex">
          {images.map((u, j) => (
            <button
              key={u}
              onClick={() => go(j)}
              aria-label={`Ver foto ${j + 1}`}
              aria-current={j === i}
              className={cn("h-18 w-18 shrink-0 overflow-hidden rounded-[4px] border-2 transition", j === i ? "border-t-ink" : "border-transparent opacity-70 hover:opacity-100")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
