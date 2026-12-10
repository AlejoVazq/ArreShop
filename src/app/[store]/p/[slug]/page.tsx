import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getPublicStore } from "@/lib/store-public";

export default async function InfoPage({ params }: { params: Promise<{ store: string; slug: string }> }) {
  const { store, slug } = await params;
  const s = await getPublicStore(store);
  if (!s) notFound();
  const page = await db.storePage.findFirst({ where: { storeId: s.id, slug, published: true } });
  if (!page) notFound();
  return (
    <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-[32px] font-bold tracking-[-0.02em]">{page.title}</h1>
      <div className="mt-5 whitespace-pre-line text-[16.5px] leading-relaxed text-black/75">{page.content}</div>
    </article>
  );
}
