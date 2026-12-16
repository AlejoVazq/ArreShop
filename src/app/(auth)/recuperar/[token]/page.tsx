import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { Field, LinkButton } from "@/components/ui";
import { PasswordInput } from "@/components/ui/password-input";
import { resetIsValid } from "@/lib/password-reset";
import { resetPasswordAction } from "../../actions";

export const metadata = { title: "Elegir una contraseña nueva", robots: { index: false }, referrer: "no-referrer" as const };

export default async function ResetPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!(await resetIsValid(token)))
    return (
      <>
        <h1 className="font-display text-[40px] leading-none">Este enlace ya no sirve</h1>
        <p className="mt-2 text-texto-2">Se usa una sola vez y vence en una hora.</p>
        <LinkButton href="/recuperar" size="lg" className="mt-6 self-start">Pedir otro</LinkButton>
      </>
    );
  return (
    <>
      <h1 className="font-display text-[40px] leading-none">Elegí una contraseña nueva</h1>
      <p className="mt-2 text-texto-2">Vamos a cerrar tu sesión en los demás dispositivos.</p>
      <ActionForm action={resetPasswordAction} className="mt-8 flex flex-col gap-4">
        <input type="hidden" name="token" value={token} />
        <Field label="Contraseña nueva" htmlFor="password" hint="Mínimo 8 caracteres.">
          <PasswordInput id="password" name="password" autoComplete="new-password" minLength={8} required />
        </Field>
        <SubmitButton size="lg" className="mt-2 w-full">Guardar e ingresar</SubmitButton>
      </ActionForm>
    </>
  );
}
