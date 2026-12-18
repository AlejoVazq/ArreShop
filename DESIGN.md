# DESIGN.md · ArreShop

**Mundo: Rotulación.** Elegido el 18/12/2026 con impeccable (tirada `seed:0ea30256d027fbf7`), en lugar del aspecto Vidriera. La idea de la vidriera sigue: las tiendas y sus fotos son la marca. Lo que cambia es la mano: el vinilo de corte con el que se rotulan las vidrieras y las camionetas de reparto de los comercios. Nada de papel ni de plano impreso (el dueño los rechazó). Contrato de la portada: `.impeccable/surfaces/src-app-page-tsx.md`. Tokens en `src/app/globals.css`.

## Color
| Token | Valor | Uso |
|---|---|---|
| superficie / fondo / relleno | #FFFFFF / #F2F3F5 / #E6E8EC | Chapa blanca, fondo frío, botón secundario |
| texto / texto-2 | #111318 / #555A65 | Texto y texto secundario |
| asfalto / asfalto-2 / niebla | #14161B / #1F222A / #B9BEC9 | La vidriera de noche, el mapa y el pie; niebla es el texto secundario sobre asfalto |
| accion (+ fuerte, suave) | #E4002B | Rojo tráfico: la acción y el contorno del rotulado |
| senal | #FFC600 | Amarillo señal: segunda capa de vinilo, calcos, la sección de la camioneta, la selección de texto |
| azul / verde | #0047BB / #00843D | Vinilos de carta para frentes de tiendas de muestra y filetes de planes |
| ok, warn, bad (+ -soft) | ver CSS | Estados, siempre con texto |

- Los vinilos van a bloque entero (una sección, un frente, una franja), nunca como degradado ni detalle suelto.
- **Dentro de `.panel` la acción es negra**; el color lo pone cada comercio con `--brand`. Las tiendas tienen sus tokens `t-*` y no usan esta paleta.

## Letra
- **Saira** (ancho variable, itálica) para títulos y rotulado; **Hanken Grotesk** para leer.
- `.font-display`: Saira 800, ancho normal. Títulos de 32 a 64 px.
- `.rotulo`: Saira 900 itálica al 112% de ancho, en mayúsculas, con una segunda capa desplazada en `--contorno` (pide `data-texto` con el mismo texto). Solo para nombres de locales, carteles y el 404: es el cartel, no un título común.
- Botones de la portada y el ingreso: Saira itálica. En el panel, los botones siguen en Hanken: se usan todo el día.
- Nada de mayúsculas espaciadas ni rótulos chicos sobre los títulos.

## Forma
- Controles 10 px, tarjetas 16 px, vidrieras grandes 22 px. Tarjetas blancas sobre fondo frío con una sombra mínima; la sombra grande es solo para lo que flota.
- Teclas del armador: hundidas con un filo inferior, como una tecla real.
- Vidrio: `.vidriera-vidrio` (reflejos que se corren con el puntero) y `.vidrio` en las fotos de vidriera.
- Iconos de lucide, siempre el mismo trazo. Sin flechas ni símbolos de texto como iconos.

## Composición
- Portada: vidriera de noche de borde a borde. Lo que se escribe en el armador se rotula en el vidrio, arma la tienda del celular, plotea la camioneta y vuelve en el cierre (`LocalProvider` en `src/components/landing/rotulo.tsx`). Después: cuadra de tiendas de muestra, la camioneta sobre amarillo, el mapa en asfalto, cero comisión con cuentakilómetros, precios con filetes de vinilo, preguntas y cierre rojo.
- Precios de ejemplo siempre marcados como de ejemplo. Sin testimonios ni cifras inventadas.
- Panel: la primera frase dice qué hay que hacer y el botón lleva ahí. El nombre del local va rotulado en la barra lateral. Cinco secciones en `src/lib/admin-nav.ts`.

## Movimiento
- Tres duraciones: `--t-rapido` 160 ms, `--t-medio` 260 ms, `--t-largo` 520 ms. Una curva: `--ease-out-expo`.
- La portada tiene una sola entrada orquestada: pasada de espátula sobre el cartel (`.plotea`, clip-path), titular, calco del armador (`.calco`), luz sobre el celular (`.luz`) y franja.
- Atado al scroll con GSAP (`src/components/landing/movimiento.tsx`): la cuadra se corre de costado y la camioneta cruza con las ruedas girando. Números con `Cuentakilometros`.
- El contenido se ve sin JavaScript. Con movimiento reducido no hay desplazamientos: la camioneta queda estacionada y los carteles aparecen enteros.
- Lo que se usa muchas veces por día en el panel no se anima. El festejo (`.persiana`) aparece una sola vez, al terminar el alta.
- Tiendas: el aspecto nuevo depende de `conNovedades(slug)`. Roll Up! queda afuera hasta que su dueño lo apruebe.

## Pendiente
- Fotos nuevas con IA para las vidrieras y las tiendas de muestra (cuando haya generador de imágenes).
- `.impeccable/design.json` quedó del mundo anterior: regenerarlo con `impeccable document`.
