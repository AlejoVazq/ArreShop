import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { Field, Input } from "@/components/ui";
import { registerAction } from "../actions";

export const metadata = { title: "Crear mi tienda" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="font-semiwide text-[30px] font-extrabold tracking-[-0.02em]">Creá tu tienda</h1>
      <p className="mt-1 text-muted">14 días gratis. Sin tarjeta. Sin comisiones.</p>
      <ActionForm action={registerAction} className="mt-8 flex flex-col gap-4">
        <Field label="Tu nombre" htmlFor="name">
          <Input id="name" name="name" autoComplete="name" required />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label="Contraseña" htmlFor="password" hint="Mínimo 8 caracteres.">
          <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
        </Field>
        <SubmitButton size="lg" className="mt-2 w-full" pendingText="Creando cuenta…">
          Continuar
        </SubmitButton>
      </ActionForm>
      <p className="mt-6 text-center text-[15px] text-muted">
        ¿Ya tenés cuenta?{" "}
        <Link href="/login" className="font-semibold text-ink underline">
          Ingresá
        </Link>
      </p>
    </>
  );
}
