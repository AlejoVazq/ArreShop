import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPublicStore } from "@/lib/store-public";
import { activePromotions } from "@/lib/promotions";
import { NovedadesProvider } from "@/components/store/novedades";
import { CartProvider } from "@/components/store/cart";
import { CartDrawer } from "@/components/store/cart-drawer";
import { StoreHeader } from "@/components/store/header";
import { WhatsAppButton } from "@/components/store/whatsapp-button";
import { StoreAgeGate } from "@/components/store/store-age-gate";
import { adultConfirmed } from "@/lib/adult-consent-server";
import { Medicion } from "@/components/store/medicion";
import { RefCapture } from "@/components/store/ref-capture";
import { loyaltyConfig } from "@/lib/domain/loyalty";
import { wrap } from "@/components/store/styles";
import { asStoreStyle, storeStyleVars } from "@/lib/store-style";
import { Marquee } from "@/components/store/marquee";
import { esInventada } from "@/lib/demo-slugs";
import { conNovedades } from "@/lib/novedades";
import { isReservedSlug } from "@/lib/domain/slug";
import { BRAND } from "@/lib/brand";
import { cn, waLink } from "@/lib/utils";

type P = { params: Promise<{ store: string }> };

/** La barra del navegador (Safari en iPhone) toma el blanco del encabezado de la tienda. */
export const viewport: Viewport = { themeColor: "#ffffff" };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { store: slug } = await params;
  const s = await getPublicStore(slug);
  if (!s) return {};
  return {
    title: { default: s.name, template: `%s · ${s.name}` },
    description: s.description ?? s.bannerText ?? `Comprá online en ${s.name}`,
    // Las demostraciones no tienen que aparecer en Google como si fueran comercios.
    ...(esInventada(s) ? { robots: { index: false } } : {}),
    openGraph: { title: s.name, description: s.description ?? undefined, images: s.bannerUrl ? [s.bannerUrl] : s.logoUrl ? [s.logoUrl] : undefined },
  };
}

export default async function StoreLayout({ params, children }: P & { children: React.ReactNode }) {
  const { store: slug } = await params;
  if (isReservedSlug(slug)) notFound();
  const s = await getPublicStore(slug);
  if (!s) notFound();
  const look = asStoreStyle(s.fontStyle);
  const style = storeStyleVars(s.primaryColor, look) as React.CSSProperties;
  const font = `font-store-${look}`;
  const nuevo = conNovedades(s.slug);

  if (s.status === "SUSPENDED")
    return (
      <div className={cn("store-theme grid min-h-dvh place-items-center bg-white p-6 text-center text-t-ink", font)} style={style}>
        <div>
          <p className="text-[22px] font-bold">{s.name}</p>
          <p className="mt-2 text-t-ink-2">La tienda no está disponible en este momento. Volvé a intentar más tarde.</p>
        </div>
      </div>
    );

  const wa = waLink(s.whatsapp, `Hola ${s.name}! Vengo de la tienda online.`);
  const header = (
    <Suspense fallback={<div className="h-16 border-b border-t-line" />}>
      <StoreHeader
        slug={s.slug} name={s.name} logoUrl={s.logoUrl}
        categories={s.categories.map((c) => ({ name: c.name, slug: c.slug, sectionId: c.sectionId }))}
        sections={s.sections.map((x) => ({ id: x.id, name: x.name, slug: x.slug, ageRestricted: x.ageRestricted }))}
        collections={s.collections.filter((c) => c.showInMenu).map((c) => ({ name: c.name, slug: c.slug }))}
      />
    </Suspense>
  );
  const place = [s.address, s.city].filter(Boolean).join(", ");
  const contact = [
    s.whatsapp ? { label: "WhatsApp", value: s.whatsapp, href: wa } : null,
    s.phone ? { label: "Teléfono", value: s.phone, href: `tel:${s.phone.replace(/[^\d+]/g, "")}` } : null,
    s.email ? { label: "Email", value: s.email, href: `mailto:${s.email}` } : null,
    s.instagram ? { label: "Instagram", value: `@${s.instagram.replace(/^@/, "")}`, href: `https://instagram.com/${s.instagram.replace(/^@/, "")}` } : null,
    s.facebook ? { label: "Facebook", value: s.facebook, href: s.facebook.startsWith("http") ? s.facebook : `https://facebook.com/${s.facebook}` } : null,
  ].filter((x): x is { label: string; value: string; href: string | null } => !!x);

  return (
    <NovedadesProvider value={nuevo}>
    <CartProvider storeSlug={s.slug}>
      <div id="store-root" data-nuevo={nuevo || undefined} className={cn("store-theme flex min-h-dvh flex-col bg-white text-t-ink", font)} style={style}>
        {/* Urbana: una sola cinta negra, que en las demos también avisa que los pedidos no son reales. */}
        {look === "urbana" && (s.announcement || s.isDemo) ? (
          <Marquee text={[s.isDemo ? "Tienda de demostración: los pedidos no son reales" : null, s.announcement].filter(Boolean).join(" • ")} />
        ) : s.isDemo ? (
          <div className="border-b border-t-line bg-t-soft px-4 py-1.5 text-center text-[12.5px] text-t-ink-2">Tienda de demostración · los pedidos no son reales</div>
        ) : null}
        {look === "urbana" ? null : s.announcement ? (
          <div className="bg-[var(--brand)] px-4 py-2.5 text-center text-[13.5px] font-semibold leading-snug text-[var(--brand-contrast)]">{s.announcement}</div>
        ) : null}
        {s.adultOnly && !(await adultConfirmed(s.slug)) ? (
          <main className="flex-1">
            <StoreAgeGate storeSlug={s.slug} name={s.name} logoUrl={s.logoUrl} />
          </main>
        ) : (
          <>
            {header}
            <main className="flex-1">{children}</main>
          </>
        )}
        <footer className={cn("mt-20", look === "urbana" ? "pie-urbano bg-t-ink text-white" : "border-t border-t-line bg-t-soft")}>
          <div className={cn(wrap, "grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4")}>
            <div className="lg:col-span-2">
              <p className="text-[19px] font-bold">{s.name}</p>
              {s.description ? <p className="mt-2 max-w-[44ch] text-[14.5px] leading-relaxed text-t-ink-2">{s.description}</p> : null}
              {place ? (
                <p className="mt-4 text-[14.5px]">
                  {place}
                  {s.pickupHours ? <span className="block text-t-ink-2">{s.pickupHours}</span> : null}
                </p>
              ) : null}
            </div>
            {contact.length ? (
              <FooterCol title="Contacto">
                {contact.map((c) => (
                  <li key={c.label}>
                    <span className="block text-[12.5px] text-t-ink-2">{c.label}</span>
                    {c.href ? <a href={c.href} target={c.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="break-words hover:underline">{c.value}</a> : c.value}
                  </li>
                ))}
              </FooterCol>
            ) : null}
            <FooterCol title="La tienda">
              <li><Link href={`/${s.slug}/productos`} className="hover:underline">Todos los productos</Link></li>
              {loyaltyConfig(s.loyalty).enabled ? <li><Link href={`/${s.slug}/puntos`} className="hover:underline">Mis puntos</Link></li> : null}
              {s.pages.map((p) => (
                <li key={p.slug}><Link href={`/${s.slug}/p/${p.slug}`} className="hover:underline">{p.title}</Link></li>
              ))}
              {nuevo ? <li><Link href={`/${s.slug}/arrepentimiento`} className="font-semibold underline underline-offset-4">Botón de arrepentimiento</Link></li> : null}
            </FooterCol>
          </div>
          {look === "urbana" ? (
            <div className={cn(wrap, "overflow-hidden")} aria-hidden>
              {s.logoUrl && /\.(svg|png|webp)(\?|$)/i.test(s.logoUrl) ? (
                // El logo en blanco, recortado con su propia forma (con fondo transparente).
                <span className="pie-logo my-8 block h-[min(19vw,200px)] w-full sm:my-12" style={{ "--logo": `url("${s.logoUrl}")` } as React.CSSProperties} />
              ) : (
                <p className="titulo-urbano py-6 text-[22vw] leading-[0.8] sm:text-[min(18vw,220px)]">{s.name}</p>
              )}
            </div>
          ) : null}
          <div className="border-t border-t-line py-5 text-center text-[12.5px] text-t-ink-2">
            Tienda hecha con <Link href="/" className="font-semibold underline-offset-4 hover:underline">{BRAND.name}</Link>
          </div>
        </footer>
        <CartDrawer storeSlug={s.slug} freeShippingFrom={s.freeShippingFrom} hasPromos={(await activePromotions(s.id)).length > 0} />
        <RefCapture slug={s.slug} />
        {s.metaPixelId || s.googleTagId ? <Medicion slug={s.slug} pixel={s.metaPixelId} google={s.googleTagId} /> : null}
        {wa ? <WhatsAppButton href={wa} quiet={nuevo} side={look === "urbana" ? "right" : undefined} /> : null}
      </div>
    </CartProvider>
    </NovedadesProvider>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-t-ink-2">{title}</p>
      <ul className="mt-3 space-y-3 text-[14.5px] [&_a]:inline-flex [&_a]:min-h-8 [&_a]:items-center">{children}</ul>
    </div>
  );
}
