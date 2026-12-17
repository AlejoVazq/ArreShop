import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getPublicStore } from "@/lib/store-public";

export async function generateMetadata({ params }: { params: Promise<{ store: string; slug: string }> }) {
  const { store, slug } = await params;
  const page = await db.storePage.findFirst({ where: { store: { slug: store }, slug, published: true }, select: { title: true, content: true } });
  return page ? { title: page.title, description: page.content.slice(0, 160), alternates: { canonical: `/${store}/p/${slug}` } } : {};
}

export default async function InfoPage({ params }: { params: Promise<{ store: string; slug: string }> }) {
  const { store, slug } = await params;
  const s = await getPublicStore(store);
  if (!s) notFound();
  const page = await db.storePage.findFirst({ where: { storeId: s.id, slug, published: true } });
  if (!page) notFound();
  return (
    <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="border-b border-t-line pb-4 text-[30px] font-bold leading-tight tracking-[-0.02em] sm:text-[34px]">{page.title}</h1>
      <div className="mt-5 whitespace-pre-line text-[16.5px] max-w-[65ch] leading-relaxed">{page.content}</div>
    </article>
  );
}
