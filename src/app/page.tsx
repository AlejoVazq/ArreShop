import Link from "next/link";
import { ArrowRight, Check, MessageCircle, ScanBarcode } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SavingsCalculator } from "@/components/landing/savings-calculator";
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

const lnk = "inline-flex h-11 items-center gap-2 rounded-[4px] px-4 text-[15px] font-semibold";

export default async function Landing() {
  const [dbPlans, user] = await Promise.all([db.plan.findMany({ orderBy: { sortOrder: "asc" } }).catch(() => []), getUser()]);
  const plans = dbPlans.length ? dbPlans : DEFAULT_PLANS;
  const cheapest = Math.min(...plans.map((p) => p.priceMonthly));
  const wa = waLink(BRAND.supportWhatsapp, `Hola! Quiero saber más de ${BRAND.name} para mi local.`);

  return (
    <div className="bg-papel text-tinta">
      {/* HERO: el plano del pueblo con la tienda marcada */}
      <section className="plano-surface relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute right-[-120px] top-[140px] hidden lg:block xl:right-[4%]">
          <div className="zona h-[560px] w-[560px] rounded-full" />
        </div>
        <header className="relative mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:h-20 sm:px-8">
          <Link href="/" aria-label={BRAND.name} className="rounded-[4px] bg-papel/90 px-2.5 py-1.5"><Logo /></Link>
          <nav className="ml-auto hidden items-center gap-1 border border-filete-fuerte bg-papel/95 px-2 md:flex" aria-label="Secciones">
            <a href="#como" className={cn(lnk, "h-10 px-3")}>Cómo funciona</a>
            <a href="#cuenta" className={cn(lnk, "h-10 px-3")}>La cuenta</a>
            <a href="#precios" className={cn(lnk, "h-10 px-3")}>Precios</a>
            <a href="#preguntas" className={cn(lnk, "h-10 px-3")}>Preguntas</a>
          </nav>
          <div className="ml-auto flex items-center gap-2 md:ml-2">
            {user ? (
              <Link href="/admin" className={cn(lnk, "bg-verde text-white hover:bg-verde-osc")}>Ir a mi tienda</Link>
            ) : (
              <>
                <Link href="/login" className={cn(lnk, "hidden bg-papel/95 hover:bg-papel sm:inline-flex")}>Ingresar</Link>
                <Link href="/registro" className={cn(lnk, "bg-verde text-white hover:bg-verde-osc")}>Crear mi tienda</Link>
              </>
            )}
          </div>
        </header>

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-6 sm:px-8 sm:pb-24 sm:pt-10 lg:grid-cols-[minmax(0,560px)_1fr]">
          <div className="recuadro px-6 py-7 sm:px-8 sm:py-9">
            <h1 className="font-display text-balance text-[40px] leading-[0.97] sm:text-[58px]">Tu local, a un toque de cada vecino</h1>
            <p className="mt-4 max-w-[42ch] text-[17px] leading-relaxed sm:text-[18.5px]">
              Tienda online con tus productos, retiro en el local y envíos a las zonas que vos marcás. Cobrás directo a tu cuenta, con <b>0% de comisión por venta</b>.
            </p>
            <ul className="mt-6 grid gap-2.5 border-t border-tinta pt-4 text-[15.5px]" aria-label="Referencias del mapa">
              <li className="flex items-center gap-3"><span className="h-4 w-6.5 shrink-0 border-[1.5px] border-tinta bg-verde" aria-hidden />Tu local · retiro sin costo</li>
              <li className="flex items-center gap-3"><span className="h-4 w-6.5 shrink-0 border-[1.5px] border-tinta bg-zona" aria-hidden />Tu zona de envío, con tu precio</li>
              <li className="flex items-center gap-3"><span className="h-4 w-6.5 shrink-0 border-[1.5px] border-tinta bg-manzana" aria-hidden />Cada vecino que puede comprarte desde el celular</li>
            </ul>
            <form action="/registro" className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <label htmlFor="tienda" className="sr-only">Nombre de tu local</label>
              <input id="tienda" name="tienda" placeholder="Nombre de tu local" className="h-13 min-w-0 flex-1 rounded-[4px] border-[1.5px] border-tinta bg-white px-3.5 text-[17px] outline-none focus:border-verde" />
              <button className="inline-flex h-13 items-center justify-center gap-2 rounded-[4px] bg-verde px-5 text-[17px] font-bold text-white hover:bg-verde-osc">
                Abrir mi tienda <ArrowRight className="h-5 w-5" />
              </button>
            </form>
            <p className="mt-2.5 text-[13.5px] text-tinta-2">{14} días gratis · sin tarjeta · abono fijo desde {formatARS(cheapest)} por mes</p>
          </div>

          {/* Captura real de la tienda demo */}
          <div className="relative mx-auto w-full max-w-[300px] lg:mr-[8%]">
            <span className="marcador marcador-planta absolute -top-12 left-4 z-10 whitespace-nowrap text-[14px]">La Esquina · abierto</span>
            <Link href={`/${DEMO_SLUG}`} className="block overflow-hidden rounded-[6px] border-[1.5px] border-tinta bg-white shadow-[var(--shadow-lift)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/landing/tienda-demo.jpg" alt="Captura de la tienda demo La Esquina en un celular" width={390} height={844} className="block h-auto w-full" />
            </Link>
            <Link href={`/${DEMO_SLUG}`} className="mt-3 inline-flex h-11 items-center gap-1.5 rounded-[4px] bg-papel/95 px-3 text-[14.5px] font-semibold underline-offset-4 hover:underline">
              Entrar a la tienda demo <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section id="como" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-20 sm:px-8 sm:py-24">
        <h2 className="max-w-[22ch] font-display text-[34px] leading-[1.02] sm:text-[44px]">Del mostrador a internet en una tarde</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {[
            { t: "Creá tu tienda", d: "Nombre, rubro y color. Te dejamos productos de ejemplo para que veas cómo queda." },
            { t: "Cargá tus productos", d: "Una foto con el celular, precio y stock. Talles, colores y variantes incluidos." },
            { t: "Compartí el link", d: "Por WhatsApp, Instagram o un QR en la vidriera. Los pedidos te llegan al panel y al mail." },
          ].map((s, i) => (
            <li key={s.t} className="border-t-[1.5px] border-tinta pt-4">
              <span className="font-rotulo text-[12px] text-tinta-2">Paso {i + 1}</span>
              <h3 className="mt-2 text-[21px] font-bold">{s.t}</h3>
              <p className="mt-1.5 text-[16px] leading-relaxed text-tinta-2">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* VENDER MÁS */}
      <section id="vender-mas" className="mx-auto max-w-6xl scroll-mt-4 px-4 pb-20 sm:px-8 sm:pb-24">
        <h2 className="max-w-[24ch] font-display text-[34px] leading-[1.02] sm:text-[40px]">Para que el que compró, vuelva</h2>
        <ul className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { t: "Puntos por cada compra", d: "Tus clientes suman puntos y los usan como descuento. Con su link, invitan a otros y suman más." },
            { t: "Carritos abandonados", d: "El que dejó la compra por la mitad recibe un recordatorio, o se lo mandás vos por WhatsApp con un toque." },
            { t: "Reseñas de verdad", d: "A los días de la entrega le pedimos la opinión al comprador. Vos elegís qué se publica." },
            { t: "Avisame cuando entre", d: "Si algo se agotó, el cliente deja su email y le avisamos solos cuando cargás stock." },
            { t: "Combos", d: "Armá un pack con productos que ya tenés; el stock se descuenta de cada uno." },
            { t: "Te puede interesar", d: "La ficha y el carrito sugieren lo que suele comprarse junto." },
          ].map((f) => (
            <li key={f.t} className="border-t-[1.5px] border-tinta pt-4">
              <h3 className="text-[19px] font-bold">{f.t}</h3>
              <p className="mt-1.5 text-[16px] leading-relaxed text-tinta-2">{f.d}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* LA CUENTA */}
      <section id="cuenta" className="scroll-mt-4 border-y border-filete bg-papel-2">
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
      <section id="precios" className="plano-surface scroll-mt-4 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-8">
          <div className="recuadro inline-block px-5 py-4">
            <h2 className="font-display text-[34px] leading-[1.02] sm:text-[44px]">Un precio fijo. Cero comisión.</h2>
            <p className="mt-2 max-w-[54ch] text-[16.5px] text-tinta-2">Probalo 14 días sin cargo. Después elegís el plan que te quede cómodo y lo cambiás cuando quieras.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {plans.map((p) => (
              <div key={p.code} className={cn("relative flex flex-col bg-papel p-6 sm:p-7", p.highlighted ? "border-2 border-verde" : "border-[1.5px] border-tinta")}>
                {p.highlighted ? <span className="marcador absolute -top-4 right-5 w-max text-[12.5px]">El más elegido</span> : null}
                <h3 className="text-[20px] font-bold">{p.name}</h3>
                <p className="mt-3">
                  <span className="tabular font-display text-[38px] leading-none">{formatARS(p.priceMonthly)}</span>
                  <span className="text-tinta-2"> /mes</span>
                </p>
                <ul className="mt-5 flex flex-1 flex-col gap-2.5 text-[15px]">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-verde" strokeWidth={2.5} /> {f}</li>
                  ))}
                </ul>
                <Link href="/registro" className={cn("mt-7 flex h-12 items-center justify-center rounded-[4px] text-[16px] font-bold", p.highlighted ? "bg-verde text-white hover:bg-verde-osc" : "border-[1.5px] border-tinta hover:bg-papel-2")}>
                  Empezar prueba gratis
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-5 inline-block bg-papel/90 px-2 py-1 text-[13.5px] text-tinta-2">Precios finales en pesos argentinos. Pueden actualizarse; te avisamos con 30 días de anticipación.</p>
        </div>
      </section>

      {/* PREGUNTAS */}
      <section id="preguntas" className="mx-auto max-w-3xl scroll-mt-4 px-4 py-20 sm:px-8 sm:py-24">
        <h2 className="font-display text-[34px] leading-[1.02] sm:text-[40px]">Preguntas frecuentes</h2>
        <div className="mt-8 divide-y divide-filete border-y border-filete">
          {[
            ["¿De verdad no cobran comisión por venta?", "No. Pagás solo el abono mensual de tu plan. Lo que vendés por transferencia o en efectivo llega entero a tu cuenta. Si activás Mercado Pago, ellos cobran su propia comisión, pero nosotros no sumamos nada."],
            ["¿A qué cuenta me transfieren los clientes?", "A la que vos elijas: tu banco, Mercado Pago, Ualá, Brubank o cualquier billetera. Cargás tu alias o CBU y listo."],
            ["¿Cómo sé qué transferencia corresponde a cada pedido?", "Cada pedido tiene un monto único con centavos y un número de referencia. Con la opción de CVU por pedido, el pago se confirma automáticamente."],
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
      <footer className="border-t border-filete">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-[14px] text-tinta-2 sm:px-8">
          <Logo />
          <p>© {new Date().getFullYear()} {BRAND.name}. Hecho para los comercios de nuestra ciudad.</p>
        </div>
      </footer>
    </div>
  );
}
