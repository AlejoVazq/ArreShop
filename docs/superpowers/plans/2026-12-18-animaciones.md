# Más movimiento en la portada — plan (18/12/2026)

Pedido: más animaciones, algo moviéndose en un carrusel infinito y una animación del logo al cargar. Junto con esto: arreglar el cartel "TU LOCAL" (el lima con el blanco no se lee bien), pasar el 404 a asfalto y rehacer la imagen para compartir.

## Animaciones

1. **Logo al cargar** (barra de arriba): "arreshop" se plotea de izquierda a derecha (la misma pasada de espátula del rotulado) y después el filete lima debajo de "shop" se estira. Una sola vez por carga, 1,2 s en total.
2. **Franja "Lo que incluye" del armador** pasa a marquesina infinita: los calcos corren despacio hacia la izquierda, sin corte (dos copias, la segunda oculta para lectores de pantalla). Se frena al pasar el mouse.
3. **Banda de rubros** nueva entre la cuadra de tiendas y la camioneta: sobre asfalto, rubros rotulados en lima ("Ropa", "Almacén", "Ferretería"...) corriendo en sentido contrario, como el costado de un colectivo que pasa.
4. **Todo respeta "reducir movimiento"**: sin animación, el logo y las franjas quedan quietos y completos.
5. Solo `transform` y `clip-path`: nada que mueva el diseño ni tire cuadros.

## Otras cuestiones

- [x] "TU LOCAL" (portada e ingreso): letra lima con contorno asfalto claro, sin blanco al lado de la lima.
- [x] Rotulados sobre lima (cierre, frentes): contorno lima oscuro en vez de blanco; frentes blancos con contorno gris.
- [x] 404 sobre asfalto con el cartel en lima.
- [x] Imagen para compartir generada por la app (`opengraph-image.tsx`) con la paleta nueva.

## Pasos

- [x] CSS: keyframes `marquesina`, `logo-filete`, reglas de movimiento reducido.
- [x] Componente `Marquesina` reutilizable.
- [x] Logo con prop `animado`, usado en la barra de la portada.
- [x] Armador y banda de rubros.
- [x] Colores del rotulado, 404 e imagen OG.
- [x] Desplegar y revisar en Chrome.

Hecho y desplegado el 18/12/2026. Revisado en Chrome en la compu; falta mirarlo en un celular.
