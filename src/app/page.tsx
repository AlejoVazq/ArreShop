import Link from "next/link";
import { ArrowRight, Check, MapPin, MessageCircle, Percent, ScanBarcode, Timer, Wallet } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SavingsCalculator } from "@/components/landing/savings-calculator";
import { SiteHeader } from "@/components/landing/site-header";
import { ProductShot } from "@/components/landing/product-shot";
import { MapaCliente } from "@/components/mapa/mapa-cliente";
import { localesDelMapa, teselasOSM } from "@/lib/mapa";
import { preconnect } from "react-dom";
import { db } from "@/lib/db";
import { DEFAULT_PLANS } from "@/lib/plans";
import { formatARS } from "@/lib/domain/money";
import { BRAND } from "@/lib/brand";
import { getUser } from "@/lib/auth";
import { cn, waLink } from "@/lib/utils";

export const dynamic = "force-dynamic";

const DEMO_SLUG = "la-esquina";

/** Rubros: cada uno enlaza a su tienda demo cuando existe (vivero-de-muestra y growshop-de-muestra se crean en el seed; en producción, growshop-de-muestra con scripts/demos-grow.ts). */
const RUBROS: { name: string; text: string; photo?: string; demo?: string }[] = [
  { name: "Viveros", text: "Plantas, macetas y sustratos, con la ficha de cuidados de cada planta.", photo: "/fotos/vivero-plantas-en-venta.jpg", demo: "vivero-de-muestra" },
  { name: "Growshops", text: "Luces, sustratos, fertilizantes y kits, con stock por variante.", photo: "/fotos/plantines-luz-de-cultivo.jpg", demo: "growshop-de-muestra" },
  { name: "Almacenes y dietéticas", text: "Pedidos para retirar o con envío en el día por zona.", demo: DEMO_SLUG },
  { name: "Ropa y regalería", text: "Talles, colores y fotos por variante.", photo: undefined },
];

export default async function Landing() {
  preconnect("https://tiles.openfreemap.org", { crossOrigin: "anonymous" });
  const [dbPlans, user, locales, teselas] = await Promise.all([db.plan.findMany({ orderBy: { sortOrder: "asc" } }).catch(() => []), getUser(), localesDelMapa(), teselasOSM()]);
  const plans = dbPlans.length ? dbPlans : DEFAULT_PLANS;
  const cheapest = Math.min(...plans.map((p) => p.priceMonthly));
  const wa = waLink(BRAND.supportWhatsapp, `Hola! Quiero saber más de ${BRAND.name} para mi local.`);

  return (
    <div className="bg-papel text-tinta">
      {/* HERO */}
      <SiteHeader logged={!!user} />
      <section className="relative -mt-16 overflow-hidden pt-16">
        <div aria-hidden className="plano-surface pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_80%_70%_at_70%_30%,#000_20%,transparent_75%)] opacity-70" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-10 sm:px-8 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,560px)] lg:pb-28">
          <div>
            <Link href="/mapa" className="group inline-flex items-center gap-2 rounded-[4px] border border-filete bg-papel/90 py-1 pl-1 pr-3 text-[13.5px] font-medium text-tinta-2 hover:border-tinta hover:text-tinta">
              <span className="rounded-[3px] bg-verde px-1.5 py-0.5 text-[12px] font-bold text-white">Nuevo</span>
              Mapa 3D con los locales de Arrecifes
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <h1 className="mt-6 font-display text-balance text-[44px] leading-[0.95] sm:text-[64px]">Tu local, a un toque de cada vecino</h1>
            <p className="mt-5 max-w-[46ch] text-[17.5px] leading-relaxed text-tinta-2 sm:text-[19px]">
              Tienda online con tus productos, retiro en el local y envíos a las zonas que vos marcás. Cobrás directo a tu cuenta, con <b className="text-tinta">0% de comisión por venta</b>.
            </p>
            <form action="/registro" className="mt-8 flex max-w-[520px] flex-col gap-2.5 sm:flex-row">
              <label htmlFor="tienda" className="sr-only">Nombre de tu local</label>
              <input id="tienda" name="tienda" placeholder="Nombre de tu local" className="h-13 min-w-0 flex-1 rounded-[4px] border-[1.5px] border-tinta/80 bg-white px-3.5 text-[17px] outline-none focus:border-verde" />
              <button className="inline-flex h-13 items-center justify-center gap-2 rounded-[4px] bg-verde px-5 text-[17px] font-bold text-white shadow-[0_8px_20px_-10px_rgb(31_107_74/0.7)] hover:bg-verde-osc">
                Abrir mi tienda <ArrowRight className="h-5 w-5" />
              </button>
            </form>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[14px] text-tinta-2">
              {["14 días gratis", "Sin tarjeta", `Abono fijo desde ${formatARS(cheapest)}/mes`].map((t) => (
                <li key={t} className="flex items-center gap-1.5"><Check className="h-4 w-4 text-verde" strokeWidth={2.5} />{t}</li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <ProductShot />
            {/* La tienda del comercio, en el celular del vecino */}
            <Link href={`/${DEMO_SLUG}`} className="absolute -bottom-14 -right-3 hidden w-[140px] overflow-hidden rounded-[14px] border-[5px] border-tinta bg-white shadow-[var(--shadow-lift)] sm:block xl:-right-12" aria-label="Entrar a la tienda demo La Esquina">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/landing/tienda-demo.jpg" alt="" width={390} height={844} className="block h-auto w-full" />
            </Link>
            {/* .marcador es position: relative, por eso va envuelto */}
            <div className="absolute -top-5 left-6 z-10"><span className="marcador marcador-planta whitespace-nowrap text-[13.5px]">Pedido #1043 · pagado</span></div>
          </div>
        </div>
      </section>

      {/* GARANTÍAS */}
      <section aria-label="Lo que te asegura ArreShop" className="border-y border-filete bg-papel-2">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 px-4 sm:px-8 lg:grid-cols-4">
          {[
            { i: Percent, t: "0% de comisión", d: "Lo que vendés es tuyo" },
            { i: Timer, t: "Lista en 5 minutos", d: "Con productos de ejemplo" },
            { i: Wallet, t: "Cobrás directo", d: "A tu banco o billetera" },
            { i: MapPin, t: "Soporte en persona", d: "Te visitamos en el local" },
          ].map(({ i: I, t, d }, idx) => (
            <li key={t} className={cn("flex items-center gap-3 py-5 sm:py-6", idx % 2 === 1 && "pl-4 sm:pl-6", idx > 0 && "lg:border-l lg:border-filete lg:pl-6", idx === 1 && "border-l border-filete", idx === 3 && "border-l border-filete", idx >= 2 && "max-lg:border-t max-lg:border-filete")}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[4px] bg-zona text-verde-osc"><I className="h-5 w-5" /></span>
              <span>
                <span className="block text-[15.5px] font-bold leading-tight">{t}</span>
                <span className="block text-[13.5px] text-tinta-2">{d}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* PRODUCTO */}
      <section id="producto" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-8 sm:py-28">
        <div className="grid items-end gap-6 md:grid-cols-[1fr_auto]">
          <h2 className="max-w-[20ch] font-display text-[36px] leading-[1.02] sm:text-[48px]">Todo para vender online, en un solo panel</h2>
          <p className="max-w-[40ch] text-[16.5px] leading-relaxed text-tinta-2">Pensado para manejarlo desde el celular, entre cliente y cliente.</p>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-6">
          {/* Pedidos */}
          <article className="flex flex-col overflow-hidden rounded-[8px] border border-filete bg-papel md:col-span-4">
            <div className="p-6 pb-0">
              <h3 className="text-[20px] font-bold">Los pedidos te llegan ordenados</h3>
              <p className="mt-1.5 max-w-[52ch] text-[15.5px] leading-relaxed text-tinta-2">Al panel y a tu mail, con lo que compró, cómo paga y si retira o se lo llevás. Cambiás el estado con un toque y el cliente se entera.</p>
            </div>
            <div className="mt-6 flex-1 border-t border-filete bg-papel-2 p-5">
              <ul className="grid gap-2 text-[13.5px]">
                {[
                  ["#1043", "Marta G.", "Retira hoy", "Pagado", "bg-ok-soft text-ok"],
                  ["#1042", "Lucas P.", "Envío · Zona centro", "Preparando", "bg-warn-soft text-warn"],
                  ["#1041", "Ana R.", "Envío · Barrio Norte", "En camino", "bg-zona text-verde-osc"],
                ].map(([n, c, e, s, tone]) => (
                  <li key={n} className="flex items-center gap-3 rounded-[6px] border border-filete bg-papel px-3.5 py-2.5">
                    <span className="tabular font-bold">{n}</span>
                    <span className="font-medium">{c}</span>
                    <span className="hidden flex-1 text-tinta-2 sm:block">{e}</span>
                    <span className={cn("ml-auto rounded-[2px] px-2 py-0.5 text-[12px] font-bold", tone)}>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
          {/* Transferencia */}
          <article className="flex flex-col overflow-hidden rounded-[8px] border border-filete bg-papel md:col-span-2">
            <div className="p-6 pb-0">
              <h3 className="text-[20px] font-bold">Cobrás por transferencia</h3>
              <p className="mt-1.5 text-[15.5px] leading-relaxed text-tinta-2">Cada pedido lleva un código que el cliente pone en el concepto, así sabés quién te pagó.</p>
            </div>
            <div className="mt-6 flex flex-1 flex-col justify-center gap-2 border-t border-filete bg-papel-2 p-5">
              <div className="rounded-[6px] border border-filete bg-papel p-3.5">
                <p className="text-[12px] text-tinta-2">Código para el concepto</p>
                <p className="tabular font-display text-[26px] leading-tight">K7QM-4XPA</p>
                <p className="text-[12px] text-tinta-2">$ 18.450 · Alias tu.local.mp</p>
              </div>
              <p className="flex items-center gap-2 self-start rounded-[2px] bg-ok-soft px-2 py-1 text-[12.5px] font-bold text-ok"><Check className="h-3.5 w-3.5" strokeWidth={3} />Pago identificado</p>
            </div>
          </article>
          {/* Zonas */}
          <article className="flex flex-col overflow-hidden rounded-[8px] border border-filete bg-papel md:col-span-2">
            <div className="p-6 pb-0">
              <h3 className="text-[20px] font-bold">Envíos por zona</h3>
              <p className="mt-1.5 text-[15.5px] leading-relaxed text-tinta-2">Marcás hasta dónde llegás y cuánto cobrás en cada zona.</p>
            </div>
            <div className="plano-surface relative mt-6 h-44 flex-1 border-t border-filete [--cuadra:46px] [--calle:7px]" aria-hidden>
              <div className="zona absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full" />
              <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 border-[1.5px] border-tinta bg-verde" />
            </div>
          </article>
          {/* Carritos */}
          <article className="flex flex-col overflow-hidden rounded-[8px] border border-filete bg-papel md:col-span-2">
            <div className="p-6 pb-0">
              <h3 className="text-[20px] font-bold">Recuperá carritos</h3>
              <p className="mt-1.5 text-[15.5px] leading-relaxed text-tinta-2">Al que dejó la compra por la mitad le llega un recordatorio.</p>
            </div>
            <div className="mt-6 flex flex-1 flex-col justify-center gap-2 border-t border-filete bg-papel-2 p-5 text-[13.5px]">
              <p className="max-w-[90%] self-end rounded-[8px] rounded-br-[2px] bg-verde px-3 py-2 text-white">¡Hola Sofi! Te quedaron 3 productos en el carrito. Te los guardamos hasta mañana.</p>
              <p className="max-w-[70%] rounded-[8px] rounded-bl-[2px] border border-filete bg-papel px-3 py-2">¡Gracias! Lo termino ahora.</p>
            </div>
          </article>
          {/* Puntos */}
          <article className="flex flex-col overflow-hidden rounded-[8px] border border-filete bg-papel md:col-span-2">
            <div className="p-6 pb-0">
              <h3 className="text-[20px] font-bold">Clientes que vuelven</h3>
              <p className="mt-1.5 text-[15.5px] leading-relaxed text-tinta-2">Puntos por cada compra y un link para invitar a otros.</p>
            </div>
            <div className="mt-6 flex flex-1 items-center border-t border-filete bg-papel-2 p-5">
              <div className="w-full rounded-[6px] border border-filete bg-papel p-3.5">
                <div className="flex items-baseline justify-between"><span className="text-[13px] font-semibold">Tus puntos</span><span className="tabular font-display text-[24px] leading-none">1.250</span></div>
                <div className="mt-2.5 h-2 overflow-hidden rounded-[2px] bg-manzana"><div className="h-full w-[62%] bg-verde" /></div>
                <p className="mt-2 text-[12px] text-tinta-2">Te faltan 750 para $ 5.000 de descuento</p>
              </div>
            </div>
          </article>
        </div>
        <ul className="mt-4 grid gap-x-8 gap-y-5 rounded-[8px] border border-filete px-6 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { t: "Reseñas de verdad", d: "Pedimos la opinión después de la entrega; vos elegís qué se publica." },
            { t: "Avisame cuando entre", d: "Si algo se agotó, avisamos solos cuando cargás stock." },
            { t: "Combos", d: "Packs con productos que ya tenés; el stock se descuenta de cada uno." },
            { t: "Te puede interesar", d: "La ficha y el carrito sugieren lo que suele comprarse junto." },
          ].map((f) => (
            <li key={f.t}>
              <h3 className="flex items-center gap-2 text-[16px] font-bold"><Check className="h-4 w-4 text-verde" strokeWidth={2.5} />{f.t}</h3>
              <p className="mt-1 text-[14.5px] leading-relaxed text-tinta-2">{f.d}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* MAPA */}
      <section id="mapa" className="scroll-mt-16 bg-tinta text-papel">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,420px)_1fr]">
          <div>
            <h2 className="font-display text-[36px] leading-[1.02] sm:text-[46px]">Todos los locales del pueblo, en un mapa</h2>
            <p className="mt-4 max-w-[44ch] text-[17px] leading-relaxed text-papel/80">
              Cada comercio que vende con ArreShop se levanta en 3D sobre el plano de Arrecifes. Los vecinos recorren las cuadras, lo encuentran y con un toque entran a su tienda.
            </p>
            <ul className="mt-6 grid gap-2.5 text-[15.5px]">
              {["Tu local en 3D, con tu color, en su esquina", "Un toque y el vecino está en tu tienda", "Búsqueda por nombre y rubro"].map((t) => (
                <li key={t} className="flex items-center gap-2.5"><Check className="h-4 w-4 text-[#8FC7A8]" strokeWidth={2.5} />{t}</li>
              ))}
            </ul>
            <Link href="/mapa" className="mt-8 inline-flex h-12 items-center gap-2 rounded-[4px] bg-papel px-5 text-[16px] font-bold text-tinta hover:bg-zona">
              Explorar el mapa 3D <ArrowRight className="h-5 w-5" />
            </Link>
            <p className="mt-3 text-[13px] text-papel/65">Vista previa: incluye tiendas de muestra.</p>
          </div>
          <div className="relative h-[380px] overflow-hidden rounded-[8px] border border-papel/20 sm:h-[460px]">
            <MapaCliente locales={locales} modo="vitrina" teselas={teselas} />
            <Link href="/mapa" className="absolute bottom-3 right-3 z-10 inline-flex h-10 items-center gap-1.5 rounded-[4px] bg-tinta px-3.5 text-[14px] font-bold text-papel shadow-[var(--shadow-lift)] hover:bg-verde">
              Abrir mapa completo <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section id="como" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 sm:px-8 sm:py-24">
        <h2 className="max-w-[22ch] font-display text-[34px] leading-[1.02] sm:text-[44px]">Del mostrador a internet en una tarde</h2>
        <ol className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8">
          {[
            { t: "Creá tu tienda", d: "Nombre, rubro y color. Te dejamos productos de ejemplo para que veas cómo queda." },
            { t: "Cargá tus productos", d: "Una foto con el celular, precio y stock. Talles, colores y variantes incluidos." },
            { t: "Compartí el link", d: "Por WhatsApp, Instagram o un QR en la vidriera. Los pedidos te llegan al panel y al mail." },
          ].map((s, i) => (
            <li key={s.t} className="relative border-t-[1.5px] border-dashed border-verde pt-6">
              <span className="absolute -top-[15px] left-0 grid h-7 w-7 place-items-center rounded-[4px] bg-tinta text-[14px] font-bold text-papel tabular" aria-hidden>{i + 1}</span>
              <h3 className="text-[21px] font-bold"><span className="sr-only">Paso {i + 1}: </span>{s.t}</h3>
              <p className="mt-1.5 text-[16px] leading-relaxed text-tinta-2">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* LA CUENTA */}
      <section id="cuenta" className="scroll-mt-16 border-y border-filete bg-papel-2">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-8 sm:py-24">
          <h2 className="max-w-[24ch] font-display text-[34px] leading-[1.02] sm:text-[44px]">Hacé la cuenta con tus números</h2>
          <p className="mt-4 max-w-[60ch] text-[17px] leading-relaxed text-tinta-2">
            Otras plataformas se quedan con un porcentaje de cada venta. Acá pagás un abono fijo y tu cliente te transfiere directo a tu cuenta, banco o billetera.
          </p>
          <div className="mt-10"><SavingsCalculator ourMonthly={cheapest} /></div>
        </div>
      </section>

      {/* RUBROS */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-8 sm:py-24">
        <h2 className="font-display text-[34px] leading-[1.02] sm:text-[44px]">Hecha para los locales del pueblo</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RUBROS.map((r) => {
            const body = (
              <>
                {r.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.photo} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                ) : (
                  <div className="plano-surface aspect-[4/3] w-full" aria-hidden />
                )}
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-[18px] font-bold">{r.name}</h3>
                  <p className="mt-1 flex-1 text-[15px] text-tinta-2">{r.text}</p>
                  <p className={cn("mt-3 text-[14px] font-semibold", r.demo ? "text-calle" : "text-tinta-2")}>{r.demo ? "Ver tienda demo →" : "Demo próximamente"}</p>
                </div>
              </>
            );
            return r.demo ? (
              <Link key={r.name} href={`/${r.demo}`} className="flex flex-col overflow-hidden rounded-[6px] border border-filete bg-papel transition-colors hover:border-tinta">{body}</Link>
            ) : (
              <div key={r.name} className="flex flex-col overflow-hidden rounded-[6px] border border-filete bg-papel">{body}</div>
            );
          })}
        </div>
      </section>

      {/* CAJA */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-8 sm:pb-24">
        <div className="grid items-center gap-6 rounded-[6px] border-[1.5px] border-dashed border-filete-fuerte p-6 sm:grid-cols-[auto_1fr] sm:p-8">
          <ScanBarcode className="h-10 w-10 text-tinta-2" strokeWidth={1.5} />
          <div>
            <h2 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[24px] font-bold leading-tight">
              Caja para el mostrador
              <span className="rounded-[2px] bg-manzana px-2 py-0.5 text-[13px] font-semibold">Próximamente</span>
            </h2>
            <p className="mt-2 max-w-[62ch] text-[16px] leading-relaxed text-tinta-2">
              Un programa para la compu del local, con lector de código de barras y ticket. Funciona sin internet y descuenta del mismo stock que la tienda online.
            </p>
          </div>
        </div>
      </section>

      {/* PRECIOS */}
      <section id="precios" className="scroll-mt-16 border-y border-filete bg-papel-2 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-[36px] leading-[1.02] sm:text-[48px]">Un precio fijo. Cero comisión.</h2>
            <p className="mt-3 text-[17px] text-tinta-2">Probalo 14 días sin cargo. Después elegís el plan que te quede cómodo y lo cambiás cuando quieras.</p>
          </div>
          <div className="mt-12 grid items-start gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <div key={p.code} className={cn("relative flex h-full flex-col rounded-[8px] bg-papel p-6 sm:p-7", p.highlighted ? "border-2 border-verde shadow-[0_30px_60px_-30px_rgb(31_107_74/0.45)]" : "border border-filete")}>
                {p.highlighted ? <div className="absolute -top-4 right-5"><span className="marcador w-max text-[12.5px]">El más elegido</span></div> : null}
                <h3 className="text-[19px] font-bold">{p.name}</h3>
                <p className="mt-4 flex items-baseline gap-1">
                  <span className="tabular font-display text-[42px] leading-none">{formatARS(p.priceMonthly)}</span>
                  <span className="text-tinta-2">/mes</span>
                </p>
                <Link href="/registro" className={cn("mt-6 flex h-12 items-center justify-center rounded-[4px] text-[16px] font-bold", p.highlighted ? "bg-verde text-white hover:bg-verde-osc" : "border-[1.5px] border-tinta hover:bg-zona")}>
                  Empezar prueba gratis
                </Link>
                <ul className="mt-6 flex flex-1 flex-col gap-2.5 border-t border-filete pt-5 text-[15px]">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-verde" strokeWidth={2.5} /> {f}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-[13.5px] text-tinta-2">Precios finales en pesos argentinos. Pueden actualizarse; te avisamos con 30 días de anticipación.</p>
        </div>
      </section>

      {/* PREGUNTAS */}
      <section id="preguntas" className="mx-auto grid max-w-6xl scroll-mt-16 gap-10 px-4 py-20 sm:px-8 sm:py-28 lg:grid-cols-[340px_1fr]">
        <div>
          <h2 className="font-display text-[36px] leading-[1.02] sm:text-[44px]">Preguntas frecuentes</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-tinta-2">¿Te quedó alguna duda? Escribinos y pasamos por tu local a mostrártelo.</p>
        </div>
        <div className="divide-y divide-filete border-y border-filete">
          {[
            ["¿De verdad no cobran comisión por venta?", "No. Pagás solo el abono mensual de tu plan. Lo que vendés por transferencia o en efectivo llega entero a tu cuenta. Si activás Mercado Pago, ellos cobran su propia comisión, pero nosotros no sumamos nada."],
            ["¿A qué cuenta me transfieren los clientes?", "A la que vos elijas: tu banco, Mercado Pago, Ualá, Brubank o cualquier billetera. Cargás tu alias o CBU y listo."],
            ["¿Cómo sé qué transferencia corresponde a cada pedido?", "Cada pedido tiene un código, por ejemplo K7QM-4XPA, que el cliente pone en el concepto de la transferencia. Lo ves en el pedido y en tu cuenta, y listo. Con la opción de CVU por pedido, el pago se confirma automáticamente."],
            ["¿Necesito saber de computación?", "No. Si sabés usar WhatsApp, sabés usar tu tienda. Y si querés, te ayudamos a cargar los primeros productos."],
            ["¿Puedo tener mi propio dominio?", "Sí, con el plan Pro podés usar tu propia dirección, por ejemplo www.tulocal.com.ar."],
            ["¿Qué pasa si quiero dejar de usarla?", "Das de baja cuando quieras, sin permanencia ni multas."],
          ].map(([q, a]) => (
            <details key={q} className="group py-1">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-bold">
                {q}
                <span className="grid h-8 w-8 shrink-0 place-items-center border-[1.5px] border-tinta text-[18px] leading-none transition-transform duration-200 group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="pb-5 max-w-[64ch] text-[16px] leading-relaxed text-tinta-2">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CIERRE + CONTACTO */}
      <section className="bg-tinta text-papel">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-16 sm:px-8 sm:py-20 md:flex-row md:items-center md:justify-between">
          <h2 className="max-w-[18ch] font-display text-[34px] leading-[1.02] sm:text-[46px]">Abrí la tienda de tu local hoy.</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/registro" className="inline-flex h-13 items-center gap-2 rounded-[4px] bg-verde px-6 text-[17px] font-bold text-white hover:bg-verde-osc">
              Crear mi tienda gratis <ArrowRight className="h-5 w-5" />
            </Link>
            {wa ? (
              <a href={wa} target="_blank" rel="noreferrer" className="inline-flex h-13 items-center gap-2 rounded-[4px] border-[1.5px] border-papel px-5 text-[17px] font-bold hover:bg-papel/10">
                <MessageCircle className="h-5 w-5" /> Hablemos por WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </section>
      <footer className="border-t border-filete bg-papel">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-3 max-w-[34ch] text-[14.5px] leading-relaxed text-tinta-2">Tiendas online para los comercios de Arrecifes. Abono fijo, 0% de comisión por venta.</p>
          </div>
          {[
            { t: "Producto", l: [["Funciones", "/#producto"], ["Cómo funciona", "/#como"], ["Precios", "/#precios"], ["Mapa de locales", "/mapa"]] },
            { t: "Tiendas demo", l: [["La Esquina", "/la-esquina"], ["Vivero de muestra", "/vivero-de-muestra"], ["Raíz Grow", "/growshop-de-muestra"]] },
            { t: "Tu cuenta", l: [["Crear mi tienda", "/registro"], ["Ingresar", "/login"], ["Preguntas", "/#preguntas"]] },
          ].map((c) => (
            <div key={c.t}>
              <h2 className="text-[14px] font-bold">{c.t}</h2>
              <ul className="mt-3 grid gap-2 text-[14.5px] text-tinta-2">
                {c.l.map(([label, href]) => (
                  <li key={href}><Link href={href} className="hover:text-tinta hover:underline">{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-filete">
          <p className="mx-auto max-w-6xl px-4 py-5 text-[13.5px] text-tinta-2 sm:px-8">© {new Date().getFullYear()} {BRAND.name}. Hecho para los comercios de nuestra ciudad.</p>
        </div>
      </footer>
    </div>
  );
}
