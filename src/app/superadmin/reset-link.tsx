"use client";
import { useActionState } from "react";
import { CopyField } from "@/components/store/copy-field";
import { resetLinkAction } from "./actions";

/** Genera el enlace para cambiar la contraseña y lo deja listo para copiar. */
export function ResetLink({ storeId }: { storeId: string }) {
  const [state, action, pending] = useActionState(resetLinkAction, null);
  if (state?.ok && state.message)
    return (
      <div className="w-full max-w-sm">
        <CopyField label="Enlace por 1 hora, un solo uso" value={state.message} />
      </div>
    );
  return (
    <form action={action}>
      <input type="hidden" name="id" value={storeId} />
      <button disabled={pending} className="h-9 rounded-lg px-3 text-[13px] font-semibold text-texto-2 hover:bg-fondo hover:text-texto">{pending ? "Generando…" : "Nueva contraseña"}</button>
      {state?.error ? <p role="alert" className="text-[13px] text-bad">{state.error}</p> : null}
    </form>
  );
}
