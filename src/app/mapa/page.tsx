import type { Metadata } from "next";
import { preconnect } from "react-dom";
import { SiteHeader } from "@/components/landing/site-header";
import { MapaCliente } from "@/components/mapa/mapa-cliente";
import { getUser } from "@/lib/auth";
import { localesDelMapa, teselasOSM } from "@/lib/mapa";

export const dynamic = "force-dynamic";

type Params = { searchParams: Promise<{ local?: string; hora?: string }> };
const uno = (v: unknown) => (typeof v === "string" ? v.slice(0, 60) : null);

const BASE: Metadata = {
  title: "Mapa de locales de Arrecifes",
  description: "Vista previa del mapa 3D con los comercios de Arrecifes que venden en ArreShop.",
};

/** Con ?local=<id> el link compartido se presenta como el local ("KruBarber en el mapa de Arrecifes"). */
export async function generateMetadata({ searchParams }: Params): Promise<Metadata> {
  const id = uno((await searchParams).local);
  if (!id) return BASE;
  const l = (await localesDelMapa()).find((x) => x.id === id);
  if (!l) return BASE;
  const title = `${l.name} en el mapa de Arrecifes`;
  const description = `${l.rubro} · ${l.address}. Tocalo en el mapa para entrar.`;
  return { title, description, openGraph: { title, description } };
}

export default async function MapaPage({ searchParams }: Params) {
  preconnect("https://tiles.openfreemap.org", { crossOrigin: "anonymous" });
  const sp = await searchParams;
  const [locales, user, teselas] = await Promise.all([localesDelMapa(), getUser(), teselasOSM()]);
  return (
    <div className="bg-superficie text-texto">
      <SiteHeader logged={!!user} solid />
      <main>
        <MapaCliente locales={locales} modo="completo" teselas={teselas} hora={uno(sp.hora)} inicial={uno(sp.local)} />
      </main>
    </div>
  );
}
