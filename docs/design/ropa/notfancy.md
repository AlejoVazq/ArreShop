# NOTFANCY (www.notfancy.com.ar): informe de la tienda

Relevado el 16/12/2026. Leyenda: **[C]** comprobado (HTML o captura), **[S]** suposición mía. Sin marca = comprobado.

Método: HTML de portada, categorías, páginas informativas y las **135 fichas del sitemap**; capturas con navegador sin ventana a 1280 px y 390 px (user agent de iPhone). Chrome no está instalado en la máquina: usé el Chromium de Playwright, con perfil propio. Las capturas están en `notfancy/cap/`.

## 1. Resumen
- Marca propia de ropa urbana: remeras, chombas, "casacas" futboleras, shorts, bermudas, jeans, "lompas" (pantalones), buzos, camperas, cinturones, morrales y hasta un cenicero.
- Público: jóvenes de CABA/GBA con estética urbana y calce oversize/baggy. Los modelos son él y ella con las mismas prendas; el sitio no separa hombre/mujer. [C] La edad del público es [S].
- Historia (Quiénes Somos): revendían desde 2017; "El 2021 fue el momento de reinventarse: el nacimiento de Notfan".
- Qué la distingue:
  1. **Venta por "drops" limitados**, sin reposición: banner "Productos limitados. No hacemos restock de nuestras prendas de diseño." Hay piezas numeradas: "LIMITADO A 25 UNIDADES", "SOLO 50 UNIDADES", "LIMITADA A 60 UNIDADES", "Solo 42 unidades".
  2. **Voz propia** en todos los textos.
  3. **Fotos de producto uniformes** sobre beige, que sobre fondo negro ordenan toda la grilla.
  4. **Datos de calce serios**: medidas por talle en 103 de 135 fichas como texto, más una tabla en imagen para otras remeras, y cuánto mide el modelo y qué talle usa en 124 de 135.
  5. Local a la calle en Liniers con buena imagen.

## 2. Identidad visual
**Paleta** (variables CSS del tema):

| Uso | Color |
|---|---|
| Fondo general y encabezado | `#000000` |
| Texto principal y títulos | `#CEC0B3` (beige; casi el mismo tono que el fondo de las fotos) |
| Texto del encabezado | `#DAD8D2` |
| Botón principal | `#C6D51E` (lima) con texto `#333333` |
| Barra de anuncios | `#8A8A8A` con texto blanco |
| Pie | `#3F3D38` con texto blanco |
| Aviso de poco stock | `#D27611` |
| Éxito / error | `#4BB98C` / `#DD7774` |

El lima aparece casi sólo en la acción de compra y en la pestaña activa: por eso el botón salta.

**Tipografías**: títulos *Archivo Black*; textos *Work Sans* 400/700 (Google Fonts). Los banners llevan el texto quemado en la imagen con una tercera letra irregular tipo recorte. Medidas en PC: nombre en ficha 28 px, precio en ficha 33 px, descripción 16 px, botón 16 px, nombre en tarjeta 14 px, precio en tarjeta 16 px negrita. Radio base 8 px.

**Logo**: dos versiones conviviendo: en el encabezado, "Notfancy" ondulado y calado, blanco sobre negro; en el banner y la fachada, "notfancy" ancho, itálico y pesado. Símbolo: cruz de malta.

**Fotos**:
- Primera foto siempre igual: prenda sola recortada, centrada, fondo beige liso, sombra dura. Proporción **3:4** (206×275 en grilla; 589×786 en ficha PC).
- Después: detalle de cuello o estampa, modelo con flash en interior/noche/atardecer, prenda en el piso. Promedio **6,1 fotos** por producto (3 a 10).
- Banners: fotos oscurecidas, nocturnas, con flash.

**Densidad**: baja; mucho negro, 4 columnas en PC, pocos textos en la tarjeta.

**Tono**: lunfardo y humor. Ejemplos literales:
- "justo antes del punto de infleccion 'cuándo mierda me pongo eso'".
- "pudiendolo vestir en la comunion de tu primita, o en el baile mas oscuro de la city".
- "Solo para valientes." (Bermuda SSerpent) · "Fumar hace mal." (Cenicer0) · "Entra mas de lo que parece." (morral).
- Remera notKIDS: "No apta para niños."
- "No necesitas nada mas que un lompa bien ancho."
- Nombres con puntuación rara: "Bestsellers,,", "Nuestras prendas;", "Lompa STRIPE$", "Casaca 77*", "Remera lace+++ gris".

## 3. Estructura
- **Barra de anuncios** deslizante, en todas las páginas: "3 Cuotas Sin Interés - Envío Gratis A Partir De $170.000 - 10% De Desc Con Transfe -". **Confirmada**.
- **Encabezado PC**: logo, buscador ancho "¿Qué estás buscando?", "Entrá / Registráte", "Carrito (0) $0,00". Segunda fila: CATEGORÍAS (desplegable), INICIO, PRODUCTOS, CONTACTO, OPCIONES PARA COMPRAR, QUIÉNES SOMOS. Queda fijo al bajar.
- **Categorías** (8, sin subcategorías, confirmadas): 1 poco de todo, Remeras, Shorts, Lompas, Buzos, Ofertas (URL `/notfanmonday/`, heredada de una promo), Abrigos, Accesorios. El desplegable es una lista simple en 4 columnas, sin fotos.
- **No hay colecciones por drop**: "CROWNLESS + GRAPHIC T'S" se anuncia en el banner y no tiene página propia.
- **Buscador**: sugerencias al escribir: 6 productos con foto, nombre con el término resaltado y precio, más "Ver todos los resultados". Resultados con filtros y orden "Relevancia" ("Mostrando 64 resultados para 'remera'"). Sin resultados: "No encontramos nada para 'zzzz' / Escribilo de otra forma y volvé a intentar. / O quizás te interesen los siguientes productos." y un carrusel de destacados.
- **Pie**: Instagram, mail, dirección, 5 enlaces, newsletter (Email + Enviar), Defensa del consumidor, Botón de arrepentimiento, "creado con tiendanube", copyright con CUIT. No hay logos de medios de pago ni de envío.
- **Menú celular**: panel a pantalla completa con Inicio, Productos (abre subnivel), Contacto, Opciones para comprar, Quiénes somos y "Mi cuenta" abajo. Además, tira horizontal de categorías siempre visible bajo el buscador.
- Detalle técnico: la tienda publica `/agents.md` y datos estructurados de producto para buscadores.

## 4. Portada, en orden
1. **Barra de anuncios**: las tres condiciones comerciales antes que nada.
2. **Encabezado** fijo.
3. **Carrusel de 6 banners** (con versión vertical propia para celular): (1) "notfancy"; (2) "Nuevo drop; Prendas CROWNLESS + GRAPHIC T´S // 19 items."; (3) "3 cuotas sin interés. Descuentos; 10%off en transferencia - 15%off en efectivo."; (4) "Nuestras remeras. Diseños propios y limitados. Algodón pesado de alta calidad."; (5) "Envíos a todo el país. Con el número de seguimiento podrás rastrear el pedido desde tu celular."; (6) "Productos limitados. No hacemos restock de nuestras prendas de diseño." Mezcla marca, novedad, pago, calidad, envío y escasez. Ninguno tiene botón.
4. **"Bestsellers,,"**: carrusel de unos 17 productos (4 a la vista en PC, 2 en celular). Confirmado.
5. **Categorías con foto**: 6 miniaturas cuadradas (1 poco de todo, Remeras, Shorts, Accesorios, Lompas, Buzos). Faltan Ofertas y Abrigos. El nombre sale dos veces: en la foto y al lado.
6. **"Nuestras prendas;"**: "Todos nuestros items son pensados y diseñados por nosotros. No importa cuando leas esto estamos x sacar un nuevo drop: conjunto de prendas creadas para este preciso momento del año y este exacto momento de la vida."
7. **Video** de YouTube, estética de cámara casera nocturna; da clima, no muestra producto. En la captura arranca solo; antes de cargar es un rectángulo beige vacío.
8. **"Ofertas"**: carrusel de unos 17 (5 a la vista en PC) con tachado y % OFF. Confirmado.
9. **"Nuestro local"**: 3 fotos. "Miércoles a sábado 16 a 20hs / Av. Emilio Castro 5735, Liniers CABA", fachada de noche e interior. En PC van apiladas y ocupan 3.525 px de los 7.095 de la página: la mitad. En celular es carrusel.
10. **Franja de 4 beneficios**: "Despachos en menos de 48hs – Mediante correo argentino a todo el pais", "3 cuotas sin interes con todas las tarjetas de crédito", "10% de descuento pagando con transferencia", "15% de descuento pagando en efectivo en nuestro local." Confirmada.
11. **Pie**.

## 5. Tarjeta de producto
- Muestra: foto 3:4, nombre, precio, "3 x $12.666,67 sin interés". En rebaja: precio viejo tachado, precio nuevo y "14% OFF".
- Etiquetas: "SIN STOCK" arriba a la izquierda. El código tiene "Gratis" (envío) pero no lo vi visible.
- **No muestra** talles, precio con transferencia, "nuevo", "últimas unidades" ni colores.
- **No hay segunda foto al pasar el mouse**: cada tarjeta tiene una sola imagen y la captura con el mouse encima no cambia.
- **No hay compra rápida** en la grilla.
- Agotados: siguen en la grilla con la etiqueta, precio y cuotas a la vista, mezclados con el resto.

## 6. Categoría
- PC: columna izquierda de filtros y **4 columnas**. Celular: **2 columnas**, con contador ("59 productos") y barra "Filtrar | Ordenar por".
- Filtros: sólo **Talle** (S, M, L, XL; en Accesorios 1, 2, 3) y **Precio** (desde/hasta, con mínimo y máximo reales de sugerencia). No hay color, tela, calce ni "sólo con stock".
- Al filtrar aparece "Filtro aplicado: M ×" y "Borrar filtros"; la URL queda `?Talle=M`, compartible.
- **Falla**: los contadores no miran stock. Remeras dice S (59), M (59), L (59), XL (59), aunque 17 de las 59 están agotadas. Con el filtro M, la "Remera notfan R." pasa a decir "SIN STOCK" (sólo le queda S): la etiqueta se adapta al talle, pero no la saca.
- Orden: Precio menor a mayor / mayor a menor, A-Z, Z-A, Más nuevo al más viejo, Más viejo al más nuevo, Más vendidos, Destacado (por defecto).
- Carga: de a 12, sola al bajar (12, 24, 36, 48, 59). Existe un "Mostrar más productos" oculto. En celular, igual.
- Sin texto ni banner de categoría.

## 7. Ficha de producto
Recorrí 6 a fondo: Remera renaissance crema, Jean RAW negro, Buzo losin behavior, Pack 3 rem basik, Cinturón cruz bordó (agotado) y Casaca Argentina (agotada). Más PRENDA PERDIDA.

Orden de la columna de compra en PC:
1. Ruta (siempre "Inicio > 1 poco de todo > …": no lleva a la categoría real).
2. "**+50 vendidos**": va en escalones de 10; el más alto es +180.
3. Nombre y precio. En rebaja, además, "**Ahorrás: $15.001,00**".
4. Pastilla clara con brillo: "10% de descuento pagando en transferencia." No dice el monto final.
5. "3 cuotas sin interés de $33.333,33".
6. "15% de descuento pagando con Efectivo (SOLO RETIROS EN EL LOCAL)".
7. "Ver más detalles": ventana "Medios de pago" con totales calculados.
8. "Envío gratis superando los $170.000,00".
9. **Talle**: botones chicos (34×29 px). Viene uno **preseleccionado** (el primero con stock). Sin stock: tachados y apagados, se pueden mirar.
10. "¡Solo quedan 3 en stock!" en naranja. Lo vi con 3 unidades; no con 8 o más. El umbral exacto no lo comprobé.
11. Cantidad − 1 + y botón lima "**Agregar al carrito**" (293×46 px). Agotado: "Sin stock", deshabilitado.
12. "Compra protegida – Tus datos cuidados durante toda la compra." y "Cambios – Tenes hasta 15 dias desde quelo recibis para hacer el cambio de la prenda."
13. Recuadro: "⚠ **Comprando ahora tu pedido se despacha Viernes, 18 dic**" (miré un miércoles). Coincide con los despachos de lunes, miércoles y viernes. También sale en productos agotados, donde no tiene sentido.
14. **"vestilo con alguna de estas:"**: 3 prendas con foto, precio, selector de talle y "Agregar". De 15 fichas que abrí con el navegador, **sólo apareció en Jean RAW negro**: es una carga manual por producto [S].

Debajo: descripción, medidas, compartir (Facebook, X, Pinterest; en celular también WhatsApp), reseñas y "Productos similares".

- **Galería**: miniaturas verticales a la izquierda en PC, horizontales en celular. Al tocar, se abre la foto ampliada a pantalla completa.
- **Video de producto**: no vi en las fichas revisadas.
- **Color**: no es variante. Cada color es un producto aparte y la ficha no enlaza a los otros colores.
- **Calculador de envío en la ficha**: no está; sólo existe en el carrito.
- **Descripción**: fórmula fija: tela y gramaje, técnica de estampa o bordado, calce, remate con humor, "X mide 1.74 y usa un S", medidas por talle. Telas: algodón 16/1, 20/1 y 24/1 (es título de hilado, no g/m²), denim y gabardina 8oz, friza peinada, piqué, ripstop, dryfit, waffle, chenille. Técnicas: serigrafía, DTG, bordado, sublimado.
- **No hay cuidados de lavado** en ninguna descripción, ni composición exacta, ni origen.
- **Reseñas**: bloque "Lo que dicen nuestros clientes", "0 reseñas", "Todavía no hay reseñas" en las revisadas. Está mal integrado: título casi invisible sobre negro y un recuadro blanco gigante.
- **Agotado**: no ofrece "avisame cuando vuelva".

Medios de pago (Jean de $74.000): efectivo $62.900; transferencia $66.600; Mercado Pago 1 y 3 cuotas sin interés (Visa, Amex, Mastercard, Naranja X, Tarjeta Shopping, Argencard, Cabal, Diners); con interés, 6 cuotas $98.383, 9 $109.446, 12 $119.510, 24 $177.600 (cambia según tarjeta).

## 8. Guía de talles
**No hay página ni botón de guía de talles.** Las medidas están en la descripción: texto en la mayoría e imagen en otras. No hay talles en números: todo S, M, L y XL, también jeans. Medidas en **cm, de la prenda apoyada** [S: la tienda no lo aclara; "ancho de sisa" figura como pecho en varias y la imagen lo dibuja de lado a lado].

### 8.1 Imagen "tabla medidas-2": remera oversize (21 productos)
Dibujo de la remera con las tres medidas marcadas en rojo. La usan: pack, las basik crema/gris/negra, crownless, losin, lace, renaissance, notfan R., SSerpent, 2cross, mixed verde, cross negra y quadrille.

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 68 | 70 | 72 | 74 |
| Ancho sisa | 60 | 62 | 65 | 67 |
| Largo de manga | 23 | 24 | 25 | 26 |

### 8.2 Imagen "tabla medidas-1": qué talle me va, por altura y peso (27 productos)
Gráfico de zonas. Leído de la imagen; los bordes caen entre marcas, son aproximados:

| Talle | Altura hasta | Peso hasta |
|---|---|---|
| S | ~1,65 m | ~67 kg |
| M | ~1,75 m | ~80 kg |
| L | ~1,85 m | ~87 kg |
| XL | más | más |

Manda el dato más grande de los dos. Texto: "ACLARACIÓN: las medidas son un estimado de lo que consideramos el talle correcto, depende el gusto de cada uno que tan suelto se quiera usar. Tener en cuenta que la moldería es oversize."

### 8.3 Tablas en texto, agrupadas (todas las fichas que las tienen)
"32/46" en prendas con elástico = cintura sin estirar / estirada. "40/42" en bermudas = rango tal como lo publica la tienda.

**T1. Bermuda gamuza neg.; Bermuda white camo; Bermuda SSerpent**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 56 | 58 | 60 | 62 |
| Cintura | 40/42 | 42/44 | 44/46 | 46/48 |
| Ancho pierna | 32 | 33 | 34 | 36 |

**T2. Bermuda Jean cross bordo wash.; Bermuda Jean cross gris wash.**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 52 | 54 | 56 | 58 |
| Cintura | 40/42 | 42/44 | 44/46 | 46/48 |
| Ancho pierna | 31 | 32 | 34 | 36 |

**T3. Bermuda jean washid**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 54 | 56 | 58 | 60 |
| Cintura | 40 | 42 | 44 | 46 |
| Ancho pierna | 29 | 30 | 31 | 32 |

**T4. Bermuda ntfn2 camo; Bermuda ntfn2 negra**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 56 | 58 | 60 | 60 |
| Cintura | 42 | 44 | 46 | 48 |
| Ancho pierna | 32 | 33 | 34 | 36 |

**T5. Bermuda starboy negra; Bermuda starboy crudo**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 56 | 58 | 60 | 62 |
| Cintura | 36/42 | 38/44 | 40/46 | 42/48 |
| Ancho pierna | 36 | 37 | 38 | 39 |

**T6. Buzo crossing bordó; Buzo metal dots; Buzo DRMTEAM gris; Buzo DRMTEAM negro.; Buzo quad//2cross; Buzo triplexBLACK.; Sweater CHENILLE negro.**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 70 | 72 | 74 | 76 |
| Ancho sisa | 64 | 66 | 68 | 70 |
| Largo manga | 59 | 60 | 61 | 62 |

**T7. Buzo losin behavior**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 72 | 74 | 76 | 78 |
| Ancho sisa | 62 | 64 | 66 | 68 |
| Largo manga | 52 | 64 | 65 | 66 |

**T8. Buzo main washed; Zip hoodie ellipsis; Zip hoodie pinky; Zip hoodie 8th PROPERTY; Zip hoodie quadrille**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 66 | 68 | 70 | 72 |
| Ancho sisa | 64 | 66 | 68 | 70 |
| Largo manga | 59 | 60 | 61 | 62 |

**T9. Camisa blackie//quadrille; Camisa quadrille\* simp.; Campera 5735. (antilagrimas)**

| | M | L | XL |
|---|---|---|---|
| Largo | 65 | 68 | 71 |
| Ancho sisa | 57 | 60 | 63 |
| Largo manga | 60 | 61 | 62 |

**T10. Camisa MAINquadrille.; Chomba cross gris topo; Chomba cross negra**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 65 | 68 | 70 | 72 |
| Ancho sisa | 58 | 60 | 62 | 64 |
| Largo manga | 63 | 65 | 66 | 67 |

**T11. Campera black carpenter; Campera blackTEDDY**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 70 | 72 | 74 | 76 |
| Ancho sisa | 60 | 62 | 64 | 66 |
| Largo manga | 59 | 60 | 61 | 62 |

**T12. Campera DENIM set.**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 63 | 65 | 68 | 70 |
| Ancho sisa | 60 | 62 | 65 | 67 |
| Largo manga | 59 | 60 | 61 | 62 |

**T13. Casaca 77\* barroco blanca; Casaca 77\* negra.**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 68 | 70 | 72 | 74 |
| Ancho sisa | 62 | 64 | 66 | 68 |

**T14. Casaca Argentina; Casaca NTFN /Especial item/**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 72 | 74 | 76 | 77 |
| Ancho sisa | 63 | 65 | 66 | 68 |

**T15. Casaca enkaje //special edition/**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 66 | 68 | 70 | 72 |
| Ancho sisa | 56 | 58 | 60 | 62 |

**T16. Casaca Japan.; Casaca Morocco**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 74 | 75 | 76 | 77 |
| Ancho sisa | 63 | 65 | 66 | 68 |

**T17. Chomba basik blanca; Chomba basik negra; Chomba crownless blanca; Chomba crownless negra; Chomba crownless roja /SPECIAL ITEM/; Remera PROPERTY\*\*\***

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 64 | 66 | 68 | 70 |
| Ancho sisa | 56 | 58 | 60 | 62 |

**T18. Chomba gris melange.; Chomba negra.; Remera s/mangas cross crema.; Remera s/mangas cross negra.; Remera s/mangas spliff crema**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 68 | 70 | 72 | 74 |
| Ancho sisa | 60 | 62 | 64 | 66 |

**T19. El short - Azul.; El short - Bordó.; El short - Negro.; Short 5735.; Short also-ntfn melange; Short also-ntfn negro; Short shield 06.**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 48 | 50 | 52 | 54 |
| Cintura | 32/46 | 34/48 | 36/50 | 37/52 |
| Ancho pierna | 32 | 34 | 36 | 38 |

**T20. Jean DENIM set.; Jean metallurgy; Jean navy normal; Jean navy SPECIAL EDITION.**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 100 | 102 | 104 | 106 |
| Cintura | 42 | 44 | 46 | 48 |
| Ancho pierna | 32 | 33 | 34 | 35 |

**T21. JEAN first of ALL. 2222**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 98 | 100 | 102 | 104 |
| Cintura | 42 | 44 | 46 | 48 |
| Ancho pierna | 32 | 33 | 34 | 35 |

**T22. Jean RAW negro.; Lompa black carpenter; Lompa blackie stuff; Lompa camo carpenter; Lompa snakeskin stuff; Lompa STRIPE$ beige.; Lompa STRIPE$ gris oscuro.; Lompa STRIPE$ negro.**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 104 | 106 | 108 | 110 |
| Cintura | 42 | 44 | 46 | 48 |
| Ancho pierna | 32 | 33 | 34 | 35 |

**T23. Jogging DRMTEAM gris; Jogging DRMTEAM negro.; Jogging ellipsis; Jogging 8th PROPERTY; Lompa corderoy negro.**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 96 | 98 | 100 | 102 |
| Cintura | 32/46 | 34/48 | 36/50 | 39/52 |
| Ancho pierna | 30 | 31 | 32 | 33 |

**T24. Lompa FullOfThorns crema,**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 96 | 98 | 100 | 102 |
| Cintura | 33/46 | 35/48 | 38/50 | 40/52 |
| Ancho pierna | 33 | 34 | 35 | 36 |

**T25. Lompa sastro beige**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 198 | 100 | 102 | 104 |
| Cintura | 36/52 | 38/54 | 40/56 | 42/58 |
| Ancho pierna | 32 | 33 | 34 | 35 |

**T26. Musculosa starboy; Musculosa yelloW**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 70 | 72 | 74 | 76 |
| Ancho sisa | 60 | 62 | 64 | 66 |

**T27. POLAR metallurgy**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 71 | 73 | 75 | 77 |
| Ancho sisa | 62 | 64 | 66 | 68 |
| Largo manga | 58 | 59 | 60 | 62 |

**T28. Remera 2cross slim fit neg.; Remera also-ntfn blanca slim fit; Remera also-ntfn negra slim fit; Remera bsik blanca slim fit; Remera bsik negra slim fit; Remera fukin angels slim fit; Remera noi7 slim fit blanca; Remera noi7 slim fit grisverde**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 66 | 68 | 70 | 72 |
| Ancho sisa | 50 | 52 | 54 | 56 |

**T29. Remera basik. (blanca); Remera stonewashed choko**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 68 | 70 | 72 | 74 |
| Ancho sisa | 60 | 62 | 65 | 67 |

**T30. Remera m. larga church bordó.; Remera m. larga church gris humo**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 68 | 70 | 72 | 74 |
| Ancho sisa | 60 | 62 | 64 | 67 |

**T31. Remera m. larga PROPERTY.; Remera shi\*\*y copyright c/bordó.; Remera shi\*\*y copyright //special edition/**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 64 | 66 | 68 | 70 |
| Ancho sisa | 56 | 58 | 60 | 62 |
| Largo manga | 58 | 59 | 60 | 61 |

**T32. Remera mixed negra washed**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 67 | 69 | 72 | 74 |
| Ancho sisa | 58 | 60 | 62 | 64 |

**T33. Remera shi\*\*y copyright c/azul.**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 66 | 68 | 70 | 72 |
| Ancho sisa | 56 | 58 | 60 | 62 |
| Largo manga | 58 | 59 | 60 | 61 |

**T34. Short beige LACE; Short black-camo; Short grismix**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 48 | 50 | 52 | 54 |
| Cintura | 34/48 | 36/50 | 38/52 | 40/54 |
| Ancho pierna | 34 | 35 | 36 | 37 |

**T35. Short crownless gris melange; Short crownless negro**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 48 | 50 | 52 | 54 |
| Cintura | 32/46 | 34/48 | 36/50 | 38/52 |
| Ancho pierna | 34 | 35 | 36 | 37 |

**T36. Short marmol; cream.**

| | S | M | L | XL |
|---|---|---|---|---|
| Largo | 48 | 50 | 52 | 54 |
| Cintura | 32/46 | 34/48 | 36/50 | 37/52 |
| Ancho pierna | 32 | 33 | 34 | 35 |

### 8.4 Cinturones y otros
- Cruz bordó: talle único, 106 a 110 cm (pantalón 42 a 46).
- Gamuza neg: T1 95 cm (pantalón 40 a 42), T2 105 cm (44 a 46), T3 120 cm (46 a 48).
- Rialcow: T1 104 a 106 cm (40 a 46), T2 116 a 120 cm (44 a 50). Pase de 40 mm.
- Snakeskin: T1 95 cm (40 a 44), T2 105 cm (44 a 48).
- Morrales: correa hasta "1.10mts". Cenicero: 10×10 cm.
- Sin medidas: Bermuda carpenter gris topo y Remera notKIDS.

### 8.5 Errores de carga encontrados
- Lompa sastro beige, S: "largo 198cm" (por la progresión sería 98).
- Buzo losin behavior, S: manga 52 cuando M es 64 (parece 62 o 63) [S].
- Varios buzos: "ancho de sisa 68m" (metros).
- Bermudas ntfn2: L y XL con el mismo largo (60).
- Campera 5735 y dos camisas comparten la misma tabla, que arranca en M; pero las camisas sí se venden en S (Camisa blackie tiene 4 unidades en S, sin medidas publicadas).
- Las remeras manga larga church, PROPERTY y shi**y sólo agregan la imagen de altura/peso, junto a su tabla en texto.

Conclusión: la tabla escrita a mano en cada ficha se copia y se rompe. Conviene una **tabla por moldería, reutilizable y con campos**.

## 9. Promociones
- **Cuotas**: 3 sin interés con todas las tarjetas de crédito (Mercado Pago), sin mínimo visible.
- **Transferencia**: 10% sobre el producto, sin envío.
- **Efectivo**: 15%, sólo retirando en el local. La ventana de pagos aplica el descuento "al elegir el medio de pago".
- **Envío gratis**: superando $170.000. Son unas 4 a 5 remeras de $38.000: exige subir bastante el pedido.
- **Ofertas**: 48 productos en la categoría, 47 con rebaja (la excepción es Remera noi7 blanca, a precio lleno). Rebajas del 11% al 57%. Hay una rebaja fuera de la categoría: Bermuda carpenter gris topo.
- **Pack 3 rem basik**: **un producto único de $100.000** con las 3 remeras (negra, gris y crema, vistas en las fotos). Sueltas valen $38.000 × 3 = $114.000: ahorra $14.000, el 12%. La ficha **no dice el ahorro**. Se elige **un solo talle para las tres** y no se eligen colores. Stock propio (3, 4, 2 y 4 unidades) [S: no sabemos si descuenta de las sueltas].
- **Cupones**: el carrito contempla "Descuento del cupón"; no vi ninguno publicado. La etiqueta "¡Descuento exclusivo!" está en el código, sin uso visible.
- **Guiño**: "PRENDA PERDIDA", $100 contra $100.000.000.000 tachados, fuera de las categorías: "Si fuiste el primero en llegar aca, te llegaste el premio gordo. Del segundo nadie se acuerda". Stock 0. Es un huevo de pascua que premia a quien explora.
- Precios de rebaja terminados en 999; los de lista, redondos.

## 10. Carrito y compra
- Panel lateral (PC) o a pantalla completa (celular) y página `/comprar/`. Vacío: "El carrito de compras está vacío."
- **No cargué productos** (revisión de sólo lectura), así que el carrito lleno **no lo vi**. La plantilla del HTML trae: barra "¡Estás a $X de tener envío gratis!" y "¡Genial! Tenés envío gratis"; calculador por código postal con "No sé mi código postal"; subtotal sin envío, descuentos, cupón, total, cuotas; "Ver más productos"; "¡Uy! No tenemos más stock de este producto…"; aviso "¡Agregado al carrito!" con "Ver carrito".
- Medios de pago visibles: efectivo en el local, transferencia/depósito, Mercado Pago (crédito, débito, efectivo).
- Envíos: motomensajería (CABA/GBA) y Correo Argentino a sucursal o domicilio; retiro en el local. **Costos: no los vi** (hay que cargar un producto y un código postal).
- El checkout no se abrió.

## 11. Confianza e información
- **Opciones para comprar** (única página de ayuda): "Despachamos pedidos todos los lunes, miércoles y viernes." Motomensajería CABA/GBA, "entrega el mismo dia por la tarde despues de las 16hs". Correo Argentino al resto: "Recomendamos a sucursal, que es mas rápido y barato"; 5 días hábiles para retirar; a domicilio "hace un solo intento de entrega". Despacho "dentro de las 48hs habiles", seguimiento por mail. Entrega: CABA y AMBA 1 o 2 días; resto 3 a 10.
- **Cambios**: "hasta 15 dias de haber recibido el pedido". No explica cómo, quién paga el envío ni si hay devolución de plata.
- **Contacto**: formulario (nombre, email, teléfono, mensaje) con verificación de Cloudflare, notfancy.ba@gmail.com, dirección. Sin mapa.
- **Local**: Av. Emilio Castro 5735, Liniers; miércoles a sábado de 16 a 20; "No se necesita cita previa".
- **Redes**: sólo Instagram (@notfancy.ba).
- **WhatsApp**: no hay botón ni número; sólo el ícono de compartir en celular.
- **Legales**: botón de arrepentimiento, Defensa del consumidor, aviso de cookies. No hay términos ni política de privacidad.
- **Reseñas**: módulo instalado y vacío. La prueba social real es "+N vendidos".
- Incongruencia menor: "Despachos en menos de 48hs" contra tres días fijos de despacho (de viernes a lunes hay más).

## 12. Catálogo
135 productos en total (134 en "1 poco de todo" más PRENDA PERDIDA).

| Categoría | Productos | Agotados | Con rebaja | Precio mín. | Mediana | Máx. |
|---|---|---|---|---|---|---|
| Remeras (incluye chombas, casacas, musculosas, pack) | 59 | 17 | 14 | $14.999 | $38.000 | $100.000 |
| Shorts (incluye bermudas) | 24 | 4 | 8 | $22.999 | $45.000 | $55.000 |
| Lompas | 20 | 2 | 14 | $29.999 | $49.999 | $100.000 |
| Buzos | 17 | 3 | 9 | $39.999 | $69.999 | $80.000 |
| Abrigos (los mismos 17 de Buzos más 6) | 23 | 5 | 12 | $38.599 | $62.000 | $90.000 |
| Accesorios | 8 | 6 | 0 | $35.000 | $40.000 | $45.000 |
| Ofertas (transversal) | 48 | 6 | 47 | $14.999 | $39.999 | $69.999 |

- Precios de lista típicos: remera $35.000 a $38.000, manga larga $39.000 a $42.000, chomba $50.000 a $55.000, casaca $50.000 a $60.000, short $45.000 a $48.000, bermuda $45.000 a $55.000, jean/lompa $60.000 a $74.000, buzo $60.000 a $76.000, zip hoodie $79.000, campera $78.000 a $90.000.
- **Un producto por color**; la única variante es el talle.
- Talles S a XL (la Campera 5735 arranca en M). Sin XS ni XXL.
- **35 de 135 (26%) agotados por completo** y publicados. Sólo 37 tienen los cuatro talles.
- El número exacto de unidades por talle está en el HTML público: unas 1.134 en total. Cualquiera puede leerlo.

## 13. Celular
- Encabezado: menú, logo centrado, cuenta, carrito con contador; buscador siempre visible; tira de categorías deslizable. Al bajar queda fijo, más bajo, y ocupa unos 165 px de 844.
- Banners verticales hechos aparte: se leen bien.
- Portada más corta que en PC gracias a los carruseles (local y beneficios).
- Ficha: foto a ancho completo, miniaturas, y recién después nombre, precio y botón. **En la primera pantalla no se ven nombre, precio ni botón**; los tapa además el aviso de cookies. No hay botón de compra fijo.
- Filtros a pantalla completa ("Talle" abre otro nivel); orden en panel desde abajo; medios de pago a pantalla completa con pestañas.
- Las tablas de talles en imagen se achican y el texto chico casi no se lee. El gráfico de altura/peso es el más perjudicado.
- Los talles son botones chicos (34×29 px en PC); conviene 44 px para el dedo.

## 14. Lo que hace muy bien / mal
**Muy bien**
1. Foto de producto uniforme: un catálogo heterogéneo parece una sola colección.
2. Identidad cerrada: tres colores y un solo acento para comprar.
3. Voz propia en todos lados, hasta en los títulos de los bloques.
4. "X mide 1.78 y usa un M", con él y ella: la ayuda de talle más barata y útil.
5. Gráfico de altura y peso, con aclaración honesta.
6. Fecha concreta de despacho en la ficha.
7. Condiciones de pago repetidas: barra, banner, tarjeta, ficha y franja.
8. Escasez creíble: limitados, sin reposición, "+N vendidos", "Solo quedan 3".
9. "Vestilo con alguna de estas", con talle y agregar sin salir.
10. El local físico como prueba de confianza.

**Mal o falta**
1. Medidas escritas a mano, con errores y sin botón "Guía de talles" junto al selector.
2. Filtro de talle que ignora el stock; agotados mezclados.
3. Sin relación entre colores del mismo modelo.
4. Sin segunda foto, talles ni precio con transferencia en la tarjeta.
5. Talle preseleccionado (a menudo XL): riesgo de comprar el que no era.
6. Sin "avisame cuando vuelva", sobre todo con 26% agotado. (Como no reponen, serviría más "avisame del próximo drop".)
7. Sin WhatsApp.
8. Pack rígido y sin mostrar el ahorro.
9. Sin cuidados de lavado.
10. Drops sin página, fecha ni cuenta regresiva.
11. Reseñas vacías y mal contrastadas; buscador con texto gris casi invisible sobre negro.
12. Portada PC con media página de fotos del local apiladas.
13. Ruta de la ficha que siempre dice "1 poco de todo"; categorías amplias (chombas y casacas dentro de Remeras; Buzos repetido entero en Abrigos).
14. Cambios explicados en un renglón; faltas de ortografía que no siempre parecen a propósito ("quelo recibis").

## 15. Componentes observados

| Componente | Dónde | Qué resuelve | Prioridad |
|---|---|---|---|
| Barra de anuncios deslizante | Todas | Condiciones siempre a la vista | Imprescindible |
| Selector de talle con agotados tachados | Ficha | Ver qué hay sin probar | Imprescindible |
| Tabla de medidas por moldería, con dibujo | Descripción (imagen/texto) | Dudas de talle, menos cambios | Imprescindible |
| "Modelo mide X y usa Y" | Descripción | Calce real | Imprescindible |
| Filtro por talle (que mire stock) | Categoría | Ver sólo lo que me entra | Imprescindible |
| Foto 3:4 de fondo uniforme | Grilla y ficha | Orden y marca | Imprescindible |
| Cuotas en tarjeta y ficha | Grilla, ficha | Baja la barrera de precio | Imprescindible |
| Descuento por medio de pago con totales | Ficha, ventana de pagos | Claridad de precio final | Imprescindible |
| Precio tachado, % OFF y "Ahorrás" | Grilla, ficha | Hace concreta la oferta | Imprescindible |
| Galería con miniaturas y ampliación | Ficha | Ver tela y estampa | Imprescindible |
| Etiqueta "Sin stock" | Grilla, ficha | Evita frustración | Imprescindible |
| Cambios y envío junto al botón | Ficha | Confianza | Imprescindible |
| Página de envíos, cambios y local | Opciones para comprar | Preguntas repetidas | Imprescindible |
| Botón de arrepentimiento | Pie | Requisito legal | Imprescindible |
| Filtros y orden en paneles | Celular | Uso con una mano | Imprescindible |
| Recomendador por altura y peso | Descripción (imagen) | Elegir talle rápido | Suma mucho |
| Fecha de despacho calculada | Ficha | Certeza y urgencia real | Suma mucho |
| "Vestilo con alguna de estas" | Ficha (Jean RAW) | Sube el ticket | Suma mucho |
| Pack de prendas | Producto | Sube el ticket | Suma mucho |
| Barra de envío gratis | Carrito (plantilla) | Sube el ticket | Suma mucho |
| "Solo quedan N" | Ficha | Urgencia verdadera | Suma mucho |
| "+N vendidos" | Ficha | Prueba social sin reseñas | Suma mucho |
| Etiqueta edición limitada / unidades | Nombre y descripción | Valor de la pieza | Suma mucho |
| Banner de drop, con versión vertical | Portada | Comunica novedad | Suma mucho |
| Carruseles Bestsellers y Ofertas | Portada | Entrada rápida al producto | Suma mucho |
| Categorías con foto | Portada | Navegación visual | Suma mucho |
| Franja de beneficios | Portada | Resumen de condiciones | Suma mucho |
| Sugerencias del buscador con foto | Encabezado | Llegar antes | Suma mucho |
| Tira de categorías | Celular | Navegar sin abrir menú | Suma mucho |
| Bloque del local | Portada, Opciones | Confianza y retiro | Suma mucho |
| Productos similares | Ficha | Seguir mirando | Suma mucho |
| Carga automática al bajar | Categoría | Menos toques | Opcional |
| Video de marca | Portada | Clima | Opcional |
| Texto de marca | Portada, Quiénes somos | Voz propia | Opcional |
| Newsletter | Pie | Avisar drops | Opcional |
| Reseñas | Ficha (vacías) | Prueba social, sólo si hay | Opcional |
| Compartir | Ficha | Boca a boca | Opcional |
| Producto escondido ("Prenda perdida") | Sólo por enlace/buscador | Juego con la comunidad | Opcional |

**No están y convendría sumar a ArreShop**: colores enlazados del mismo modelo, segunda foto al pasar el mouse, talles disponibles en la tarjeta, precio con transferencia en la tarjeta, compra fija en celular, botón de guía de talles, aviso de reposición o de drop, página por drop, cuidados de la prenda y WhatsApp con el producto escrito.

## Qué no pude ver
- Carrito con productos, costo de envío real y checkout.
- Cuenta de cliente por dentro (sí existen "Entrá" y "Registráte").
- Instagram y el local.
- Si el stock del pack está unido al de las remeras sueltas.
- Las fichas se analizaron todas por HTML, pero sólo 15 con el navegador: los módulos que carga JavaScript (combinados, reseñas, fecha de despacho) se comprobaron sólo en esas, y la mayoría se miró sólo por el texto, sin captura.
- En las capturas largas, los huecos beige o negros son imágenes que no llegaron a cargar, no un defecto de la tienda.
