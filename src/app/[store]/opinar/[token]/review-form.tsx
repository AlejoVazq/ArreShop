"use client";
import { useState, useTransition } from "react";
import { Check, Loader2, Star } from "lucide-react";
import { ProductThumb } from "@/components/product-thumb";
import { brandBtn } from "@/components/store/styles";
import { cn } from "@/lib/utils";
import { submitReviewAction } from "./actions";

const LABELS = ["", "Malo", "Regular", "Bueno", "Muy bueno", "Excelente"];

export function ReviewForm({ storeSlug, token, product, defaultName, initial }: {
  storeSlug: string; token: string; product: { id: string; name: string; image: string | null }; defaultName: string; initial: { rating: number; text: string } | null;
}) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [text, setText] = useState(initial?.text ?? "");
  const [name, setName] = useState(defaultName);
  const [done, setDone] = useState(!!initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const field = "w-full rounded-[6px] border border-t-line bg-white px-3 text-[16px] outline-none focus:border-t-ink";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          setError(null);
          const r = await submitReviewAction(storeSlug, token, { productId: product.id, rating, text: text || undefined, authorName: name });
          if ("error" in r) setError(r.error);
          else setDone(true);
        });
      }}
      className="rounded-[6px] border border-t-line p-4 sm:p-5"
    >
      <div className="flex items-center gap-3">
        <span className="w-14 shrink-0"><ProductThumb url={product.image} name={product.name} rounded="rounded-[4px]" /></span>
        <p className="font-semibold leading-snug">{product.name}</p>
      </div>
      <fieldset className="mt-4">
        <legend className="text-[14px] font-semibold">Tu puntaje</legend>
        <div className="mt-1.5 flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <label key={i} className="cursor-pointer p-1">
              <input type="radio" name={`r-${product.id}`} value={i} checked={rating === i} onChange={() => { setRating(i); setDone(false); }} className="peer sr-only" />
              <Star className="h-8 w-8 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2" strokeWidth={1.5} fill={i <= rating ? "currentColor" : "none"} aria-hidden />
              <span className="sr-only">{i} {i === 1 ? "estrella" : "estrellas"}: {LABELS[i]}</span>
            </label>
          ))}
          <span className="ml-2 text-[14px] text-t-ink-2">{LABELS[rating]}</span>
        </div>
      </fieldset>
      <label className="mt-4 block text-[14px] font-semibold">
        Contanos más (opcional)
        <textarea rows={3} maxLength={1000} value={text} onChange={(e) => { setText(e.target.value); setDone(false); }} className={cn(field, "mt-1.5 py-2.5 font-normal")} />
      </label>
      <label className="mt-3 block text-[14px] font-semibold">
        Tu nombre (se publica así)
        <input value={name} maxLength={60} onChange={(e) => { setName(e.target.value); setDone(false); }} className={cn(field, "mt-1.5 h-11 font-normal")} />
      </label>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button disabled={pending || !rating || !name.trim()} className={brandBtn}>
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {initial || done ? "Guardar cambios" : "Enviar opinión"}
        </button>
        {done && !pending ? <span className="flex items-center gap-1.5 text-[14px] font-semibold text-ok"><Check className="h-4 w-4" /> ¡Gracias! La recibimos.</span> : null}
      </div>
      {error ? <p role="alert" className="mt-3 text-[14px] font-medium text-bad">{error}</p> : null}
    </form>
  );
}
