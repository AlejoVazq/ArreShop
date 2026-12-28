import { TextoLegal } from "@/components/landing/texto-legal";

export const metadata = { title: "Privacidad" };

export default function Privacidad() {
  return (
    <TextoLegal
      titulo="Qué hacemos con tus datos"
      partes={[
        ["Si comprás en una tienda", ["Guardamos lo que escribís para comprar: nombre, email, teléfono y dirección de entrega, junto con el detalle del pedido. Los ve el comercio al que le compraste, para cobrarte, entregarte y contestarte.", "Si dejás una compra por la mitad, o pedís que te avisen cuando vuelva un producto, el comercio puede mandarte un mail por eso."]],
        ["Si tenés una tienda", ["Guardamos tu nombre, tu email y los datos que cargás de tu comercio. De tu contraseña guardamos solo una huella: no podemos leerla."]],
        ["Con quién se comparten", ["No vendemos datos. Los reciben solamente los servicios que hacen falta para funcionar: el que envía los mails, el correo que lleva el paquete si la tienda lo usa, y Mercado Pago si elegís pagar por ahí.", "El mapa de locales se carga desde un servicio externo, que recibe la dirección de internet de quien lo mira."]],
        ["Cookies", ["Usamos las necesarias para que la sesión quede abierta y para recordar tu carrito. También contamos las visitas de cada tienda.", "Algunas tiendas usan Google Analytics o el píxel de Meta para saber qué publicidad les trae ventas. En esas tiendas, Google y Meta reciben qué páginas y productos mirás y qué comprás, junto con sus propias cookies. No les mandamos tu nombre, tu teléfono ni tu email."]],
        ["Tus derechos", ["Podés pedir que te mostremos, corrijamos o borremos tus datos. Si son de una compra, pedíselo al comercio; si son de tu cuenta, a nosotros.", "La Agencia de Acceso a la Información Pública es la autoridad que controla la Ley 25.326 y recibe los reclamos sobre datos personales."]],
      ]}
    />
  );
}
