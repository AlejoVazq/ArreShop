import { contrastText } from "../color";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const URL_RE = /https?:\/\/[^\s<>"]+/;

/** Arma el mail a partir del texto: encabezado con el nombre y color de la tienda, párrafos y el primer enlace como botón. */
export function emailHtml(o: { name: string; color: string; text: string }): string {
  const color = /^#[0-9a-f]{6}$/i.test(o.color) ? o.color : "#151515";
  const url = o.text.match(URL_RE)?.[0];
  const blocks = o.text.trim().split(/\n{2,}/);
  // La firma (el nombre solo, al final) ya está en el encabezado.
  if (blocks.at(-1)?.trim() === o.name) blocks.pop();
  const body = blocks
    .map((b) => {
      const hasUrl = url !== undefined && b.includes(url);
      const text = (hasUrl ? b.replace(url, "").replace(/[ \t]+$/gm, "").trim() : b).replace(/:$/, hasUrl ? "." : ":");
      const p = text ? `<p style="margin:0 0 18px;font-size:16px;line-height:1.55;color:#151515">${esc(text).replace(/\n/g, "<br>")}</p>` : "";
      const button = hasUrl
        ? `<p style="margin:0 0 22px"><a href="${esc(url)}" style="display:inline-block;background:${color};color:${contrastText(color)};font-size:16px;font-weight:700;text-decoration:none;padding:13px 22px;border-radius:8px">Abrir</a></p>`
        : "";
      return p + button;
    })
    .join("");
  const footer = url ? `<p style="margin:20px 0 0;font-size:13px;line-height:1.5;color:#5a5a5a">¿No anda el botón? Copiá esta dirección en el navegador:<br><span style="word-break:break-all">${esc(url)}</span></p>` : "";
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;background:#f4f4f4;font-family:-apple-system,'Segoe UI',Roboto,Arial,sans-serif"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px"><tr><td style="background:${color};color:${contrastText(color)};padding:22px 26px;font-size:24px;font-weight:800;letter-spacing:-0.02em;border-radius:12px 12px 0 0">${esc(o.name)}</td></tr><tr><td style="background:#ffffff;padding:28px 26px;border-radius:0 0 12px 12px">${body}${footer}</td></tr></table></td></tr></table></body></html>`;
}
