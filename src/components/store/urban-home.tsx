import { Fragment } from "react";
import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { ProductThumb } from "@/components/product-thumb";
import { AdultBlur } from "./adult";
import { Carousel } from "./carousel";
import { type CollectionCard } from "./collection-banner";
import { Grid, SectionHead } from "./home-parts";
import { ProductCard, type CardProduct } from "./product-card";
import { wrap } from "./styles";
import type { HomeBlockId } from "@/lib/domain/home-blocks";
import { cn } from "@/lib/utils";

type Product = CardProduct & { id: string };
type Category = { id: string; name: string; slug: string; image: string | null; blur: boolean };

/**
 * Portada del estilo Urbana: imagen a todo el ancho, novedades, categorías con foto grande, ofertas, destacados y
 * texto de marca. Recibe todo ya filtrado (stock, +18) desde la página: acá no se consulta la base.
 */
export function UrbanHome({ store, latest, promos, collections, categories, offers, combos, featured, transferPct, visit, orden }: {
  store: { slug: string; name: string; title: string; text: string | null; description: string | null; bannerUrl: string | null; bannerMobileUrl: string | null };
  benefits: { icon: LucideIcon; title: string; text: string }[];
  latest: Product[];
  promos: { id: string; name: string; label: string }[];
  collections: CollectionCard[];
  categories: Category[];
  offers: Product[];
  /** Bloque de combos ya armado (o null). */
  combos: React.ReactNode;
  featured: Product[];
  transferPct: number;
  /** Bloque "Visitanos" ya armado (o null). */
  visit: React.ReactNode;
  /** Bloques a mostrar, en orden. */
  orden: HomeBlockId[];
}) {
  const all = `/${store.slug}/productos`;
  // De a 4 por fila, salvo que así quede una sola colgando (5, 9) o dos filas desparejas (6): ahí van de a 3.
  const n = categories.length;
  const tile = n % 4 === 1 || n === 6 ? "sm:basis-[30%]" : "sm:basis-[23%]";
  const slides = (list: Product[]) => list.map((p) => ({ key: p.id, tags: [], node: <ProductCard storeSlug={store.slug} p={p} transferPct={transferPct} /> }));
  const bloques: Partial<Record<HomeBlockId, React.ReactNode>> = {
    // Los beneficios ya los dice la cinta de arriba: repetirlos con íconos le resta peso a la ropa.
    beneficios: null,
    nuevos: latest.length ? (
        <section className={cn(wrap, "mt-12 sm:mt-16")}>
          <SectionHead title="Lo nuevo" href={all} link="Ver todo" />
          <Carousel label="Lo nuevo" slides={slides(latest)} />
        </section>
      ) : (
        <p className={cn(wrap, "py-16 text-center text-t-ink-2")}>{store.name} está cargando sus productos. Volvé en unos días.</p>
      ),
    promos: (
      <>
      {promos.length ? (
        <section className="mt-14 bg-t-ink text-white sm:mt-20" aria-label="Promociones">
          <ul className={cn(wrap, "divide-y divide-white/15 sm:flex sm:divide-x sm:divide-y-0")}>
            {promos.map((x) => (
              <li key={x.id} className="min-w-0 flex-1 sm:first:-ml-6 sm:last:-mr-6">
                <Link href={`${all}?promo=${x.id}`} className="group flex h-full items-center gap-4 py-5 sm:px-6 sm:py-7">
                  <span className="titulo-urbano tabular shrink-0 whitespace-nowrap text-[26px] leading-none text-[var(--promo)] sm:text-[32px]">{x.label}</span>
                  <span className="min-w-0 flex-1 text-[15px] font-semibold leading-snug sm:text-[16px]">{x.name}</span>
                  <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {collections.length ? (
        <section className={cn("flex flex-col gap-px", promos.length ? "" : "mt-14 sm:mt-20")} aria-label="Colecciones">
          {collections.map((c) => <UrbanCollection key={c.id} storeSlug={store.slug} c={c} />)}
        </section>
      ) : null}
      </>
    ),
    categorias: categories.length > 1 ? (
        <section className="mt-14 sm:mt-20" aria-label="Categorías">
          {/* En celular, de a 2 (la primera ocupa el ancho si son impares). En pantallas grandes la última fila se estira para no dejar huecos. */}
          <div className={cn(wrap, "mb-6")}><SectionHead title="Categorías" /></div>
          <div className="sin-barra flex snap-x snap-mandatory gap-0.5 overflow-x-auto overscroll-x-contain sm:flex-wrap sm:overflow-visible">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`${all}?cat=${c.slug}`}
                className={cn("group relative block aspect-[4/5] w-[44vw] shrink-0 snap-start overflow-hidden bg-t-soft sm:aspect-auto sm:h-[27vw] sm:max-h-[420px] sm:w-auto sm:shrink sm:grow", tile)}
              >
                {c.blur ? (
                  <AdultBlur storeSlug={store.slug} className="aspect-auto h-full"><CatPhoto image={c.image} /></AdultBlur>
                ) : (
                  <CatPhoto image={c.image} />
                )}
                <span className="titulo-urbano absolute bottom-0 left-0 flex max-w-full items-center gap-2 bg-t-ink px-3 py-2.5 text-[16px] leading-none text-white sm:px-4 sm:py-3 sm:text-[20px]">
                  {c.name}
                  <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null,
    ofertas: offers.length ? (
        <section className={cn(wrap, "mt-14 sm:mt-20")}>
          <SectionHead title="Ofertas" />
          <Carousel label="Ofertas" slides={slides(offers)} />
        </section>
      ) : null,
    combos: combos,
    destacados: featured.length ? (
        <section className={cn(wrap, "mt-14 sm:mt-20")}>
          <SectionHead title="Destacados" href={all} link="Ver todo" />
          <Grid bleed>{featured.slice(0, 8).map((p) => <ProductCard key={p.id} storeSlug={store.slug} p={p} transferPct={transferPct} />)}</Grid>
        </section>
      ) : null,
    marca: store.description ? (
        <section className="mt-16 bg-t-ink text-white sm:mt-24" aria-label={`Sobre ${store.name}`}>
          <div className={cn(wrap, "py-16 sm:py-24")}>
            <p className="titulo-urbano max-w-[24ch] text-balance text-[28px] leading-[1.08] sm:text-[48px]">{store.description}</p>
          </div>
        </section>
      ) : null,
    visita: visit,
  };
  return (
    <>
      <UrbanHero store={store} href={all} />

      {orden.map((id) => <Fragment key={id}>{bloques[id]}</Fragment>)}
    </>
  );
}

/** Colección en Urbana: foto a sangre con el título encima en celular; en pantallas grandes, foto vertical y texto sobre negro. */
function UrbanCollection({ storeSlug, c }: { storeSlug: string; c: CollectionCard }) {
  return (
    <Link href={`/${storeSlug}/colecciones/${c.slug}`} className="group relative isolate grid overflow-hidden bg-t-ink text-white md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {c.imageUrl ? (
        <span className="relative block aspect-[4/5] overflow-hidden md:aspect-auto md:h-[min(86vh,760px)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={c.imageUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]" />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent md:hidden" />
        </span>
      ) : null}
      <span className={cn("flex flex-col justify-end px-4 pb-8 sm:px-6 md:justify-center md:px-14 md:py-16", c.imageUrl && "max-md:absolute max-md:inset-x-0 max-md:bottom-0")}>
        <span className="titulo-urbano max-w-[12ch] text-balance text-[38px] leading-[0.95] md:text-[clamp(44px,5vw,76px)]">{c.name}</span>
        {c.description ? <span className="mt-4 max-w-[40ch] text-[15.5px] leading-relaxed text-white/85 md:text-[17px]">{c.description}</span> : null}
        <span className="mt-6 inline-flex h-12 items-center gap-2 self-start bg-white px-6 text-[15.5px] font-bold text-t-ink">Ver la colección <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
      </span>
    </Link>
  );
}

function CatPhoto({ image }: { image: string | null }) {
  return image ? <ProductThumb url={image} name="" rounded="rounded-none" className="aspect-auto h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]" /> : null;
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
