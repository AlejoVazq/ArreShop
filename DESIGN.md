# DESIGN.md · ArreShop

**Mundo: Vidriera.** Elegido por el dueño el 16/12/2026 en lugar de "Plano del pueblo", que parecía papel y plantilla. Las tiendas y sus fotos son la marca; la plataforma es blanca, negra y con letra grande. El boceto está en `docs/design/direcciones-2026-12/vidriera.png`. Los tokens viven en `src/app/globals.css` y el muestrario en `/dev/ui` (solo fuera de producción).

## Color
| Token | Valor | Uso |
|---|---|---|
| superficie / fondo / relleno | #FFFFFF / #F4F4F4 / #E9E9E9 | Páginas y tarjetas / fondo del panel / botón secundario |
| texto / texto-2 | #151515 / #5A5A5A | Texto y texto secundario |
| accion / accion-fuerte / accion-suave | #E4002B / #B80023 / #FFE8EC | Rojo ArreShop: acción en portada, ingreso y alta |
| borde / borde-fuerte | #E4E4E4 / #858585 | Líneas entre filas / contorno de campos |
| ok, warn, bad (+ -soft) | ver CSS | Estados, siempre con texto |

- **Dentro de `.panel` la acción es negra.** El rojo queda solo para errores y el color lo pone el comercio con `--brand` y `--brand-contrast`.
- Portada: amarillo #FFBE0B, naranja #FF4B1F, verde #1D7A45 y violeta #5B2BD9, siempre en bloques enteros, nunca como detalle ni degradado. Son los marcos de las vidrieras.
- Las tiendas no usan esta paleta: tienen sus propios tokens `t-*` y el color de cada comercio.

## Letra
- Schibsted Grotesk en la plataforma. Títulos con `.font-display`: peso 850, espaciado -0.035em, de 40 a 96 px.
- Nada de mayúsculas espaciadas ni rótulos chicos sobre los títulos. Cuerpo de 15 a 18 px.
- Sin cifras tabulares en la plataforma: en esta letra separan el punto de los miles.
- Tiendas: Archivo, Alegreya o Encode Sans, según el estilo elegido.

## Forma
- Controles 10 px, tarjetas 14 px, vidrieras 6 px. Tarjetas blancas sobre gris, sin borde ni sombra. La sombra es solo para lo que flota.
- Botones: principal lleno, secundario gris, peligro rojo suave. Se achican un 3% al apretarlos.
- `.vidrio`: dos reflejos inclinados. Solo sobre lo que está en una vidriera.

## Composición
- Portada: abre con el armador: nombre, rubro y color arman una tienda en el celular, y eso viaja al alta. Las funciones se prueban en la página, no se enumeran. No usar grillas de ícono, título y texto, ni "el más elegido".
- Panel: la primera frase dice qué hay que hacer y el botón lleva ahí. Cinco secciones en `src/lib/admin-nav.ts`; toda página nueva va adentro de una (hay una prueba que lo controla).
- Los pedidos muestran la foto de lo comprado. El gráfico aparece solo con 3 o más días de ventas.

## Movimiento
- Tres duraciones: `--t-rapido` 160 ms para responder al toque, `--t-medio` 260 ms para lo que entra, sale o cambia de estado, `--t-largo` 520 ms para mostrar o festejar. Una curva: `--ease-out-expo`.
- Solo `transform` y `opacity`. Lo que entra también sale por el mismo lado.
- Lo que se usa muchas veces por día en el panel no se anima. El festejo (`.persiana`) aparece una sola vez, al terminar el alta.
- El contenido se ve aunque no haya animación ni JavaScript. Con movimiento reducido no hay desplazamientos.
- Una demostración avanza sola una vez y se detiene; después la maneja quien mira.
- Tiendas: el aspecto nuevo depende de `conNovedades(slug)` (atributo `data-nuevo`, `useNovedades()`). Roll Up! queda afuera hasta que su dueño lo apruebe.
