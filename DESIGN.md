# DESIGN.md · ArreShop

**Mundo: Rotulación.** Elegido el 18/12/2026 con impeccable (tirada `seed:0ea30256d027fbf7`), en lugar del aspecto Vidriera. La idea de la vidriera sigue: las tiendas y sus fotos son la marca. Lo que cambia es la mano: el vinilo de corte con el que se rotulan las vidrieras y las camionetas de reparto de los comercios. Nada de papel ni de plano impreso (el dueño los rechazó). Contrato de la portada: `.impeccable/surfaces/src-app-page-tsx.md`. Tokens en `src/app/globals.css`.

## Color
| Token | Valor | Uso |
|---|---|---|
| superficie / fondo / relleno | #FFFFFF / #F2F3F5 / #E6E8EC | Chapa blanca, fondo frío, botón secundario |
| texto / texto-2 | #111318 / #555A65 | Texto y texto secundario |
| asfalto / asfalto-2 / niebla | #14161B / #1F222A / #B9BEC9 | La vidriera de noche, el mapa y el pie; niebla es el texto secundario sobre asfalto |
| lima (+ fuerte, suave) | #C6F432 / #B4E021 / #F1FBD2 | **El color de la marca.** Acción principal, contorno del rotulado sobre asfalto, franjas de calcos, la sección de la camioneta, el cierre, el marcador activo del mapa, la selección de texto |
| accion (+ fuerte, suave) | #14161B / #2A2E37 / #ECEEF1 | Botones secundarios y textos de acción: asfalto |
| ok, warn, bad (+ -soft) | ver CSS | Estados, siempre con texto |

- **Tres colores de marca (18/12/2026): asfalto, blanco y lima.** Se fueron el rojo, el amarillo señal, el azul, el verde, el naranja y el violeta: tantos vinilos se veían infantiles.
- La lima **nunca es texto sobre blanco** (1,3:1). Va de relleno con letra asfalto, o como letra o contorno sobre asfalto. Sobre lima, el contorno del rotulado va blanco.
- Una acción en lima por pantalla; las demás en asfalto o con borde.
- La lima va a bloque entero (una sección, un frente, una franja, un botón), nunca como degradado ni puntito suelto.
- **Dentro de `.panel` la acción es negra**; el color lo pone cada comercio con `--brand`. Las tiendas tienen sus tokens `t-*` y no usan esta paleta.

## Letra
- **Saira** para títulos y rotulado; **Hanken Grotesk** para leer.
- **La itálica es solo del logo y del rotulado** (nombres de locales, carteles, la camioneta). Botones, planes, precios y franjas van derechos.
- `.font-display`: Saira 800, ancho normal. Títulos de 32 a 64 px.
- `.rotulo`: Saira 900 itálica al 112% de ancho, en mayúsculas, con una segunda capa desplazada en `--contorno` (pide `data-texto` con el mismo texto). Solo para nombres de locales, carteles y el 404: es el cartel, no un título común.
- Botones de la portada y el ingreso: Saira derecha. En el panel, los botones siguen en Hanken: se usan todo el día.
- Nada de mayúsculas espaciadas ni rótulos chicos sobre los títulos.

## Forma
- Controles 10 px, tarjetas 16 px, vidrieras grandes 22 px. Tarjetas blancas sobre fondo frío con una sombra mínima; la sombra grande es solo para lo que flota.
- Teclas del armador: hundidas con un filo inferior, como una tecla real.
- Vidrio: `.vidriera-vidrio` (reflejos que se corren con el puntero) y `.vidrio` en las fotos de vidriera.
- Iconos de lucide, siempre el mismo trazo. Sin flechas ni símbolos de texto como iconos.

## Composición
- Portada: vidriera de noche de borde a borde. Lo que se escribe en el armador se rotula en el vidrio, arma la tienda del celular, plotea la camioneta y vuelve en el cierre (`LocalProvider` en `src/components/landing/rotulo.tsx`). Después: cuadra de tiendas de muestra, banda de rubros, el mapa en asfalto, la camioneta sobre lima, precios con filetes (el del medio en lima), preguntas y cierre en lima.
- Precios de ejemplo siempre marcados como de ejemplo. Sin testimonios ni cifras inventadas.
- Panel: la primera frase dice qué hay que hacer y el botón lleva ahí. El nombre del local va rotulado en la barra lateral. Cinco secciones en `src/lib/admin-nav.ts`.

## Movimiento
- Tres duraciones: `--t-rapido` 160 ms, `--t-medio` 260 ms, `--t-largo` 520 ms. Una curva: `--ease-out-expo`.
- La portada tiene una sola entrada orquestada: pasada de espátula sobre el cartel (`.plotea`, clip-path), titular, calco del armador (`.calco`), luz sobre el celular (`.luz`) y franja.
- Atado al scroll con GSAP (`src/components/landing/movimiento.tsx`): la cuadra se corre de costado (en compu sin imán de scroll: el imán la devolvía al principio) y la camioneta hace el reparto por una calle, se hamaca y enciende cada parada (WhatsApp, Instagram, Google, tu panel) al pasarla.
- Armador: el taller del rotulista sobre asfalto. Rollos de vinilo con nombre que se levantan y sueltan una lengüeta, letra de la tienda (los cuatro estilos reales), y al lado el celular entero con una tienda armada con las piezas de una tienda real (anuncio, portada con foto, beneficios, novedades con precio por transferencia, botón de WhatsApp), que se recorre sola; el anuncio recibe el vinilo nuevo con espátula. El celular se inclina hacia el puntero.
- El contenido se ve sin JavaScript. Con movimiento reducido no hay desplazamientos: la camioneta queda estacionada y los carteles aparecen enteros.
- Lo que se usa muchas veces por día en el panel no se anima. El festejo (`.persiana`) aparece una sola vez, al terminar el alta.
- Tiendas: el aspecto nuevo depende de `conNovedades(slug)`. Roll Up! queda afuera hasta que su dueño lo apruebe.

## Pendiente
- Fotos nuevas con IA para las vidrieras y las tiendas de muestra (cuando haya generador de imágenes).
- `.impeccable/design.json` quedó del mundo anterior: regenerarlo con `impeccable document`.
