"use client";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { buttonClass } from "@/components/ui";

export function CopyText({ text, label, done = "Copiado" }: { text: string; label: string; done?: string }) {
  return (
    <button type="button" className={buttonClass("secondary", "sm")} onClick={() => navigator.clipboard.writeText(text).then(() => toast.success(done), () => toast.error("Tu navegador no deja copiar"))}>
      <Copy className="h-4 w-4" /> {label}
    </button>
  );
}
