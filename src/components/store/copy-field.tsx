"use client";
import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyField({ label, value, display, big }: { label: string; value: string; display?: string; big?: boolean }) {
  const [ok, setOk] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-[6px] border border-t-line bg-white px-4 py-3">
      <div className="min-w-0">
        <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-t-ink-2">{label}</p>
        <p className={big ? "tabular text-[24px] font-bold" : "tabular break-all text-[16px] font-semibold"}>{display ?? value}</p>
      </div>
      <button
        type="button"
        onClick={async () => {
          await navigator.clipboard.writeText(value);
          setOk(true);
          setTimeout(() => setOk(false), 1600);
        }}
        className="flex h-11 shrink-0 items-center gap-1.5 rounded-[6px] border-[1.5px] border-t-ink px-3.5 text-[14px] font-bold hover:bg-t-soft"
      >
        {ok ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />} {ok ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}
