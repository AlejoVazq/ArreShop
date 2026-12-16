import { describe, expect, it } from "vitest";
import { emailHtml } from "@/lib/domain/email-html";

const mail = (text: string, name = "SIESTA") => emailHtml({ name, color: "#ff4b1f", text });

describe("diseño de los mails", () => {
  it("el enlace se vuelve botón y la firma no se repite", () => {
    const h = mail("¡Hola Ana!\n\nVer el pedido y cómo pagar: https://x.com/p/abc\n\nSIESTA");
    expect(h).toContain('href="https://x.com/p/abc"');
    expect(h).toContain("Ver el pedido y cómo pagar.");
    expect(h.match(/SIESTA/g)).toHaveLength(1);
  });
  it("lo que escribe la gente no se interpreta como HTML", () => {
    const h = mail("¡Hola <img src=x onerror=alert(1)>!", 'Lo de "Pepe" <b>');
    expect(h).not.toContain("<img");
    expect(h).not.toContain("<b>");
  });
  it("sin enlace no hay botón", () => expect(mail("Tu código es:\n\n123456")).not.toContain("<a "));
});
