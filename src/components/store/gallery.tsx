"use client";
import { useEffect, useRef, useState } from "react";
import { ProductThumb } from "@/components/product-thumb";
import { imageIndexForColor } from "@/lib/domain/colors";
import { cn } from "@/lib/utils";
import { useChoice } from "./choice";

/** Galería deslizable (scroll-snap) con miniaturas; en celular se pasa con el dedo. Al elegir un color, salta a su foto. */
export function Gallery({ images, name }: { images: { url: string; color: string | null }[]; name: string }) {
  const { color } = useChoice();
  const [i, setI] = useState(0);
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
          {images.map((im, j) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={im.url} src={im.url} alt={[name, im.color, j ? `foto ${j + 1}` : null].filter(Boolean).join(", ")} className="aspect-[var(--foto,1/1)] w-full shrink-0 snap-center object-cover" loading={j === 0 ? "eager" : "lazy"} />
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
