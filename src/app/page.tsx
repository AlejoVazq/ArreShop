import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { db } from "@/lib/db";
import { DEFAULT_PLANS } from "@/lib/plans";
import { formatARS } from "@/lib/domain/money";
import { BRAND } from "@/lib/brand";
import { getUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const DEMO_SLUG = "la-esquina";

export default async function Landing() {
  const [dbPlans, user] = await Promise.all([db.plan.findMany({ orderBy: { sortOrder: "asc" } }).catch(() => []), getUser()]);
  const plans = dbPlans.length ? dbPlans : DEFAULT_PLANS;

  return (
    <div className="bg-paper text-char">
      {/* NAV */}
      <header className="kraft-surface">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 sm:px-8">
          <Link href="/" aria-label={BRAND.name}>
            <Logo />
          </Link>
          <nav className="ml-4 hidden gap-6 text-[15px] font-semibold text-kraft-ink md:flex">
            <a href="#cuenta" className="hover:text-char">Sin comisiones</a>
            <a href="#como" className="hover:text-char">Cómo funciona</a>
            <a href="#precios" className="hover:text-char">Precios</a>
            <a href="#preguntas" className="hover:text-char">Preguntas</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <Link href="/admin" className="h-10 rounded-[10px] bg-ink px-4 text-[15px] font-semibold leading-10 text-white hover:bg-ink-dark">
                Ir a mi tienda
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden h-10 rounded-[10px] px-4 text-[15px] font-semibold leading-10 text-kraft-ink hover:bg-kraft-light sm:block">
                  Ingresar
                </Link>
                <Link href="/registro" className="h-10 rounded-[10px] bg-ink px-4 text-[15px] font-semibold leading-10 text-white hover:bg-ink-dark">
                  Crear mi tienda
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO */}
      <section className="kraft-surface relative overflow-hidden pb-20 pt-10 sm:pb-28 sm:pt-16">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <h1 className="font-wide text-[44px] font-extrabold leading-[0.98] tracking-[-0.035em] text-char sm:text-[64px] lg:text-[72px]">
              Tu tienda online.
              <br />
              <span className="text-ink">Lo que vendés, es tuyo.</span>
            </h1>
            <p className="mt-6 max-w-[46ch] text-[18px] leading-relaxed text-kraft-ink sm:text-[19px]">
              Armá la tienda de tu local en cinco minutos y cobrá directo en tu cuenta. Pagás un abono fijo por mes y <b className="text-char">ni un peso de comisión</b> por cada venta.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/registro" className="inline-flex h-14 items-center gap-2 rounded-[12px] bg-ink px-7 text-[17px] font-bold text-white shadow-[0_10px_24px_-10px_rgb(20_43_107/0.7)] transition-colors hover:bg-ink-dark">
                Crear mi tienda gratis <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href={`/${DEMO_SLUG}`} className="inline-flex h-14 items-center rounded-[12px] px-5 text-[17px] font-bold text-kraft-ink underline decoration-kraft-deep/50 underline-offset-4 hover:text-char">
                Ver una tienda de ejemplo
              </Link>
            </div>
            <p className="mt-4 text-[14px] text-kraft-ink/85">14 días de prueba · Sin tarjeta · Te ayudamos a cargarla</p>
          </div>

          {/* La bolsa de papel con la tienda adentro */}
          <div className="relative mx-auto w-full max-w-[460px]" aria-label="Ejemplo de una tienda creada con MiTienda" role="img">
            <div className="relative rounded-b-[18px] rounded-t-[6px] bg-[#b98f5e] px-5 pb-6 pt-10 shadow-[0_30px_60px_-24px_rgb(74_55_34/0.65),0_2px_0_rgb(255_255_255/0.2)_inset]">
              {/* pliegue superior de la bolsa */}
              <div className="absolute inset-x-0 top-0 h-7 rounded-t-[6px] bg-[#a87f50]" />
              <div className="absolute inset-x-0 top-7 h-px bg-[#8a6a45]/60" />
              {/* la tienda */}
              <div className="relative overflow-hidden rounded-[12px] bg-white shadow-[0_8px_20px_-10px_rgb(30_27_22/0.5)]">
                <div className="flex items-center justify-between border-b border-black/[0.06] px-4 py-3">
                  <span className="text-[15px] font-bold">La Esquina · Almacén</span>
                  <span className="rounded-full bg-[#1F6F5C] px-2 py-0.5 text-[11px] font-bold text-white">3</span>
                </div>
                <div className="bg-[#1F6F5C] px-4 py-5 text-white">
                  <p className="text-[19px] font-bold leading-tight">Lo del barrio, ahora online</p>
                  <p className="mt-1 text-[12.5px] opacity-85">Retirá en el local o te lo llevamos</p>
                </div>
                <div className="grid grid-cols-3 gap-2.5 p-3.5">
                  {[
                    { n: "Yerba barbacuá", p: "$ 5.200", c: "#c9a57a" },
                    { n: "Pan de masa madre", p: "$ 4.500", c: "#d9b98f" },
                    { n: "Mix frutos secos", p: "$ 6.900", c: "#b8926a" },
                  ].map((x) => (
                    <div key={x.n}>
                      <div className="aspect-square rounded-[8px]" style={{ background: x.c }} />
                      <p className="mt-1.5 line-clamp-1 text-[11px]">{x.n}</p>
                      <p className="tabular text-[12px] font-bold">{x.p}</p>
                    </div>
                  ))}
                </div>
              </div>
              {/* etiquetas colgantes */}
              <div className="absolute -left-6 bottom-16 rotate-[-7deg] sm:-left-10">
                <div className="tag py-2 pr-4 shadow-[0_6px_14px_-6px_rgb(30_27_22/0.5)]">
                  <p className="text-[11px] font-semibold text-muted">Vendiste</p>
                  <p className="tabular text-[17px] font-extrabold">$ 48.300</p>
                </div>
              </div>
              <div className="absolute -right-4 bottom-4 rotate-[5deg] sm:-right-8">
                <div className="tag py-2 pr-4 shadow-[0_6px_14px_-6px_rgb(30_27_22/0.5)]">
                  <p className="text-[11px] font-semibold text-muted">Comisión</p>
                  <p className="tabular text-[17px] font-extrabold text-ink">$ 0</p>
                </div>
              </div>
            </div>
            <span className="stamp stamp-land absolute -top-8 right-2 bg-paper/80 text-[26px] text-ink backdrop-blur-[1px] sm:-right-6" style={{ ["--stamp-rot" as string]: "8deg" }}>
              0% comisión
              <span className="text-[11px] tracking-[0.14em]">por venta</span>
            </span>
            <p className="mt-3 text-center text-[12px] text-kraft-ink/70">Tienda y números de ejemplo</p>
          </div>
        </div>
      </section>

      {/* LA CUENTA CLARA */}
      <section id="cuenta" className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_420px]">
        <div>
          <h2 className="font-semiwide text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[44px]">La cuenta es simple: vendés 100, te quedan 100.</h2>
          <p className="mt-5 max-w-[56ch] text-[17px] leading-relaxed text-muted">
            Otras plataformas se quedan con un porcentaje de cada venta y la plata te llega días después. Acá tu cliente te transfiere directo a tu cuenta —banco o billetera, la que uses— y la tenés al instante.
            Nosotros cobramos un abono mensual fijo, que sabés desde el primer día.
          </p>
          <ul className="mt-7 grid gap-3 text-[16px] sm:grid-cols-2">
            {["Cobrás por transferencia, sin intermediarios", "La plata no queda retenida", "Precio fijo, aunque vendas el doble", "Mercado Pago opcional, si lo querés"].map((t) => (
              <li key={t} className="flex gap-2.5">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-ink" strokeWidth={2.5} /> {t}
              </li>
            ))}
          </ul>
        </div>
        {/* Ticket */}
        <div className="relative mx-auto w-full max-w-[380px] rotate-[1.5deg]">
          <div
            className="bg-white px-7 pb-10 pt-7 shadow-[var(--shadow-lift)]"
            style={{ WebkitMask: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%", mask: "conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 16px 100%" }}
          >
            <p className="text-center text-[13px] font-bold uppercase tracking-[0.18em] text-muted">Venta del sábado</p>
            <div className="my-4 border-t-2 border-dashed border-line-strong" />
            <dl className="tabular space-y-2.5 text-[16px]">
              <div className="flex justify-between"><dt>2 × Remera algodón</dt><dd>$ 37.800</dd></div>
              <div className="flex justify-between"><dt>1 × Gorra gabardina</dt><dd>$ 12.900</dd></div>
              <div className="flex justify-between text-muted"><dt>Comisión de la plataforma</dt><dd className="font-bold text-ink">$ 0</dd></div>
              <div className="flex justify-between text-muted"><dt>Retención</dt><dd>0 días</dd></div>
            </dl>
            <div className="my-4 border-t-2 border-dashed border-line-strong" />
            <div className="flex items-baseline justify-between">
              <span className="text-[15px] font-bold uppercase tracking-wide">Te queda</span>
              <span className="tabular font-wide text-[34px] font-extrabold tracking-[-0.02em]">$ 50.700</span>
            </div>
            <p className="mt-3 text-center text-[12px] text-muted">Valores de ejemplo</p>
          </div>
        </div>
      </section>

      {/* CÓMO FUNCIONA */}
      <section id="como" className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <h2 className="max-w-[20ch] font-semiwide text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[44px]">Del mostrador a internet en una tarde.</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {[
              { t: "Creá tu tienda", d: "Nombre, rubro y WhatsApp. Te dejamos productos de ejemplo para que veas cómo queda." },
              { t: "Cargá tus productos", d: "Sacales una foto con el celu, poné precio y stock. Talles y colores incluidos." },
              { t: "Compartí el link", d: "Por WhatsApp, Instagram o un QR en la vidriera. Los pedidos te llegan al panel y al mail." },
            ].map((s, i) => (
              <li key={s.t} className="relative border-t-2 border-char pt-5">
                <span className="font-wide text-[56px] font-extrabold leading-none text-kraft">{i + 1}</span>
                <h3 className="mt-3 text-[21px] font-bold">{s.t}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* QUÉ TRAE */}
      <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <h2 className="font-semiwide text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-[44px]">Todo lo que necesita un local.</h2>
        <div className="mt-10 grid gap-x-12 md:grid-cols-2">
          {[
            ["Tienda propia", "Con tu logo, tus colores y tu dirección web. Se ve perfecta en el celular."],
            ["Transferencia con CVU por pedido", "Cada pedido trae su CVU y el pago se confirma solo."],
            ["Retiro en el local y envíos por zona", "Vos definís barrios y precios. También envíos por correo."],
            ["Stock, talles y colores", "Cuando algo se agota, deja de venderse solo."],
            ["Pedidos ordenados", "Ves qué está pago, qué falta preparar y qué salió. El cliente recibe avisos por mail."],
            ["Cupones y descuentos", "Por porcentaje, monto fijo o envío gratis. Descuento extra por transferencia."],
            ["WhatsApp integrado", "Botón en la tienda y mensajes listos para escribirle a cada cliente."],
            ["Estadísticas claras", "Ventas, visitas y ticket promedio, comparados con el mes anterior."],
          ].map(([t, d]) => (
            <div key={t} className="flex gap-4 border-b border-line py-5">
              <Check className="mt-1 h-5 w-5 shrink-0 text-ink" strokeWidth={2.5} />
              <div>
                <h3 className="text-[17px] font-bold">{t}</h3>
                <p className="mt-0.5 text-[15.5px] text-muted">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PRECIOS */}
      <section id="precios" className="kraft-surface py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="font-semiwide text-[34px] font-extrabold leading-[1.05] tracking-[-0.03em] text-char sm:text-[44px]">Un precio fijo. Cero comisión.</h2>
          <p className="mt-3 max-w-[54ch] text-[17px] text-kraft-ink">Probalo 14 días sin cargo. Después elegís el plan que te quede cómodo y lo cambiás cuando quieras.</p>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {plans.map((p) => (
              <div key={p.code} className={`relative flex flex-col rounded-[16px] bg-paper p-7 shadow-[0_18px_40px_-22px_rgb(74_55_34/0.7)] ${p.highlighted ? "ring-2 ring-ink md:-translate-y-3" : ""}`}>
                {p.highlighted ? (
                  <span className="stamp absolute -top-5 right-5 rotate-[6deg] bg-paper px-2.5 py-1 text-[12px] text-ink">El más elegido</span>
                ) : null}
                <h3 className="text-[20px] font-extrabold">{p.name}</h3>
                <p className="mt-4">
                  <span className="tabular font-wide text-[38px] font-extrabold tracking-[-0.03em]">{formatARS(p.priceMonthly)}</span>
                  <span className="text-muted"> /mes</span>
                </p>
                <ul className="mt-5 flex flex-1 flex-col gap-2.5 text-[15px]">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-ink" strokeWidth={2.5} /> {f}
                    </li>
                  ))}
                </ul>
                <Link href="/registro" className={`mt-7 flex h-12 items-center justify-center rounded-[10px] text-[16px] font-bold ${p.highlighted ? "bg-ink text-white hover:bg-ink-dark" : "border border-line-strong bg-white hover:border-char/40"}`}>
                  Empezar prueba gratis
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[13.5px] text-kraft-ink/80">Precios finales en pesos argentinos. Pueden actualizarse; te avisamos con 30 días de anticipación.</p>
        </div>
      </section>

      {/* PREGUNTAS */}
      <section id="preguntas" className="mx-auto max-w-3xl px-5 py-24 sm:px-8">
        <h2 className="font-semiwide text-[34px] font-extrabold tracking-[-0.03em] sm:text-[40px]">Preguntas frecuentes</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {[
            ["¿De verdad no cobran comisión por venta?", "No. Pagás solo el abono mensual de tu plan. Lo que vendés por transferencia o en efectivo llega entero a tu cuenta. Si activás Mercado Pago, ellos cobran su propia comisión, pero nosotros no sumamos nada."],
            ["¿A qué cuenta me transfieren los clientes?", "A la que vos elijas: tu banco, Mercado Pago, Ualá, Brubank o cualquier billetera. Cargás tu alias o CBU y listo."],
            ["¿Cómo sé qué transferencia corresponde a cada pedido?", "Cada pedido tiene un monto único con centavos y un número de referencia. Con la opción de CVU por pedido, el pago se confirma automáticamente."],
            ["¿Necesito saber de computación?", "No. Si sabés usar WhatsApp, sabés usar tu tienda. Y si querés, te ayudamos a cargar los primeros productos."],
            ["¿Puedo tener mi propio dominio?", "Sí, con el plan Pro podés usar tu propia dirección, por ejemplo www.tulocal.com.ar."],
            ["¿Qué pasa si quiero dejar de usarla?", "Das de baja cuando quieras, sin permanencia ni multas."],
          ].map(([q, a]) => (
            <details key={q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-bold">
                {q}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-2 text-ink transition-transform duration-200 group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 max-w-[64ch] text-[16px] leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CIERRE */}
      <section className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-8 px-5 py-20 sm:px-8 md:flex-row md:items-center md:justify-between">
          <h2 className="max-w-[18ch] font-wide text-[36px] font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-[48px]">Abrí tu tienda online hoy.</h2>
          <Link href="/registro" className="inline-flex h-14 items-center gap-2 rounded-[12px] bg-paper px-7 text-[17px] font-bold text-ink transition-colors hover:bg-kraft-pale">
            Crear mi tienda gratis <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
      <footer className="kraft-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-[14px] text-kraft-ink sm:px-8">
          <Logo />
          <p>© {new Date().getFullYear()} {BRAND.name}. Hecho para los comercios de nuestra ciudad.</p>
        </div>
      </footer>
    </div>
  );
}
