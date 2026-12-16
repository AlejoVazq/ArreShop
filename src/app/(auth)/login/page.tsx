import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { Field, Input } from "@/components/ui";
import { PasswordInput } from "@/components/ui/password-input";
import { loginAction } from "../actions";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Ingresar" };

export default async function LoginPage() {
  if (await getUser()) redirect("/admin");
  return (
    <>
      <h1 className="font-display text-[40px] leading-none">Ingresá a tu tienda</h1>
      <p className="mt-1.5 text-texto-2">Qué bueno verte de nuevo.</p>
      <ActionForm action={loginAction} className="mt-8 flex flex-col gap-4">
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label="Contraseña" htmlFor="password">
          <PasswordInput id="password" name="password" autoComplete="current-password" required />
        </Field>
        <Link href="/recuperar" className="-mt-1.5 inline-flex min-h-11 items-center self-start text-[15px] font-semibold underline underline-offset-4">Olvidé mi contraseña</Link>
        <SubmitButton size="lg" className="mt-2 w-full" pendingText="Ingresando…">
          Ingresar
        </SubmitButton>
      </ActionForm>
      <p className="mt-6 border-t border-borde pt-5 text-center text-[15px] text-texto-2">
        ¿Todavía no tenés tienda?{" "}
        <Link href="/registro" className="font-semibold text-accion underline underline-offset-4">
          Creala gratis
        </Link>
      </p>
    </>
  );
}
