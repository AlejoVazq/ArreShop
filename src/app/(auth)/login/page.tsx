import Link from "next/link";
import { redirect } from "next/navigation";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { Field, Input } from "@/components/ui";
import { loginAction } from "../actions";
import { getUser } from "@/lib/auth";

export const metadata = { title: "Ingresar" };

export default async function LoginPage() {
  if (await getUser()) redirect("/admin");
  return (
    <>
      <h1 className="font-semiwide text-[30px] font-extrabold tracking-[-0.02em]">Ingresá a tu tienda</h1>
      <p className="mt-1 text-muted">Qué bueno verte de nuevo.</p>
      <ActionForm action={loginAction} className="mt-8 flex flex-col gap-4">
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label="Contraseña" htmlFor="password">
          <Input id="password" name="password" type="password" autoComplete="current-password" required />
        </Field>
        <SubmitButton size="lg" className="mt-2 w-full" pendingText="Ingresando…">
          Ingresar
        </SubmitButton>
      </ActionForm>
      <p className="mt-6 text-center text-[15px] text-muted">
        ¿Todavía no tenés tienda?{" "}
        <Link href="/registro" className="font-semibold text-ink underline">
          Creala gratis
        </Link>
      </p>
    </>
  );
}
