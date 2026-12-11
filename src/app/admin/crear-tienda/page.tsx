import { redirect } from "next/navigation";
import { Logo } from "@/components/brand/logo";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { listVerticals } from "@/lib/verticals";
import { appUrl } from "@/lib/utils";
import { createStoreAction } from "./actions";
import { CreateStoreWizard } from "./wizard";

export const metadata = { title: "Creá tu tienda" };

export default async function CreateStorePage({ searchParams }: { searchParams: Promise<{ tienda?: string }> }) {
  const initialName = (await searchParams).tienda?.trim().slice(0, 80) ?? "";
  const user = await requireUser();
  if (await db.store.findFirst({ where: { ownerId: user.id } })) redirect("/admin");
  const prefix = appUrl("/").replace(/^https?:\/\//, "");
  return (
    <div className="min-h-dvh bg-papel-2">
      <div className="plano-surface h-3 border-b border-filete" />
      <div className="mx-auto max-w-xl px-5 py-10">
        <Logo />
        <h1 className="mt-10 font-display text-[30px] leading-tight sm:text-[34px]">Hola, {user.name.split(" ")[0]}. Armemos tu tienda.</h1>
        <p className="mt-2 text-[16.5px] text-tinta-2">Tres pasos. Todo lo podés cambiar después.</p>
        <CreateStoreWizard action={createStoreAction} verticals={listVerticals().map((v) => ({ id: v.id, name: v.name, tagline: v.tagline }))} prefix={prefix} initialName={initialName} />
      </div>
    </div>
  );
}
