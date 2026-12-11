import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Banknote, MapPin, Store as StoreIcon, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { getPublicStore, homeSections, productCardInclude, trackVisit, type HomeSection } from "@/lib/store-public";
import { isAdultProduct } from "@/lib/domain/adult";
import { AdultBlur } from "@/components/store/age-gate";
import { formatARS } from "@/lib/domain/money";
import { ProductCard } from "@/components/store/product-card";
import { ProductThumb } from "@/components/product-thumb";
import { brandBtn, outlineBtn, wrap } from "@/components/store/styles";
import { cn, waLink } from "@/lib/utils";

export default async function StoreHome({ params }: { params: Promise<{ store: string }> }) {
  const { store: slug } = await params;
  const s = await getPublicStore(slug);
  if (!s || s.status !== "ACTIVE") notFound();
  await trackVisit(s.id);
  const [featuredAll, latestAll, cats, secs] = await Promise.all([
    db.product.findMany({ where: { storeId: s.id, published: true, featured: true }, include: productCardInclude, orderBy: { updatedAt: "desc" }, take: 24 }),
    db.product.findMany({ where: { storeId: s.id, published: true }, include: productCardInclude, orderBy: { createdAt: "desc" }, take: 24 }),
    db.category.findMany({
      where: { storeId: s.id },
      orderBy: { sortOrder: "asc" },
      select: {
        id: true, name: true, slug: true, ageRestricted: true, sectionId: true,
        _count: { select: { products: { where: { published: true } } } },
        products: { where: { published: true }, orderBy: { featured: "desc" }, take: 1, select: { name: true, images: { orderBy: { sortOrder: "asc" }, take: 1, select: { url: true } } } },
      },
    }),
    homeSections(s.id),
  ]);
  // En la portada no se muestran productos +18 (se ven al entrar a su sección y confirmar la edad).
  // En una tienda +18 al entrar todo está detrás del aviso, así que no hace falta filtrar.
  const open = <T extends Parameters<typeof isAdultProduct>[0]>(list: T[]) => (s.adultOnly ? list : list.filter((p) => !isAdultProduct(p))).slice(0, 8);
  const featured = open(featuredAll);
  const latest = open(latestAll);
  const categories = cats.filter((c) => c._count.products > 0);
  const adultSection = new Set(s.sections.filter((x) => x.ageRestricted).map((x) => x.id));
  const blurCat = (c: { ageRestricted: boolean; sectionId: string | null }) => !s.adultOnly && (c.ageRestricted || (!!c.sectionId && adultSection.has(c.sectionId)));
  const catGroups = secs.length
    ? [...secs.map((x) => ({ title: x.name, items: categories.filter((c) => c.sectionId === x.id) })), { title: "Más", items: categories.filter((c) => !secs.some((x) => x.id === c.sectionId)) }].filter((g) => g.items.length)
    : [{ title: null as string | null, items: categories }];
  const transferPct = s.transferEnabled ? s.transferDiscount : 0;
  const benefits = [
    s.carrierEnabled || s._count.shippingZones > 0 || s.freeShippingFrom
      ? { icon: Truck, title: s.freeShippingFrom ? `Envío gratis desde ${formatARS(s.freeShippingFrom)}` : "Envíos a domicilio", text: s.carrierDays ? `Llega en ${s.carrierDays}` : "Calculalo en el carrito" }
      : null,
    s.pickupEnabled ? { icon: StoreIcon, title: "Retiro sin cargo", text: s.pickupAddress || "En el local" } : null,
    transferPct > 0 ? { icon: Banknote, title: `${transferPct}% off con transferencia`, text: "Se aplica al confirmar el pedido" } : null,
  ].filter((b) => !!b);
  const place = [s.address, s.city].filter(Boolean).join(", ");
  const maps = place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.name}, ${place}`)}` : null;
  const wa = waLink(s.whatsapp, `Hola ${s.name}! Vengo de la tienda online.`);
  const title = s.bannerTitle || s.name;

  return (
    <>
      {s.bannerUrl ? (
        <section className={cn(wrap, "pt-4 sm:pt-8")}>
          <div className="grid overflow-hidden rounded-[6px] border border-t-line md:grid-cols-[1fr_1.15fr]">
            <div className="order-2 flex flex-col justify-center p-6 sm:p-10 md:order-1">
              <h1 className="max-w-[16ch] text-balance text-[32px] font-bold leading-[1.05] tracking-[-0.025em] sm:text-[46px]">{title}</h1>
              {s.bannerText ? <p className="mt-3 max-w-[46ch] text-[16px] leading-relaxed text-t-ink-2 sm:text-[17px]">{s.bannerText}</p> : null}
              <Link href={`/${s.slug}/productos`} className={cn(brandBtn, "mt-6 self-start")}>Ver productos <ArrowRight className="h-4 w-4" /></Link>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.bannerUrl} alt="" className="order-1 aspect-[4/3] h-full w-full object-cover md:order-2 md:aspect-auto md:min-h-[420px]" />
          </div>
        </section>
      ) : (
        <section className="bg-[var(--brand)] text-[var(--brand-contrast)]">
          <div className={cn(wrap, "py-12 sm:py-20")}>
            <h1 className="max-w-[18ch] text-balance text-[36px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-[60px]">{title}</h1>
            {s.bannerText || s.description ? <p className="mt-4 max-w-[50ch] text-[16.5px] leading-relaxed opacity-90 sm:text-[18px]">{s.bannerText || s.description}</p> : null}
            <Link
              href={`/${s.slug}/productos`}
              className="mt-7 inline-flex h-12 items-center gap-2 rounded-[6px] bg-[var(--brand-contrast)] px-6 text-[15.5px] font-bold text-[var(--brand)] transition-transform active:translate-y-px"
            >
              Ver productos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      )}

      {benefits.length ? (
        <section className={cn(wrap, "mt-6")}>
          <ul className={cn("grid divide-y divide-t-line rounded-[6px] border border-t-line sm:divide-x sm:divide-y-0", benefits.length === 3 ? "sm:grid-cols-3" : benefits.length === 2 ? "sm:grid-cols-2" : "")}>
            {benefits.map((b) => (
              <li key={b.title} className="flex items-start gap-3 px-4 py-4 sm:px-5">
                <b.icon className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.75} />
                <span className="min-w-0">
                  <span className="block text-[14.5px] font-bold leading-snug">{b.title}</span>
                  <span className="block truncate text-[13.5px] text-t-ink-2">{b.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {secs.length ? (
        <section className={cn(wrap, "mt-10")} aria-label="Secciones">
          <div className="grid gap-3 sm:grid-cols-2">
            {secs.map((x) => <SectionCard key={x.id} storeSlug={s.slug} sec={x} blur={x.ageRestricted && !s.adultOnly} />)}
          </div>
        </section>
      ) : null}

      {categories.length > 1 ? (
        <section className={cn(wrap, "mt-14")}>
          <SectionHead title="Categorías" href={`/${s.slug}/productos`} link="Ver todo" />
          {catGroups.map((g) => (
          <div key={g.title ?? "todas"}>
          {g.title ? <h3 className="mt-6 text-[13px] font-bold uppercase tracking-[0.08em] text-t-ink-2">{g.title}</h3> : null}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {(secs.length ? g.items : g.items.slice(0, 8)).map((c) => (
              <Link key={c.id} href={`/${s.slug}/productos?cat=${c.slug}`} className="group flex items-center gap-3 rounded-[6px] border border-t-line p-2.5 pr-3 transition-colors hover:border-t-ink">
                {blurCat(c) ? (
                  <AdultBlur storeSlug={s.slug}>
                    <ProductThumb url={c.products[0]?.images[0]?.url} name={c.name} className="w-14 shrink-0 sm:w-16" rounded="rounded-[4px]" />
                  </AdultBlur>
                ) : (
                  <ProductThumb url={c.products[0]?.images[0]?.url} name={c.name} className="w-14 shrink-0 sm:w-16" rounded="rounded-[4px]" />
                )}
                <span className="min-w-0">
                  <span className="line-clamp-2 text-[14.5px] font-bold leading-snug">{c.name}</span>
                  <span className="tabular text-[13px] text-t-ink-2">{c._count.products} {c._count.products === 1 ? "producto" : "productos"}</span>
                </span>
              </Link>
            ))}
          </div>
          </div>
          ))}
        </section>
      ) : null}

      {featured.length ? (
        <section className={cn(wrap, "mt-14")}>
          <SectionHead title="Destacados" />
          <Grid>{featured.map((p) => <ProductCard key={p.id} storeSlug={s.slug} p={p} transferPct={transferPct} />)}</Grid>
        </section>
      ) : null}

      <section className={cn(wrap, "mt-14")}>
        <SectionHead title="Lo último que entró" href={latest.length ? `/${s.slug}/productos` : undefined} link="Ver todo" />
        {latest.length ? (
          <Grid>{latest.map((p) => <ProductCard key={p.id} storeSlug={s.slug} p={p} transferPct={transferPct} />)}</Grid>
        ) : (
          <p className="mt-5 rounded-[6px] border border-dashed border-t-line-strong px-6 py-12 text-center text-t-ink-2">
            {s.name} está cargando sus productos. Volvé en unos días{wa ? " o escribinos por WhatsApp" : ""}.
          </p>
        )}
      </section>

      {place || s.pickupHours || wa ? (
        <section className={cn(wrap, "mt-16")}>
          <div className="grid gap-6 rounded-[6px] border border-t-line p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-8">
            <MapPin className="h-7 w-7" strokeWidth={1.5} />
            <div>
              <h2 className="text-[20px] font-bold tracking-[-0.01em]">Visitanos</h2>
              {place ? <p className="mt-1 text-[15.5px]">{place}</p> : null}
              {s.pickupHours ? <p className="text-[15px] text-t-ink-2">{s.pickupHours}</p> : null}
            </div>
            <div className="flex flex-wrap gap-2">
              {maps ? <a href={maps} target="_blank" rel="noreferrer" className={outlineBtn}>Cómo llegar</a> : null}
              {wa ? <a href={wa} target="_blank" rel="noreferrer" className={outlineBtn}>Escribinos</a> : null}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}

function SectionCard({ storeSlug, sec, blur }: { storeSlug: string; sec: HomeSection; blur: boolean }) {
  const photo = sec.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={sec.image} alt="" className="aspect-[16/9] w-full object-cover sm:aspect-[4/3]" />
  ) : (
    <div className="aspect-[16/9] w-full bg-t-soft sm:aspect-[4/3]" />
  );
  return (
    <Link href={`/${storeSlug}/productos?seccion=${sec.slug}`} className="group relative block overflow-hidden rounded-[6px] border border-t-line">
      {blur ? <AdultBlur storeSlug={storeSlug}>{photo}</AdultBlur> : photo}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent p-5 pt-16 text-white">
        <p className="flex items-center gap-2 text-[26px] font-bold leading-none tracking-[-0.02em] sm:text-[30px]">
          {sec.name}
          {sec.ageRestricted ? <span className="rounded-[3px] border border-white/80 px-1.5 text-[12px] font-bold leading-[1.5]">+18</span> : null}
        </p>
        {sec.description ? <p className="mt-1.5 text-[15px] opacity-90">{sec.description}</p> : null}
        <p className="mt-3 inline-flex items-center gap-1 text-[14.5px] font-semibold underline-offset-4 group-hover:underline">
          Ver {sec.count} {sec.count === 1 ? "producto" : "productos"} <ArrowRight className="h-4 w-4" />
        </p>
      </div>
    </Link>
  );
}

function SectionHead({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="flex items-end justify-between gap-4 border-b border-t-line pb-3">
      <h2 className="text-[22px] font-bold tracking-[-0.015em] sm:text-[26px]">{title}</h2>
      {href && link ? (
        <Link href={href} className="inline-flex h-10 items-center gap-1 text-[14.5px] font-semibold underline-offset-4 hover:underline">
          {link} <ArrowRight className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-4">{children}</div>;
}
