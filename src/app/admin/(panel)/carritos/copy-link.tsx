"use client";
import { useState } from "react";
import { Check, Link2 } from "lucide-react";

export function CopyLink({ url }: { url: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 1800); } catch {}
      }}
      className="inline-flex h-9 items-center gap-1.5 rounded-[4px] border border-filete px-3 text-[13px] font-semibold hover:border-tinta"
    >
      {done ? <Check className="h-4 w-4 text-verde" /> : <Link2 className="h-4 w-4" />}
      {done ? "Copiado" : "Copiar link"}
    </button>
  );
}
