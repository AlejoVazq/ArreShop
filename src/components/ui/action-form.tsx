"use client";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { buttonClass } from "./index";
import { cn } from "@/lib/utils";

export type ActionResult = { ok?: boolean; error?: string; message?: string } | null;

export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess,
}: {
  action: (prev: ActionResult, fd: FormData) => Promise<ActionResult>;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const [state, formAction] = useActionState(action, null);
  const ref = useRef<HTMLFormElement>(null);
  const note = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
    // El aviso aparece arriba del formulario: lo traemos a la vista aunque el botón esté abajo.
    if (state && (state.error || state.message)) note.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [state, resetOnSuccess]);
  return (
    <form ref={ref} action={formAction} className={className}>
      <div ref={note} className="scroll-mt-20" />
      {state?.error ? (
        <div role="alert" className="mb-4 flex items-start gap-2 rounded-[4px] border border-bad/30 bg-bad-soft px-3.5 py-3 text-[14.5px] font-medium text-bad">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {state.error}
        </div>
      ) : null}
      {state?.ok && state.message ? (
        <div role="status" className="mb-4 flex items-start gap-2 rounded-[4px] border border-ok/30 bg-ok-soft px-3.5 py-3 text-[14.5px] font-medium text-ok">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {state.message}
        </div>
      ) : null}
      {children}
    </form>
  );
}

export function SubmitButton({
  children,
  variant = "primary",
  size = "md",
  className,
  pendingText = "Guardando…",
  name,
  value,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "kraft";
  size?: "sm" | "md" | "lg";
  className?: string;
  pendingText?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={cn(buttonClass(variant, size), className)}>
      {pending ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" /> {pendingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}
