import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { Field, Input } from "@/components/ui";
import { PasswordInput } from "@/components/ui/password-input";
import { leerArmado } from "@/lib/domain/armado";
import { listVerticals } from "@/lib/verticals";
import { registerAction } from "../actions";

export const metadata = { title: "Crear mi tienda" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const armado = leerArmado(await searchParams, listVerticals().map((v) => v.id));
  const { tienda } = armado;
  return (
    <>
      <h1 className="font-display text-[40px] leading-none">Creá tu tienda</h1>
      <p className="mt-1.5 text-texto-2">{tienda ? <>Primero tu cuenta; después armamos <b className="text-texto">{tienda}</b>.</> : "14 días gratis. Sin tarjeta. Sin comisiones."}</p>
      <ActionForm action={registerAction} className="mt-8 flex flex-col gap-4">
        {Object.entries(armado).map(([k, v]) => (v ? <input key={k} type="hidden" name={k} value={v} /> : null))}
        <Field label="Tu nombre" htmlFor="name">
          <Input id="name" name="name" autoComplete="name" required />
        </Field>
        <Field label="Email" htmlFor="email">
          <Input id="email" name="email" type="email" autoComplete="email" required />
        </Field>
        <Field label="Contraseña" htmlFor="password" hint="Mínimo 8 caracteres.">
          <PasswordInput id="password" name="password" autoComplete="new-password" minLength={8} required />
        </Field>
        <SubmitButton size="lg" className="mt-2 w-full" pendingText="Creando cuenta…">
          Continuar
        </SubmitButton>
      </ActionForm>
      <p className="mt-6 border-t border-borde pt-5 text-center text-[15px] text-texto-2">
        ¿Ya tenés cuenta?{" "}
        <Link href="/login" className="font-semibold text-accion underline underline-offset-4">
          Ingresá
        </Link>
      </p>
    </>
  );
}
