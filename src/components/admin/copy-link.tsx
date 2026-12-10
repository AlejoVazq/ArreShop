"use client";
import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        }}
        className="flex h-10 max-w-[320px] items-center gap-2 rounded-[10px] border border-line-strong bg-white px-3 text-[14px] font-medium hover:border-char/40"
      >
        <span className="truncate text-muted">{url.replace(/^https?:\/\//, "")}</span>
        {copied ? <Check className="h-4 w-4 shrink-0 text-ok" /> : <Copy className="h-4 w-4 shrink-0" />}
        <span className="sr-only">{copied ? "Copiado" : "Copiar link"}</span>
      </button>
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`¡Ya podés comprar online en nuestra tienda! ${url}`)}`}
        target="_blank"
        className="flex h-10 items-center gap-2 rounded-[10px] bg-ink px-3 text-[14px] font-semibold text-white hover:bg-ink-dark"
      >
        <Share2 className="h-4 w-4" /> Compartir
      </a>
    </div>
  );
}
