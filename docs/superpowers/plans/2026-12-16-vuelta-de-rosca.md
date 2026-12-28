# Vuelta de rosca: plan de mejora de ArreShop

> **Para quien lo ejecute:** superpowers:executing-plans, entrega por entrega. Las casillas marcan el avance.

**Objetivo:** que ArreShop muestre lo que hace, cumpla lo que ofrece y quede a la par de Tiendanube, Empretienda y MiTienda en lo que usa un comercio chico.

**De dónde sale:** comparación del 16/12/2026 con esas tres plataformas. El dueño aprobó las conclusiones y pidió ejecutarlo.

**Se suma a** `2026-12-16-superplan-correo-y-rediseno.md`: absorbe B2 (pedidos), B5 (tiendas) y A1 (base de envíos). A2 a A4 siguen ahí, a la espera de las credenciales del correo.

## Reglas
- Rama `v2/p3-ventas`. Nada se corre en local: se prueba en el VPS y se publica al cerrar cada entrega.
- Migraciones solo aditivas. Montos en centavos. Textos en voseo. Celular primero (360, 390 y 1280 px).
- **Roll Up! no cambia de aspecto** hasta que el dueño lo vea: `conNovedades(slug)` en `src/lib/novedades.ts`.
- **Dominio propio:** sigue en el plan Pro y lo configura el dueño a mano. El texto lo dice: "te lo configuramos nosotros".
- No se inventan testimonios, cifras ni clientes.
- Movimiento: tres duraciones (`--t-rapido` 160 ms, `--t-medio` 260 ms, `--t-largo` 520 ms) y una curva de salida. Todo respeta `prefers-reduced-motion` y el contenido se ve aunque no haya JavaScript.

## Lo que más puede fallar
1. No hay servidor de correo en producción → la contraseña se recupera también con un enlace que genera el superadmin.
2. Foto de celular girada o con formato raro → se respeta la orientación; si no se puede leer, mensaje claro.
3. Aumento de precios aplicado dos veces o por error → vista previa y deshacer.
4. Planilla con precios "1.500,50", columnas cambiadas o filas vacías → cada fila con error se informa y no se guarda nada a medias.
5. Venta de mostrador de algo sin stock → avisa y no descuenta.

---

## Entrega 1 · Cumplir lo que se ofrece
- [x] Dominio propio: texto del plan (código y base, sin pisar precios editados) y de la pregunta frecuente.
- [x] `src/app/icon.svg`, imagen para compartir 1200×630 y datos `og:` en la portada.
- [x] Página de error 404 y de falla de la plataforma, en castellano y con salida.
- [x] Contraseña: modelo `PasswordReset` (hash, vence en 1 hora, un solo uso, cierra las sesiones abiertas), `/recuperar`, `/recuperar/[token]` y botón del superadmin para generar el enlace. Ver la contraseña al escribirla.
- [x] Fotos: `processImage(buf): Promise<Buffer>` con sharp: gira según EXIF, máximo 1600 px, WebP 82. Prueba con una foto de 3000 px girada.
- [x] Botón de arrepentimiento en el pie de cada tienda: `/[store]/arrepentimiento` con formulario, código de trámite y aviso al comercio en el panel.
- [x] Botón de WhatsApp: en celular se achica y se esconde en ficha, carrito y compra; nunca tapa el "+".
- [x] La Esquina: localidad de Arrecifes.
- [x] Correo: cualquier servidor SMTP (Resend por ahora, uno propio más adelante) con `scripts/configurar-correo.sh`; mails con el nombre y color de cada tienda. Falta que el dueño cargue la clave.

## Entrega 2 · La portada muestra el producto
- [x] Sistema de movimiento en `globals.css` y `DESIGN.md`.
- [x] **Armador:** se escribe el nombre, se elige rubro y color, y una tienda dentro de un celular se arma al momento. Los datos viajan al alta.
- [x] Panel mostrado funcionando: entra un pedido, se confirma el pago y se prepara.
- [x] Funciones con demostración (promo, talles, puntos) en lugar de seis párrafos.
- [x] Pie con términos y privacidad. Entrada de títulos y menú móvil con salida.
- [x] Alta: al terminar, "Tu tienda está abierta" con festejo, enlace y compartir.

## Entrega 3 · Tiendas
- [x] Cajón con salida animada, quitar del carrito con cierre, total que cambia con un pulso.
- [x] Pedido confirmado con festejo.
- [x] Producto sin foto: color de la tienda y nombre, sin iniciales. Portada sin manchas.
- [x] Zoom de fotos a pantalla completa.
- [x] Buscador con sugerencias y filtro por precio.
- [x] Portada por bloques: el comercio los ordena y apaga (`Store.homeBlocks Json?`).
- [x] `loading.tsx` en la lista de productos. `error.tsx` de tienda **descartado**: hacía que React redibujara la página en 1 de cada 4 cargas (error #418); queda la pantalla de error general.

## Entrega 4 · El trabajo de todos los días
- [x] Pedidos con foto de lo comprado y la acción siguiente a un toque.
- [x] Avisos flotantes al guardar.
- [x] Precios en masa: porcentaje o monto, por categoría, redondeo, vista previa y deshacer.
- [x] Importar y exportar productos en CSV.
- [x] Venta de mostrador o WhatsApp que descuenta stock.
- [x] Base de envíos A1: peso y medidas, código postal y dirección completa, seguimiento con enlace.

## Entrega 5 · Crecer
- [x] Píxel de Meta y Google Analytics por tienda, con eventos de ver, agregar y comprar.
- [x] Catálogo para Meta y Google, mapa del sitio y direcciones canónicas.
- [x] Reportes: más vendidos, ticket promedio, medios de pago y conversión; exportar ventas.
- [x] Descripción de producto con IA a partir de la foto. Necesita una clave y tiene costo: queda apagada hasta que el dueño la cargue. Falta probarla con una clave real.

## Cierre
- [x] Revisión del diff completo, capturas de celular y escritorio, y lista de lo que necesita al dueño.
