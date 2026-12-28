import { describe, expect, it } from "vitest";
import { feedXml, gtin, type FeedItem } from "@/lib/domain/feed";
import { nextStep } from "@/lib/domain/next-step";
import { asPeriod, buildReport, periodRange } from "@/lib/domain/report";
import { esPrivada } from "@/lib/medir";

const item: FeedItem = { id: "v1", group: "p1", title: "Remera & <short>", description: "", link: "https://x.ar/t/productos/r", images: ["https://x.ar/a.webp", "https://x.ar/b.webp"], inStock: true, price: 100050, comparePrice: 150000, productType: "Ropa", color: "Negro", size: null, barcode: null };

describe("catálogo para Google y Meta", () => {
  it("escapa el texto, pone la oferta y usa el nombre si falta la descripción", () => {
    const xml = feedXml({ name: "A&B", link: "https://x.ar/t" }, [item]);
    expect(xml).toContain("<g:title>Remera &amp; &lt;short&gt;</g:title>");
    expect(xml).toContain("<g:description>Remera &amp; &lt;short&gt;</g:description>");
    expect(xml).toContain("<g:price>1500.00 ARS</g:price><g:sale_price>1000.50 ARS</g:sale_price>");
    expect(xml).toContain("<g:additional_image_link>https://x.ar/b.webp");
    expect(xml).not.toContain("<g:size>");
  });
  it("saca los caracteres que rompen el XML", () => expect(feedXml({ name: "T", link: "l" }, [{ ...item, title: "Hola\u0007" }])).toContain("<g:title>Hola</g:title>"));
  it("solo manda códigos de barras reales", () => {
    expect(gtin("7790895000997")).toBe("7790895000997");
    expect(gtin("7790895000998")).toBeNull();
    expect(gtin("2001234567893")).toBeNull();
    expect(gtin("ABC")).toBeNull();
  });
});

describe("reportes", () => {
  const now = new Date("2026-12-17T15:00:00Z");
  it("7 días incluye hoy y arranca a medianoche de Argentina", () => {
    expect(periodRange(7, now).from.toISOString()).toBe("2026-12-11T03:00:00.000Z");
    expect(periodRange(7, now).prevFrom.toISOString()).toBe("2026-12-04T03:00:00.000Z");
    expect(asPeriod("7")).toBe(7);
    expect(asPeriod("9999")).toBe(30);
  });
  it("suma, compara y ordena lo más vendido", () => {
    const { from } = periodRange(7, now);
    const o = (d: string, total: number, name: string, quantity: number, channel = "ONLINE") => ({ total, createdAt: new Date(d), channel, paymentMethod: "CASH", items: [{ productId: name, name, quantity, unitPrice: total / quantity }] });
    const r = buildReport([o("2026-12-16T12:00:00Z", 1000, "A", 1), o("2026-12-15T12:00:00Z", 500, "B", 5, "COUNTER"), o("2026-12-06T12:00:00Z", 1000, "A", 1)], from);
    expect(r).toMatchObject({ total: 1500, orders: 2, average: 750, change: 50 });
    expect(r.products.map((p) => p.name)).toEqual(["B", "A"]);
    expect(r.channels[0]).toMatchObject({ key: "ONLINE", total: 1000 });
  });
});

describe("paso siguiente del pedido", () => {
  it("cambia según retire o se envíe", () => {
    expect(nextStep({ status: "PACKED", shippingType: "PICKUP" })?.status).toBe("DELIVERED");
    expect(nextStep({ status: "PACKED", shippingType: "ZONE" })?.status).toBe("SHIPPED");
    expect(nextStep({ status: "PENDING", shippingType: "ZONE" })).toBeNull();
  });
});

describe("medición", () => {
  it("no mide direcciones con un código privado", () => {
    expect(["/t/pedido/abc", "/t/carrito/r/abc", "/t/opinar/abc"].every(esPrivada)).toBe(true);
    expect(["/t", "/t/carrito", "/t/productos/pedido"].some(esPrivada)).toBe(false);
  });
});
