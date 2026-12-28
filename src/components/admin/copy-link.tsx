"use client";
import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex min-w-0 items-center gap-2">
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
        className="flex h-11 min-w-0 max-w-[320px] items-center gap-2 rounded-lg border border-borde-fuerte bg-superficie px-3 text-[14px] font-medium hover:border-texto"
      >
        <span className="truncate text-texto-2">{url.replace(/^https?:\/\//, "")}</span>
        {copied ? <Check className="h-4 w-4 shrink-0 text-ok" /> : <Copy className="h-4 w-4 shrink-0" />}
        <span className="sr-only">{copied ? "Copiado" : "Copiar link"}</span>
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`¡Ya podés comprar online en nuestra tienda! ${url}`)}`}
        target="_blank"
        className="flex h-11 shrink-0 items-center gap-2 rounded-lg bg-accion px-3.5 text-[14px] font-semibold text-white hover:bg-accion-fuerte"
      >
        <Share2 className="h-4 w-4" /> Compartir
      </a>
    </div>
  );
}
