import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { Field, Input, buttonClass } from "@/components/ui";
import { emailConfigured } from "@/lib/email";
import { BRAND } from "@/lib/brand";
import { waLink } from "@/lib/utils";
import { requestResetAction } from "../actions";

export const metadata = { title: "Recuperar la contraseña" };
export const dynamic = "force-dynamic";

export default function RecoverPage() {
  const wa = waLink(BRAND.supportWhatsapp, `Hola! Me olvidé la contraseña de ${BRAND.name}.`);
  return (
    <>
      <h1 className="font-display text-[40px] leading-none">Recuperá tu contraseña</h1>
      {emailConfigured() ? (
        <>
          <p className="mt-2 text-texto-2">Poné el email de tu cuenta y te mandamos un enlace para elegir una nueva.</p>
          <ActionForm action={requestResetAction} className="mt-8 flex flex-col gap-4">
            <Field label="Email" htmlFor="email"><Input id="email" name="email" type="email" autoComplete="email" required /></Field>
            <SubmitButton size="lg" className="mt-2 w-full" pendingText="Enviando…">Mandame el enlace</SubmitButton>
          </ActionForm>
        </>
      ) : (
        <>
          <p className="mt-3 text-[17px] leading-relaxed text-texto-2">Escribinos desde el teléfono que usás en tu local. Comprobamos que seas vos y te pasamos un enlace para elegir una contraseña nueva.</p>
          {wa ? <a href={wa} target="_blank" rel="noreferrer" className={buttonClass("primary", "lg", "mt-6 self-start")}>Escribir por WhatsApp</a> : null}
        </>
      )}
      <p className="mt-6 border-t border-borde pt-5 text-center text-[15px]"><Link href="/login" className="font-semibold underline underline-offset-4">Volver a ingresar</Link></p>
    </>
  );
}
