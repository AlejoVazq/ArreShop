import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AtSign as Instagram, Mail, MapPin, Phone } from "lucide-react";
import { getPublicStore } from "@/lib/store-public";
import { CartProvider } from "@/components/store/cart";
import { StoreHeader } from "@/components/store/header";
import { WhatsAppButton } from "@/components/store/whatsapp-button";
import { contrastText } from "@/lib/color";
import { isReservedSlug } from "@/lib/domain/slug";
import { BRAND } from "@/lib/brand";
import { cn, waLink } from "@/lib/utils";

type P = { params: Promise<{ store: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { store: slug } = await params;
  const s = await getPublicStore(slug);
  if (!s) return {};
  return {
    title: { default: s.name, template: `%s · ${s.name}` },
    description: s.description ?? s.bannerText ?? `Comprá online en ${s.name}`,
    openGraph: { title: s.name, description: s.description ?? undefined, images: s.bannerUrl ? [s.bannerUrl] : s.logoUrl ? [s.logoUrl] : undefined },
  };
}

export default async function StoreLayout({ params, children }: P & { children: React.ReactNode }) {
  const { store: slug } = await params;
  if (isReservedSlug(slug)) notFound();
  const s = await getPublicStore(slug);
  if (!s) notFound();
  const style = { "--brand": s.primaryColor, "--brand-contrast": contrastText(s.primaryColor) } as React.CSSProperties;

  if (s.status === "SUSPENDED")
    return (
      <div className="store-theme grid min-h-dvh place-items-center bg-white p-6 text-center" style={style}>
        <div>
          <p className="text-[22px] font-bold">{s.name}</p>
          <p className="mt-2 text-black/60">La tienda no está disponible en este momento. Volvé a intentar más tarde.</p>
        </div>
      </div>
    );

  const wa = waLink(s.whatsapp, `Hola ${s.name}! Vengo de la tienda online.`);
  return (
    <CartProvider storeSlug={s.slug}>
      <div className={cn("store-theme flex min-h-dvh flex-col bg-white text-[#16140f]", `font-store-${s.fontStyle}`)} style={style}>
        {s.announcement ? (
          <div className="px-4 py-2 text-center text-[13.5px] font-semibold" style={{ background: "var(--brand)", color: "var(--brand-contrast)" }}>
            {s.announcement}
          </div>
        ) : null}
        <StoreHeader slug={s.slug} name={s.name} logoUrl={s.logoUrl} categories={s.categories.map((c) => ({ name: c.name, slug: c.slug }))} />
        <div className="flex-1">{children}</div>
        <footer className="mt-16 border-t border-black/[0.08] bg-[#faf9f7]">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
            <div>
              <p className="text-[17px] font-bold">{s.name}</p>
              {s.description ? <p className="mt-2 max-w-[40ch] text-[14.5px] text-black/60">{s.description}</p> : null}
            </div>
            <div>
              <p className="text-[14px] font-bold">Información</p>
              <ul className="mt-3 space-y-2 text-[14.5px] text-black/70">
                {s.pages.map((p) => (
                  <li key={p.slug}>
                    <Link href={`/${s.slug}/p/${p.slug}`} className="hover:text-black hover:underline">
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[14px] font-bold">Contacto</p>
              <ul className="mt-3 space-y-2 text-[14.5px] text-black/70">
                {s.address ? <li className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{s.address}{s.city ? `, ${s.city}` : ""}</li> : null}
                {s.phone ? <li className="flex gap-2"><Phone className="mt-0.5 h-4 w-4 shrink-0" />{s.phone}</li> : null}
                {s.email ? <li className="flex gap-2"><Mail className="mt-0.5 h-4 w-4 shrink-0" /><a href={`mailto:${s.email}`} className="hover:underline">{s.email}</a></li> : null}
                {s.instagram ? <li className="flex gap-2"><Instagram className="mt-0.5 h-4 w-4 shrink-0" /><a href={`https://instagram.com/${s.instagram}`} target="_blank" className="hover:underline">@{s.instagram}</a></li> : null}
              </ul>
            </div>
          </div>
          <div className="border-t border-black/[0.06] py-4 text-center text-[12.5px] text-black/45">
            Tienda creada con <Link href="/" className="font-semibold hover:underline">{BRAND.name}</Link>
          </div>
        </footer>
        {wa ? <WhatsAppButton href={wa} /> : null}
      </div>
    </CartProvider>
  );
}
