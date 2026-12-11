import type { Metadata } from "next";
import { preconnect } from "react-dom";
import { SiteHeader } from "@/components/landing/site-header";
import { MapaCliente } from "@/components/mapa/mapa-cliente";
import { getUser } from "@/lib/auth";
import { localesDelMapa, teselasOSM } from "@/lib/mapa";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Mapa de locales de Arrecifes",
  description: "Vista previa del mapa 3D con los comercios de Arrecifes que venden en ArreShop.",
};

export default async function MapaPage() {
  preconnect("https://tiles.openfreemap.org", { crossOrigin: "anonymous" });
  const [locales, user, teselas] = await Promise.all([localesDelMapa(), getUser(), teselasOSM()]);
  return (
    <div className="bg-papel text-tinta">
      <SiteHeader logged={!!user} solid />
      <main>
        <MapaCliente locales={locales} modo="completo" teselas={teselas} />
      </main>
    </div>
  );
}
