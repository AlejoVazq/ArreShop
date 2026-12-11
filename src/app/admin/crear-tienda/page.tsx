import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { ActionForm, SubmitButton } from "@/components/ui/action-form";
import { Field, Input, Select, Toggle } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { STORE_CATEGORIES } from "@/lib/samples";
import { createStoreAction } from "./actions";
import { SlugPreview } from "./slug-preview";

export const metadata = { title: "Creá tu tienda" };

export default async function CreateStorePage() {
  const user = await requireUser();
  if (await db.store.findFirst({ where: { ownerId: user.id } })) redirect("/admin");
  return (
    <div className="min-h-dvh bg-papel">
      <div className="plano-surface h-2" />
      <div className="mx-auto max-w-lg px-6 py-10">
        <Logo />
        <h1 className="mt-10 font-display text-[32px] font-extrabold leading-tight tracking-[-0.02em]">Hola, {user.name.split(" ")[0]}. Armemos tu tienda.</h1>
        <p className="mt-2 text-[17px] text-tinta-2">Son tres datos. Todo lo podés cambiar después.</p>
        <ActionForm action={createStoreAction} className="mt-8 flex flex-col gap-5">
          <SlugPreview />
          <Field label="¿Qué vendés?" htmlFor="category">
            <Select id="category" name="category" defaultValue="">
              <option value="" disabled>
                Elegí un rubro
              </option>
              {STORE_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <Field label="WhatsApp del local" htmlFor="whatsapp" hint="Con código de área, sin 0 ni 15. Ej: 341 555 1234. Tus clientes te van a poder escribir directo.">
            <Input id="whatsapp" name="whatsapp" inputMode="tel" placeholder="341 555 1234" />
          </Field>
          <div className="rounded-[4px] border border-filete bg-white px-4 py-3">
            <Toggle name="samples" defaultChecked label="Cargar productos de ejemplo" hint="Así ves cómo queda tu tienda desde el primer minuto. Los borrás cuando quieras." />
          </div>
          <SubmitButton size="lg" className="w-full" pendingText="Armando tu tienda…">
            Crear mi tienda
          </SubmitButton>
        </ActionForm>
      </div>
    </div>
  );
}
