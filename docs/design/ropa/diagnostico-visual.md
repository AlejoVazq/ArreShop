# SIESTA al lado de DropKings, Fresh Store y Notfancy: qué falla a la vista

Revisado el 2026-12-18 con capturas de producción (vaztech.com.ar/ropa-de-muestra, 390 px y 1440 px) contra las del relevamiento del 16/12 ([README](README.md)). Lo que funciona (talles, guías, promos, compra rápida) no se discute acá: esto es solo cómo se ve.

## La causa principal: las fotos

Las tres tiendas venden con **fotos de prendas reales**, siempre con el mismo encuadre: primero la prenda sola sobre un fondo parejo (blanco en DropKings y Fresh, beige en Notfancy) y después la prenda puesta, en la calle o en la playa. SIESTA muestra **dibujos** de remeras y buzos con un brillo falso, y además los mezcla con fotos de otro mundo: el jean en primer plano sobre azul, la campera puesta contra una pared rosa, el sweater doblado. Ninguna de las tres mezcla estilos de foto.

Ningún cambio de diseño compensa esto. Todo lo que sigue suma, pero sin fotos de prendas reales la demo sigue pareciendo la versión barata.

## Lo que falla aunque las fotos fueran buenas

| # | Dónde | SIESTA hoy | Las tres | Qué cambiar |
|---|---|---|---|---|
| 1 | Portada, primera pantalla | Fondo negro con un círculo naranja gigante y el título. Parece la portada de un programa, no de una marca de ropa | Una persona con la ropa puesta, foto de campaña a todo el ancho | Foto de campaña. Sin foto, un collage de las prendas, nunca el círculo |
| 2 | Esquinas | Fotos y tarjetas redondeadas (12 px). El estilo Urbana pedía esquinas rectas, pero la regla no alcanza a `rounded-xl` | Rectas en las tres | Rectas en fotos, galería, tarjetas, colección y etiquetas |
| 3 | Grilla de productos | Margen de 16 px y espacio entre tarjetas: la foto queda chica | DropKings: a sangre, casi sin separación. Notfancy: margen, pero la foto manda | En celular, fotos casi de borde a borde con 2 px entre columnas |
| 4 | Tarjeta | Cuatro o cinco renglones: precio, transferencia, cuotas partidas en dos, puntos de color. Tres tamaños de letra | Dos o tres renglones: nombre, precio, transferencia (DropKings) o cuotas (Notfancy) | Nombre, precio y transferencia en un renglón. Las cuotas, en la ficha y en la barra |
| 5 | Etiquetas | "2x1" negra y "−15%" naranja apiladas arriba | Un solo color para todo lo promocional, chico, abajo a la izquierda | Un solo estilo en el color de promo |
| 6 | Botón "+" | Círculo blanco grande siempre visible en celular, tapa la prenda | DropKings lo apaga; Fresh pone "COMPRAR" debajo del texto | Cuadrado chico, sin sombra, que no tape la estampa |
| 7 | Color de la marca | Naranja en la barra de anuncios, la banda de promos, las etiquetas, el logo y el círculo del hero | Un acento, usado poco: verde solo en promos (DropKings), lima solo para comprar (Notfancy) | Barra de anuncios negra. Naranja solo en promos y en el logo |
| 8 | Banda de promos | Bloque naranja a todo el ancho con "3 por $ / 62.000" partido en dos renglones | La promo vive en la barra de anuncios, en las etiquetas y en la foto de campaña | Banda angosta, negra, con la etiqueta naranja; sin renglones partidos |
| 9 | Colección | Dibujo del buzo sobre gris y texto al costado | "Everyday Basics": foto a todo el ancho con el título encima | Imagen a todo el ancho con el título encima |
| 10 | Categorías | Siete mosaicos con fondos distintos | DropKings: tres fotos grandes que se deslizan. Notfancy: miniaturas | Mosaicos 4:5 que se deslizan, con fondo parejo |
| 11 | Beneficios con íconos | Fila de tres con íconos debajo del hero, repite la barra de anuncios | No hay en ninguna | Sacarla en este estilo |
| 12 | Barras de arriba | Franja gris de "tienda de demostración" más barra naranja más encabezado: tres capas | Una barra y el encabezado | Una sola barra negra que también avisa que es demostración |
| 13 | WhatsApp flotante | Globo verde a la izquierda, tapa precios en la grilla | Ninguna lo tiene flotante | A la derecha, más chico, sin tapar precios |
| 14 | Ficha en celular | Foto con márgenes y redondeada, contador "1/2" | Foto a todo el ancho, puntos abajo | Galería a todo el ancho |
| 15 | Ficha en computadora | Una foto de 40% del ancho y miniaturas | DropKings: dos tercios de galería con todas las fotos a la vista | Galería en dos columnas, datos fijos al costado |
| 16 | Botones de compra | Cantidad, "Elegí un talle" y "Comprar ahora" del mismo peso | Un solo botón negro, con el precio adentro | Un botón principal con el precio; "Comprar ahora" más liviano |
| 17 | Página de categoría | Título, "Ordenar", fila de categorías, "Filtros": cuatro franjas antes del primer producto | Título y una fila "Filtrar · Ordenar" | Título y una fila con Filtrar y Ordenar |
| 18 | Pie | Gris claro, igual que el de cualquier tienda | DropKings: azul de marca, es un momento de la marca | Negro, con el nombre de la marca grande |

## Lo que ya está bien y se mantiene

- Logo SIESTA con el reloj en la O y la voz de la marca ("Abrimos cuando baja el sol").
- Letra Archivo ancha en títulos, fotos 4:5, precios en cifras tabulares.
- Barra fija de compra en celular con talles, tachado de talles agotados, "Elegí un talle" sin talle preseleccionado, guía de talles en ventana.
- Precio con transferencia y cuotas a la vista en la ficha.

## Alcance

Los cambios van en el estilo **Urbana**, así que alcanzan a SIESTA y a cualquier tienda de ropa nueva. Moderna, Clásica y Amigable (vivero, growshop, Roll Up!, La Esquina) no cambian.
