import { notFound } from "next/navigation";
import { getPublicStore } from "@/lib/store-public";
import { WithdrawalForm } from "./withdrawal-form";

export const metadata = { title: "Botón de arrepentimiento" };

export default async function WithdrawalPage({ params, searchParams }: { params: Promise<{ store: string }>; searchParams: Promise<{ pedido?: string }> }) {
  const { store: slug } = await params;
  const s = await getPublicStore(slug);
  if (!s) notFound();
  const order = (await searchParams).pedido ?? "";
  return (
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-[32px] font-bold leading-tight tracking-[-0.02em]">¿Te arrepentiste de tu compra?</h1>
      <p className="mt-3 text-[16.5px] leading-relaxed text-t-ink-2">
        Si compraste online, tenés 10 días corridos desde que recibiste el producto para devolverlo, sin dar explicaciones y sin costo. Completá estos datos y {s.name} te contacta.
      </p>
      <WithdrawalForm slug={s.slug} order={/^\d{1,9}$/.test(order) ? order : ""} />
    </div>
  );
}
