import { ImageResponse } from "next/og";

export const alt = "ArreShop: la vidriera que no cierra nunca";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LIMA = "#c6f432";
const ASFALTO = "#14161b";

/** Trae una variante estática de Google Fonts en TTF (sin agente de navegador, Google sirve TTF). Si falla, sale con la letra por defecto. */
async function fuente(familia: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${familia}`)).text();
    const url = /src: url\((.+?)\)/.exec(css)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

/** Imagen para compartir el link: la vidriera de noche con el cartel en lima y la franja de calcos. */
export default async function Image() {
  const [rotulo, titulo, texto] = await Promise.all([
    fuente("Saira:ital,wght@1,900"),
    fuente("Saira:wght@800"),
    fuente("Hanken+Grotesk:wght@700"),
  ]);
  const fonts = [
    rotulo && { name: "Rotulo", data: rotulo, style: "italic" as const, weight: 900 as const },
    titulo && { name: "Titulo", data: titulo, style: "normal" as const, weight: 800 as const },
    texto && { name: "Texto", data: texto, style: "normal" as const, weight: 700 as const },
  ].filter(Boolean) as { name: string; data: ArrayBuffer; style: "italic" | "normal"; weight: 700 | 800 | 900 }[];

  const cartel = { fontFamily: "Rotulo", fontStyle: "italic" as const, fontWeight: 900, fontSize: 210, lineHeight: 1, letterSpacing: -6, textTransform: "uppercase" as const };

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: ASFALTO, color: "#fff", fontFamily: "Texto" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "56px 72px 0" }}>
          <div style={{ display: "flex", fontFamily: "Rotulo", fontStyle: "italic", fontWeight: 900, fontSize: 46, letterSpacing: -1 }}>
            <span>arre</span>
            <span style={{ display: "flex", position: "relative" }}>
              <span style={{ position: "absolute", left: 0, right: 0, bottom: 8, height: 10, background: LIMA }} />
              <span style={{ position: "relative" }}>shop</span>
            </span>
          </div>
          <div style={{ display: "flex", position: "relative", marginTop: 40, height: 220 }}>
            <span style={{ ...cartel, position: "absolute", left: 10, top: 11, color: "#2c313b" }}>Tu local</span>
            <span style={{ ...cartel, position: "absolute", left: 0, top: 0, color: LIMA }}>Tu local</span>
          </div>
          <div style={{ display: "flex", marginTop: 26, fontFamily: "Titulo", fontWeight: 800, fontSize: 58, letterSpacing: -1.5 }}>La vidriera que no cierra nunca</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 28, background: LIMA, color: ASFALTO, padding: "26px 72px", fontSize: 27, textTransform: "uppercase", letterSpacing: 0.5 }}>
          <span>0% de comisión</span>
          <span style={{ width: 12, height: 12, background: ASFALTO, transform: "rotate(45deg)" }} />
          <span>Cobrás directo en tu cuenta</span>
          <span style={{ width: 12, height: 12, background: ASFALTO, transform: "rotate(45deg)" }} />
          <span>Arrecifes</span>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
