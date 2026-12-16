import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { ProductThumb } from "@/components/product-thumb";
import { AdultBlur } from "./adult";
import { Carousel } from "./carousel";
import { Grid, SectionHead } from "./home-parts";
import { ProductCard, type CardProduct } from "./product-card";
import { wrap } from "./styles";
import { cn } from "@/lib/utils";

type Product = CardProduct & { id: string };
type Category = { id: string; name: string; slug: string; image: string | null; blur: boolean };

/**
 * Portada del estilo Urbana: imagen a todo el ancho, novedades, categorías con foto grande, ofertas, destacados y
 * texto de marca. Recibe todo ya filtrado (stock, +18) desde la página: acá no se consulta la base.
 */
export function UrbanHome({ store, benefits, latest, categories, offers, combos, featured, transferPct, visit }: {
  store: { slug: string; name: string; title: string; text: string | null; description: string | null; bannerUrl: string | null; bannerMobileUrl: string | null };
  benefits: { icon: LucideIcon; title: string; text: string }[];
  latest: Product[];
  categories: Category[];
  offers: Product[];
  /** Bloque de combos ya armado (o null). */
  combos: React.ReactNode;
  featured: Product[];
  transferPct: number;
  /** Bloque "Visitanos" ya armado (o null). */
  visit: React.ReactNode;
}) {
  const all = `/${store.slug}/productos`;
  const slides = (list: Product[]) => list.map((p) => ({ key: p.id, tags: [], node: <ProductCard storeSlug={store.slug} p={p} transferPct={transferPct} /> }));
  return (
    <>
      <UrbanHero store={store} href={all} />

      {benefits.length ? (
        <section className="border-b border-t-line" aria-label="Beneficios">
          <ul className={cn(wrap, "grid gap-x-8 gap-y-3 py-5 sm:flex sm:flex-wrap sm:justify-between")}>
            {benefits.map((b) => (
              <li key={b.title} className="flex min-w-0 items-center gap-3">
                <b.icon className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                <span className="min-w-0 text-[14.5px] leading-snug">
                  <b>{b.title}</b> <span className="text-t-ink-2">{b.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {latest.length ? (
        <section className={cn(wrap, "mt-12 sm:mt-16")}>
          <SectionHead title="Lo nuevo" href={all} link="Ver todo" />
          <Carousel label="Lo nuevo" slides={slides(latest)} />
        </section>
      ) : (
        <p className={cn(wrap, "py-16 text-center text-t-ink-2")}>{store.name} está cargando sus productos. Volvé en unos días.</p>
      )}

      {categories.length > 1 ? (
        <section className="mt-14 sm:mt-20" aria-label="Categorías">
          <div className="grid grid-cols-2 gap-px bg-white sm:grid-cols-3">
            {categories.map((c, i) => (
              <Link
                key={c.id}
                href={`${all}?cat=${c.slug}`}
                className={cn("group relative block overflow-hidden bg-t-soft", categories.length % 2 && i === 0 && "col-span-2 sm:col-span-1")}
              >
                {c.blur ? (
                  <AdultBlur storeSlug={store.slug} className="aspect-square"><CatPhoto image={c.image} /></AdultBlur>
                ) : (
                  <CatPhoto image={c.image} />
                )}
                <span className={cn("absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5 sm:p-5", c.image && !c.blur ? "bg-gradient-to-t from-black/70 to-transparent pt-16 text-white" : "text-t-ink")}>
                  <span className="titulo-urbano text-[19px] leading-none sm:text-[28px]">{c.name}</span>
                  <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {offers.length ? (
        <section className={cn(wrap, "mt-14 sm:mt-20")}>
          <SectionHead title="Ofertas" />
          <Carousel label="Ofertas" slides={slides(offers)} />
        </section>
      ) : null}

      {combos}

      {featured.length ? (
        <section className={cn(wrap, "mt-14 sm:mt-20")}>
          <SectionHead title="Destacados" href={all} link="Ver todo" />
          <Grid>{featured.slice(0, 8).map((p) => <ProductCard key={p.id} storeSlug={store.slug} p={p} transferPct={transferPct} />)}</Grid>
        </section>
      ) : null}

      {store.description ? (
        <section className="mt-16 bg-t-ink text-white sm:mt-24" aria-label={`Sobre ${store.name}`}>
          <div className={cn(wrap, "py-16 sm:py-24")}>
            <p className="titulo-urbano max-w-[24ch] text-balance text-[28px] leading-[1.08] sm:text-[48px]">{store.description}</p>
          </div>
        </section>
      ) : null}

      {visit}
    </>
  );
}

function CatPhoto({ image }: { image: string | null }) {
  return image ? (
    <ProductThumb url={image} name="" className="aspect-square transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
  ) : (
    <div className="aspect-square w-full bg-t-soft" />
  );
}

/** Con foto: a todo el ancho, con la versión vertical en celular. Sin foto: fondo negro, título enorme y un círculo del color de la marca. */
function UrbanHero({ store, href }: { store: { title: string; text: string | null; bannerUrl: string | null; bannerMobileUrl: string | null }; href: string }) {
  const wide = store.bannerUrl ?? store.bannerMobileUrl;
  return (
    <section className="relative isolate overflow-hidden bg-t-ink text-white">
      {wide ? (
        <>
          <picture>
            {store.bannerMobileUrl ? <source media="(max-width: 767px)" srcSet={store.bannerMobileUrl} /> : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={wide} alt="" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover" />
          </picture>
          <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-black/5" />
        </>
      ) : (
        <span aria-hidden className="absolute -right-[18vw] -top-[12vw] -z-10 aspect-square w-[78vw] rounded-full bg-[var(--promo)] sm:-right-[6vw] sm:top-[8%] sm:w-[42vw] sm:max-w-[620px]" />
      )}
      <div className={cn(wrap, "hero-entra flex min-h-[min(78svh,720px)] flex-col justify-end pb-9 pt-28 sm:min-h-[min(72svh,680px)] sm:pb-14")}>
        <h1 className="max-w-[13ch] text-balance text-[clamp(40px,11.5vw,104px)] leading-[0.92]">{store.title}</h1>
        {store.text ? <p className="mt-4 max-w-[42ch] text-[16.5px] leading-relaxed sm:text-[19px]">{store.text}</p> : null}
        <Link href={href} className="mt-7 inline-flex h-13 items-center gap-2 self-start bg-white px-7 text-[16px] font-bold text-t-ink transition-transform active:translate-y-px">
          Ver productos <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
