"use client";
import { useState } from "react";
import { ProductThumb } from "@/components/product-thumb";
import { cn } from "@/lib/utils";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  if (!images.length) return <ProductThumb name={name} rounded="rounded-3xl" />;
  return (
    <div>
      <div className="overflow-hidden rounded-3xl bg-[#f4f2ee]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[i]} alt={name} className="aspect-square w-full object-cover" />
      </div>
      {images.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((u, j) => (
            <button key={u} onClick={() => setI(j)} aria-label={`Foto ${j + 1}`} className={cn("h-18 w-18 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 transition", j === i ? "ring-[var(--brand)]" : "ring-transparent opacity-70 hover:opacity-100")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
