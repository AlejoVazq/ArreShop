# Paleta lima — plan (18/12/2026)

Pedido: quedarse con la estética Rotulación (vidriera de noche, rotulado, camioneta, mapa, odómetro) y cambiar solo la paleta a tres colores alrededor del lima, para que se vea más profesional y menos infantil.

## Paleta

| Rol | Color | Uso |
|---|---|---|
| Asfalto | #14161B (+ #1F222A, grises de texto) | fondos de noche, texto, botones secundarios, panel |
| Blanco | #FFFFFF / #F2F3F5 | superficies y lectura |
| Lima | #C6F432 (hover #B4E021) | acción principal, franjas, contorno del rotulado, estado destacado |

Reglas: la lima nunca es texto sobre blanco (solo relleno con letra asfalto, o texto/contorno sobre asfalto). Los estados del panel (ok, aviso, error) siguen como colores funcionales con texto. Los colores de cada comercio siguen libres.

## Pasos

- [x] Tokens: sale amarillo señal, azul, verde y rojo; entra `lima`. `accion` pasa a asfalto (los textos `text-accion` siguen legibles) y el panel queda igual.
- [x] Portada: CTA principales en lima; franja de calcos, sección de la camioneta, calculadora, preguntas y cierre en lima; frentes de las vidrieras en lima/blanco con rotulado asfalto; filetes de precios sin colores sueltos.
- [x] Rotulado: contorno lima sobre asfalto, blanco sobre lima.
- [x] Logo: "shop" con filete lima debajo sobre claro; en lima sobre oscuro.
- [x] Menos itálica: queda solo en el logo y en el rotulado de nombres; botones, planes, precios y franjas van derechos.
- [x] Mapa: marcador activo/hover en lima con letra asfalto.
- [x] Foco visible en lima sobre fondos oscuros.
- [x] Ingreso, 404, correo y DESIGN.md.
- [x] Desplegar en el VPS y revisar en Chrome en la compu (falta mirarlo en un celular).

Hecho y desplegado el 18/12/2026 (94615ae, 78fdfa5). Revisado en Chrome: portada, panel y 404.
Pendiente: rehacer `src/app/opengraph-image.png` (la imagen para compartir todavía es roja).
