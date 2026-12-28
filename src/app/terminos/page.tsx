import { TextoLegal } from "@/components/landing/texto-legal";

export const metadata = { title: "Términos de uso" };

export default function Terminos() {
  return (
    <TextoLegal
      titulo="Términos de uso"
      partes={[
        ["Qué es ArreShop", ["ArreShop le da a cada comercio una tienda online y un panel para manejarla. Cada tienda pertenece a su comercio, que es quien vende, cobra, entrega y responde por sus productos.", "ArreShop no vende los productos ni recibe la plata de las compras: el pago va del cliente al comercio."]],
        ["Prueba y abono", ["Podés probar 14 días sin cargo y sin tarjeta. Después se paga un abono mensual fijo, según el plan. No cobramos comisión por venta. Si usás Mercado Pago, ellos cobran la suya.", "Si cambian los precios, avisamos con 30 días de anticipación. Podés dar de baja tu tienda cuando quieras, sin permanencia ni multas."]],
        ["Lo que le toca al comercio", ["Publicar precios, stock y descripciones verdaderas, cumplir con lo que vende y entregar la factura o el comprobante que corresponda.", "Respetar los derechos de quien compra, incluido el de arrepentirse dentro de los 10 días corridos.", "Usar fotos y marcas propias o con permiso, y no vender nada que la ley prohíba."]],
        ["Tiendas que incumplen", ["Podemos pausar una tienda que engañe a sus clientes, venda productos prohibidos o ponga en riesgo el servicio. Salvo urgencia, primero avisamos al comercio para que lo corrija."]],
        ["El servicio", ["Trabajamos para que las tiendas estén siempre abiertas, pero puede haber cortes por mantenimiento o por fallas de terceros. No podemos garantizar un funcionamiento sin interrupciones."]],
        ["Ley que se aplica", ["Rigen las leyes de la República Argentina. Nada de lo que dice esta página limita los derechos que la ley les da a los consumidores."]],
      ]}
    />
  );
}
