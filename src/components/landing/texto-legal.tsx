import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";
import { getUser } from "@/lib/auth";
import { BRAND } from "@/lib/brand";
import { waLink } from "@/lib/utils";

/** Términos y privacidad: título grande y texto corrido, una columna. */
export async function TextoLegal({ titulo, partes }: { titulo: string; partes: [string, string[]][] }) {
  const wa = waLink(BRAND.supportWhatsapp, "Hola! Tengo una consulta.");
  return (
    <div className="bg-superficie text-texto">
      <SiteHeader logged={!!(await getUser())} solid />
      <main className="mx-auto max-w-[1440px] px-4 pb-24 pt-14 sm:px-8 sm:pt-20">
        <h1 className="max-w-[14ch] font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.94]">{titulo}</h1>
        <p className="mt-5 text-[16px] text-texto-2">Vigente desde el 16 de diciembre de 2026.</p>
        <div className="mt-12 grid max-w-[68ch] gap-10">
          {partes.map(([t, ps]) => (
            <section key={t}>
              <h2 className="text-[24px] font-extrabold leading-tight">{t}</h2>
              {ps.map((p) => <p key={p} className="mt-3 text-[17px] leading-relaxed">{p}</p>)}
            </section>
          ))}
          {wa || BRAND.supportEmail ? (
            <section>
              <h2 className="text-[24px] font-extrabold leading-tight">Contacto</h2>
              <p className="mt-3 flex flex-wrap gap-5 text-[17px]">
                {wa ? <a href={wa} className="font-bold underline underline-offset-4">WhatsApp</a> : null}
                {BRAND.supportEmail ? <a href={`mailto:${BRAND.supportEmail}`} className="font-bold underline underline-offset-4">{BRAND.supportEmail}</a> : null}
              </p>
            </section>
          ) : null}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
