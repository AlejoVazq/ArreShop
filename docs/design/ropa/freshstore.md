# Informe: FRESH STORE (freshstore.com.ar)

Relevado el 16/12/2026, cerca de las 13 h, en modo solo lectura. Tienda hecha en Tiendanube con la plantilla de fábrica **Rio** (sin personalizar, según el propio código: `name: "Rio", custom: false`).

**Cómo leer esto.** Lo que no lleva aclaración está comprobado en el HTML o en las capturas. Lo que es deducción dice **(supongo)**.

**Qué se miró.** Portada, las dos categorías completas (todas las páginas), `/productos/`, buscador con y sin resultados, 73 fichas en HTML (41 buzos, 29 remeras y 3 manga larga), 5 de ellas con captura, Nosotros, Envíos y devoluciones, Contacto, botón de arrepentimiento, 404 y carrito. Para ver el carrito se agregó un producto en una sesión anónima; no se tocó "Iniciar compra". Chrome no está instalado en la máquina: se usó el Chromium de Playwright sin ventana (mismo motor). El "celular" es emulado, no un teléfono real.

## 1. Resumen

- **Vende:** remeras oversize estampadas (157) y buzos con capucha (41). Hay 3 remeras manga larga sin categoría. Nada más: ni pantalones, ni gorras, ni accesorios.
- **A quién:** público joven de streetwear, rap y fútbol (supongo, por las estampas). La ficha dice "Estilo unisex".
- **Qué la distingue:**
  1. Catálogo enorme de estampas sobre una prenda base casi única: cambia el dibujo, no la prenda.
  2. Fotos de prenda sola, todas iguales de encuadre: la grilla se lee como una pared de pósters.
  3. Precio casi plano: 118 de 157 remeras a $19.990 y los 41 buzos entre $35.990 y $39.990.
  4. Identidad mínima blanco y negro con letra monoespaciada; el color lo pone la estampa.
- **Lo que hay que saber antes de copiar:** el atractivo se apoya casi por completo en marcas, personajes y personas de terceros, y en urgencia poco creíble (ver 9 y 14).

## 2. Identidad visual

| Uso | Color |
|---|---|
| Fondo general, encabezado y pie | `#ffffff` |
| Texto principal | `#040404` |
| Texto del pie y newsletter | `#333333` |
| Acento, botones, etiquetas y barra superior | `#000000` con texto `#ffffff` |
| Éxito / aviso / error | `#4bb98c` / `#dc8f38` / `#dd7774` |
| Contador y aviso de stock | rojo, aprox. `#ef4444` (estimado desde la captura; lo pone una app) |
| Fondo gris de las fotos | aprox. `#f2f2f2` (estimado) |

- **Tipografía:** una sola, **Roboto Mono** (400 y 700), para títulos y textos. Tamaños base muy chicos: 8, 10, 11, 12, 14 y 16 px. Da aire técnico/urbano, pero cuesta leer.
- **Logo:** palabra "fresh" en letra negra inclinada y afilada, tipo graffiti/deportiva. Blanco sobre la foto de portada, negro en el resto. También aparece en el cuello de la prenda y en la tabla de talles.
- **Fotos de producto:**
  - Remeras: prenda sola, de frente, fondo blanco o gris muy claro, apaisadas (alto ≈ 82 % del ancho). Ocupan casi todo el cuadro. Parecen un mismo molde digital con la estampa aplicada (supongo: pliegues y silueta idénticos).
  - Buzos: prenda sola **de espaldas**, verticales (alto ≈ 120 % del ancho).
  - Muchas remeras suman frente y espalda con modelo en estudio; la cara se ve en la foto del frente.
  - Pequeña inconsistencia: unas fotos traen fondo gris y otras blanco, y varían unos píxeles de alto, así que los nombres quedan desalineados en la fila.
- **Banner:** estética muy distinta a la grilla: foto ojo de pez en ascensor, ticket rojo rasgado, código de barras y miras.
- **Densidad:** baja. Mucho blanco, 4 por fila en computadora, líneas finas como separador, esquinas apenas redondeadas.
- **Tono:** corto y genérico en la venta ("OFERTAS 🔥", "POR TIEMPO LIMITADO"). En las políticas es seco y a la defensiva ("Leer atentamente!", "No hay devoluciones"). Sin tildes en varias páginas.

## 3. Estructura

- **Franja de oferta (app):** contador + "POR TIEMPO LIMITADO", se cierra con una X.
- **Barra superior:** "40% OFF" repetido en movimiento. Las pistas decían "FRESH STORE · 40% OFF": la barra visible muestra solo "40% OFF".
- **Encabezado:** hamburguesa + buscador ("¿Qué estás buscando?") a la izquierda, logo al centro, cuenta y bolsa con contador a la derecha. Queda fijo al bajar. En la portada es transparente sobre el banner.
- **Menú:** es hamburguesa **también en computadora**. Panel lateral izquierdo con 4 enlaces: BUZOS, REMERAS, NOSOTROS, ENVIOS Y DEVOLUCIONES. Sin subcategorías.
- **Categorías:** solo BUZOS y REMERAS. No hay colecciones por artista, tema ni temporada, aunque el catálogo las pide a gritos.
- **Buscador:** página "Resultados de búsqueda · Mostrando los resultados para "corteiz"", con los mismos filtros y orden por "Relevancia" (38 productos). Sin resultados: "Escribilo de otra forma y volvé a intentar.", y nada más (no sugiere productos).
- **Pie:** newsletter (solo email), ícono de Instagram (@fresh.argentina), "CATEGORÍAS" con los mismos 4 enlaces, 12 logos de pago + Andreani, logo, copyright, Defensa del Consumidor y Botón de arrepentimiento, "creado con tiendanube".
- **Contacto no figura en el menú ni en el pie.** La página existe, pero solo se llega por el botón de arrepentimiento o escribiendo la dirección.
- **404:** "La página que estás buscando no existe. Quizás te interesen los siguientes productos." con grilla: buen detalle.

## 4. Portada, de arriba a abajo

| # | Bloque | Qué muestra | Para qué sirve |
|---|---|---|---|
| 1 | Franja con contador | "OFERTAS 🔥 04 HRS : 51 MIN : 35 SEG · POR TIEMPO LIMITADO" | Urgencia |
| 2 | Barra en movimiento | "40% OFF" repetido | Repetir la promo |
| 3 | Banner principal | Persona de espaldas con la remera del extraterrestre, "40% OFF", "2 Y 3 CUOTAS SIN INTERÉS", "STOCK LIMITADO - ENVÍOS A TODO EL PAÍS". Versión horizontal y otra vertical para celular. Un solo banner | Impacto y promo. Único lugar donde la ropa se ve usada con actitud |
| 4 | "Novedades" | Carrusel de 18 productos, 4 visibles, flechas | Lo último |
| 5 | "Mas vendidos" | Grilla de 33 productos, 4 por fila (la última fila queda con 1 solo) | El grueso de la portada: compra directa sin entrar a categorías |
| 6 | Fotos reales | Carrusel de 3 fotos tipo selfie en espejo, **sin texto ni enlace al producto** | Prueba social a medias. En computadora deja media pantalla vacía |
| 7 | Servicios | "ENVIOS GRATIS A TODO EL PAIS en compras superiores a $199.999" · "COMPRA SEGURA tus datos totalmente protegidos" · "ASESORATE! Comunicate con nosotros" | Confianza. Los íconos no llevan a ningún lado, ni el de WhatsApp |
| 8 | Pie | Ver sección 3 | |

La portada mide unos 6.900 px en computadora y 8.300 px en celular. No hay bloques de categorías, ni texto de marca, ni reseñas.

## 5. Tarjeta de producto

- **Muestra:** foto, etiqueta negra "60% OFF" abajo a la izquierda, nombre, precio tachado + precio final en negrita, "2 cuotas sin interés de $9.995".
- **Al pasar el mouse:** cambia a la segunda foto (la espalda; muchas veces es una espalda lisa) y aparece el botón "COMPRAR".
- **Compra rápida:** "COMPRAR" abre una ventanita con nombre, precio, talles y "AGREGAR AL CARRITO", sin salir de la grilla. **Corrección a la pista:** los talles no se ven en la tarjeta; están en esa ventana.
- **Colores:** solo si hay más de un color aparecen dos puntitos (un único caso, Bully Mask).
- **Etiquetas previstas pero no visibles:** "Envío gratis" y "Sin stock" están en la plantilla.
- **Agotados:** no se pudo ver ninguno; no hay.
- El talle S viene preseleccionado también acá: es fácil comprar S por error.

## 6. Categoría

- Ruta "Inicio . REMERAS", título, orden a la derecha y filtros en columna izquierda.
- **Filtros de Remeras:** Color (Blanco 41, Negro 1), Talle (S a XXL, 157 cada uno), Fit (Oversize 2), Precio desde/hasta ($10.980 a $23.990). Con cantidad al lado.
- **Filtros de Buzos:** Talle (S 40; M, L, XL y XXL 41) y Precio ($35.990 a $39.990).
- **Los filtros casi no sirven por los datos:** "Negro (1)" cuando la mayoría de las remeras es negra, "Oversize (2)" cuando todas dicen serlo. Es carga incompleta, no falla de la plantilla.
- **Orden:** Destacado (por defecto), Precio menor a mayor, Precio mayor a menor, A-Z, Z-A, Más nuevo al más viejo, Más viejo al más nuevo, Más vendidos.
- **Columnas:** 4 en computadora, 2 en celular.
- **Carga:** de 12 en 12 al bajar, sin paginador. Existe un botón "Mostrar más productos" en el código; en la prueba los productos cargaron solos al bajar. Remeras son 14 tandas: largo sin un filtro por tema.
- No hay texto de categoría, banner ni cantidad total.

## 7. Ficha de producto

**Fichas con captura:** Extraterrestre x Corteiz (sin color), Corteiz Dogs Tee (color Blanco), Bully Mask (Blanco y Negro), Coco Rules (buzo), Corteiz x Ronaldinho (primera al ordenar por Más vendidos).

- **Galería:** miniaturas verticales a la izquierda (con "+4" si sobran), foto grande, puntos. Al tocarla se abre a pantalla completa con flechas y "1 / 8". Sin acercamiento al detalle de la tela en lo probado. Sin video en las fichas capturadas.
- **Cantidad de fotos (muestra):** buzos 2 (espalda y frente, sin modelo); la mayoría de las remeras 4 (frente, espalda, modelo de frente y de espalda); las más nuevas 2; Bully Mask 8.
- **Orden de la columna derecha:** ruta → globo rojo "Quedan pocas unidades en stock!" → nombre → precio tachado, precio y cuotas → "Envío gratis superando los $125.000" → Talle → Color → AGREGAR AL CARRITO → Medios de pago (desplegable) → Medios de envío (desplegable) → descripción → tabla de talles → compartir.
- **Talle:** botones cuadrados S, M, L, XL, XXL, con S ya elegido. **No hay "Guía de talles" al lado del selector**; la tabla está más abajo, como imagen dentro de la descripción.
- **Color:** cuadraditos. En Bully Mask, elegir Blanco o Negro **no cambia la foto**: ambas variantes tienen la misma imagen asignada, y arranca con Blanco elegido mostrando la remera negra.
- **Descripción típica de remera (texto literal):**
  > • **Algodón 24/1 peinado**: tejido suave, resistente y de alta calidad para máxima comodidad y durabilidad.
  > • **Estampa DTF (Direct to Film)**: colores vibrantes, gran definición y excelente fijación al lavado.
  > • **Corte oversize**: silueta amplia y relajada para un look moderno y urbano.
  > • **Terminaciones reforzadas**: costuras prolijas y duraderas en cuello, mangas y ruedo.
  > • **Estilo unisex**: ideal para cualquier género, adaptable a múltiples estilos.
- **Variantes:** algunas remeras viejas dicen "Algodón 16/1 peinado"; los buzos nuevos, "Frisa Algodón"; los buzos viejos, solo "Composicion 100% algodon / Estampa dtf / Oversize".
- **No informa:** gramaje (24/1 y 16/1 son el título del hilo, no el peso), cuidados de lavado, talle y altura del modelo, ni nada sobre la estampa.
- **Pagos (desplegable):** aviso de GOcuotas "Cuotas SIN interés con DÉBITO · 15% OFF →", "2 cuotas sin interés de $9.995" y "Ver más detalles", que abre una ventana de **Pago Nube**: crédito (Visa, Mastercard, Naranja X, Nativa, Cencosud, Cabal, Argencard), débito (Visa, Mastercard, Cabal) y billetera virtual. CFT y TEA 0,00 %.
- **Transferencia:** no se ve ni como medio de pago ni como descuento en las fichas.
- **Envío:** casilla de código postal + "No sé mi código postal". No se completó.
- **Stock:** el globo rojo salió en las 5 fichas capturadas, pero los 198 productos de las categorías figuran **sin límite de stock**. Es un cartel fijo, no un dato.
- **Relacionados:** "Productos relacionados", carrusel de la misma categoría. No hay "completá el look".
- **Después de agregar:** globito arriba a la derecha con producto, total y "VER CARRITO"; bajo el botón queda "Ya agregaste este producto".

## 8. Guía de talles

No hay página ni ventana propia. Son **imágenes** pegadas en cada descripción, transcriptas abajo. Solo dos medidas, sin explicar cómo medir ni tolerancia.

**Remeras** (igual en la versión 24/1, la 16/1 y la manga larga)

| Medida | S | M | L | XL | XXL |
|---|---|---|---|---|---|
| Ancho de cuerpo | 51 cm | 56 cm | 61 cm | 63 cm | 65 cm |
| Largo de cuerpo | 69 cm | 75 cm | 83 cm | 87 cm | 90 cm |

**Buzos** (igual en las cuatro imágenes distintas, con capucha y cuello redondo)

| Medida | S | M | L | XL | XXL |
|---|---|---|---|---|---|
| Ancho de cuerpo | 54 cm | 58 cm | 62 cm | 64 cm | 70 cm |
| Largo de cuerpo | 68 cm | 69 cm | 70 cm | 72 cm | 73 cm |

Observaciones:
- No hay medida de manga, hombro ni capucha. Para una prenda oversize, el hombro es clave.
- Los saltos son desparejos: la remera crece 8 cm de largo entre M y L y apenas 3 cm entre XL y XXL; el buzo salta 6 cm de ancho solo entre XL y XXL.
- **2 de los 41 buzos no tienen tabla** (Coco Rules, el primero de la categoría, y Stussy Laces).
- En celular la imagen se achica al ancho de la pantalla y las medidas quedan diminutas.

## 9. Promociones

- **Precio tachado en todo el catálogo.** No hay un solo producto a precio de lista. El descuento real mostrado va de 32 % a 72 %, distinto según el producto.
- **La promesa no coincide:** la barra y el banner dicen "40% OFF", las tarjetas dicen 33, 49, 54, 60 %, etc. La pista "todo con 60% OFF" es falsa: es la más visible en lo nuevo, pero la combinación más común en remeras es $39.000 → $19.990 (49 %).
- **No parece haber un 40 % extra en el carrito:** un buzo de $39.990 siguió a $39.990.
- **Cuenta regresiva:** igual para todos los visitantes (misma cuenta en sesiones distintas), terminaría a las 17:59 del mismo día. No se pudo comprobar si se reinicia al llegar a cero.
- **Cuotas:** "2 cuotas sin interés" en todo lo visto. El banner promete "2 y 3", pero no se encontró ninguna ficha con 3.
- **GOcuotas:** cuotas sin interés con débito, con cartelito "15% OFF"; no se abrieron las condiciones.
- **Envío gratis, dos montos contradictorios:** $125.000 en ficha y carrito, **$199.999** en la portada. Con $125.000 hacen falta 7 remeras de $19.990 o 4 buzos de $39.990: muy lejos de una compra normal.
- **Packs, 2x1, cupones a la vista:** ninguno. Hay un texto "¡Descuento exclusivo!" en el código que no se vio en pantalla.

## 10. Carrito y compra

- **Panel lateral derecho**, no página (`/carrito/` da 404).
- **Contiene:** foto, nombre y talle, − / cantidad / +, tacho de basura, "-50 % $79.990 $39.990", **barra de progreso** "Envío gratis superando los $125.000", "Medios de envío" con código postal, subtotal, "Envío: Calculalo para verlo", total, "INICIAR COMPRA" y "Ver más productos".
- **Mensajes previstos:** "¡Estás a $X de tener envío gratis!", "¡Genial! Tenés envío gratis", "¡Uy! No tenemos más stock de este producto…".
- **No tiene:** cambio de talle dentro del carrito, sugeridos, campo de cupón visible ni cuotas del total.
- **Pago:** los de la ficha, más logos del pie: American Express, Banelco, Link y Provincia Net. "Nosotros" todavía menciona MercadoPago.
- **Envío:** Andreani, a domicilio y sucursal. Costos no vistos.

## 11. Confianza e información

- **Despacho:** "de 1 a 8 dias habiles posteriores a la confirmacion de pago, segun demanda". El seguimiento se manda al número de teléfono.
- **Si el paquete vuelve** por ausencia o no retiro, el comprador paga de nuevo el envío.
- **Cambios (literal):** "No hay devoluciones ni cambios por talle o color." y "El unico motivo existente de devolucion es por fallas en confeccion."
- **Choque con su propio botón de arrepentimiento**, que dice "Tenés como máximo hasta 10 días corridos desde que recibiste el producto". En Argentina el arrepentimiento en compras a distancia es un derecho, así que esa política no conviene copiarla.
- **Contacto:** teléfono 3541335468 y freshstorear@gmail.com (casilla Gmail, no del dominio). Formulario: nombre, email, teléfono, mensaje.
- **Redes:** Instagram @fresh.argentina. **No hay botón de WhatsApp**, aunque el ícono de "ASESORATE!" es el de WhatsApp.
- **Reseñas:** ninguna.
- **Nosotros:** tres párrafos sin fotos: "nacio como un pequeño emprendimiento… BIENVENIDOS A LA FAMILIA FRESH!".

## 12. Catálogo

| Grupo | Productos | Precio final | Precio tachado |
|---|---|---|---|
| Remeras | 157 | 118 a $19.990 · 36 a $17.990 · 2 a $10.980 · 1 a $23.990 | $25.000 a $49.999 |
| Buzos | 41 | $35.990 a $39.990 | $59.000 a $93.637 |
| Manga larga (sin categoría) | 3 | $24.900 | $39.000 |

- Total: **201** (el mapa del sitio lista 202). Las 3 manga larga solo aparecen en el buscador y en `/productos/`: venta perdida.
- **Talles:** S a XXL en todo; un buzo arranca en M.
- **Color:** cada diseño es **un producto en un solo color**. 38 remeras tienen la opción "Blanco" sola, que no elige nada; 1 tiene Blanco y Negro; 2 usan la segunda opción para "OVERSIZE"; 116 no tienen opción. El color de los buzos no se informa como dato: todos los vistos son negros.
- **Agotados:** ninguno; stock ilimitado en todos. Es compatible con estampado a pedido (supongo: también por el despacho de 1 a 8 días).
- **Temas (por nombre, se pueden superponer):** Corteiz 37, Travis Scott/Cactus Jack 24, deportistas y equipos 21, Stussy 14, Kendrick Lamar 10, Tupac 7, Trapstar 6, Drake 6, Saint 5. Con "Fresh" en el nombre, solo 4.
- Hay nombres repetidos ("MF Doom", "Kendrick Lamar", "Stussy - Buzo"): no se distinguen en el carrito ni en el buscador.

## 13. Celular

- 2 columnas; la foto llega casi al borde. El botón "COMPRAR" queda **siempre visible** (no hay mouse).
- Arriba: menú, lupa, logo, cuenta, bolsa. El encabezado queda fijo.
- **Contador + barra ocupan unos 138 px** de los 844 de alto, y el aviso de cookies otros 60 al pie.
- **Compra rápida:** panel que sube desde abajo con talles y botón grande. Es lo mejor logrado del sitio.
- **Filtros y orden:** un botón "FILTRAR" abre pantalla completa con todo adentro.
- **Ficha:** foto ancho completo deslizable con puntos, y todo lo demás en columna. El globo de stock y el contador empujan "AGREGAR AL CARRITO" **debajo de la primera pantalla**. No hay botón de compra fijo.
- Suma compartir por WhatsApp, que en computadora no está.
- Servicios pasa a carrusel; "Categorías" del pie, a desplegable.

## 14. Lo que hace bien y lo que hace mal

**Muy bien**
1. Grilla uniforme de prenda sola, donde manda la estampa.
2. Paleta neutra + una sola letra con carácter: marca reconocible con muy poco.
3. Compra rápida desde la grilla con elección de talle.
4. Segunda foto al pasar el mouse.
5. Cuotas por producto ya calculadas en la tarjeta.
6. Barra de envío gratis en el carrito.
7. Portada con mucho producto y poco texto.
8. Descripción en 5 puntos, fácil de escanear.

**Mal o falta**
1. **Marcas e imágenes de terceros. No copiar.** Usa en estampas y nombres marcas (Corteiz, Stussy, Supreme, Trapstar, Bape, Hellstar, Nike/NOCTA), artistas y deportistas (Travis Scott, Drake, Tupac, Messi, Maradona, Jordan), y personajes (Batman, Bob Esponja, Looney Tunes). No se vio ninguna mención de licencia; no puedo afirmar que no la tengan. Riesgos para ArreShop: reclamos de titulares, baja de productos, problemas con el medio de pago y con la publicidad. La tienda de muestra debería usar diseños propios.
2. **Urgencia poco creíble:** contador diario, "Quedan pocas unidades" con stock ilimitado y descuento permanente en todo.
3. Datos contradictorios: 40 % contra 33 a 60 %, $125.000 contra $199.999, 2 contra 2 y 3 cuotas.
4. Sin cambios por talle, justo cuando la guía es pobre. Es la mayor traba para comprar ropa online.
5. Tabla como imagen, lejos del selector, ausente en 2 buzos.
6. S preseleccionado.
7. Color mal cargado: filtro inútil y foto que no cambia.
8. Sin colecciones por tema en 157 remeras.
9. Sin reseñas, WhatsApp, ni contacto en el menú.
10. Sin gramaje, cuidados ni talle del modelo.
11. Letra muy chica (8 a 12 px).
12. Fotos de clientes sin enlace al producto.

## 15. Componentes observados

| Componente | Dónde aparece | Qué resuelve | Prioridad |
|---|---|---|---|
| Selector de talle en botones | Ficha, compra rápida | Elegir sin desplegables (mejorar: sin preselección) | Imprescindible |
| Tabla de talles | Descripción | Dudas de calce (mejorar: datos de texto, en ventana junto al talle, reutilizable por tipo de prenda) | Imprescindible |
| Galería con miniaturas y pantalla completa | Ficha | Ver la prenda | Imprescindible |
| Color con muestra visual | Ficha, tarjeta | Elegir color (mejorar: cambiar la foto) | Imprescindible |
| Precio tachado + % OFF | Tarjeta, ficha, carrito | Mostrar el ahorro | Imprescindible |
| Cuotas sin interés calculadas | Tarjeta, ficha | Bajar la barrera del precio | Imprescindible |
| Filtros por talle, color, calce y precio | Categoría, buscador | Achicar el catálogo | Imprescindible |
| Orden de productos | Categoría | Encontrar rápido | Imprescindible |
| Descripción en puntos (tela, estampa, calce) | Ficha | Información clara (sumar gramaje y cuidados) | Imprescindible |
| Carrito lateral | Todo el sitio | No cortar la navegación | Imprescindible |
| Cálculo de envío por código postal | Ficha, carrito | Saber el costo antes de pagar | Imprescindible |
| Cambios, arrepentimiento y Defensa del Consumidor | Pie, páginas | Obligaciones y confianza | Imprescindible |
| Banner con versión para celular | Portada | Impacto | Imprescindible |
| Compra rápida desde la grilla | Tarjeta | Menos pasos | Suma mucho |
| Segunda foto al pasar el mouse | Tarjeta | Ver la espalda o la prenda puesta | Suma mucho |
| Barra de progreso de envío gratis | Carrito | Subir el monto de compra | Suma mucho |
| Carrusel "Novedades" | Portada | Mostrar lanzamientos | Suma mucho |
| Grilla "Más vendidos" | Portada | Vender lo probado | Suma mucho |
| Productos relacionados | Ficha | Seguir navegando | Suma mucho |
| Fotos de clientes | Portada | Prueba social (mejorar: enlazar al producto) | Suma mucho |
| Filtros a pantalla completa en celular | Celular | Comodidad | Suma mucho |
| Aviso "agregado al carrito" | Todo el sitio | Confirmar la acción | Suma mucho |
| Aviso de pocas unidades | Ficha | Urgencia (solo con stock real) | Suma mucho |
| Barra superior en movimiento | Todo el sitio | Comunicar una promo | Opcional |
| Bloque de servicios con íconos | Portada | Confianza | Opcional |
| Cuenta regresiva | Todo el sitio | Urgencia (solo con fecha real) | Opcional |
| Newsletter | Pie | Juntar contactos | Opcional |
| Compartir en redes | Ficha | Difusión | Opcional |
| 404 con productos | Página de error | No perder la visita | Opcional |

## Qué no se pudo ver

- El checkout, los costos de envío y los medios de pago finales.
- Si el contador se reinicia y si hay avisos emergentes tardíos.
- Cómo se muestra un agotado.
- La calidad real de las prendas, las ventas y la velocidad en un teléfono real.
- La ficha de cada producto: se revisaron los 41 buzos, las 3 manga larga y 29 de las 157 remeras; las conclusiones sobre descripciones y tablas de remeras salen de esa muestra.

## Capturas

Están en `C:\Users\vtxal\AppData\Local\Temp\claude\s\925907882658\scratchpad\informe\freshstore`; las tablas de talles, en la subcarpeta `talles`.

| Captura (.jpg) | Qué muestra |
|---|---|
| 01-portada-pc-primera-vista / 02-portada-pc-completa | Portada en computadora: primera pantalla y completa |
| 03-categoria-remeras-pc / 04-categoria-buzos-pc | Grillas con filtros |
| 05-portada-celular-primera-vista | Portada en celular |
| 06a-portada-celular-mas-vendidos / 06b-portada-celular-fotos / 06c-portada-celular-servicios-y-pie | Resto de la portada en celular |
| 07-categoria-celular | Grilla de 2 columnas con COMPRAR visible |
| 08-ficha-remera-sin-color-pc / 09-ficha-remera-con-color-pc / 10-ficha-buzo-pc | Fichas completas |
| 11-remeras-mas-vendidos-pc | Remeras ordenadas por más vendidos |
| 12-tarjeta-hover-pc | Tercera tarjeta con segunda foto y botón COMPRAR |
| 13-compra-rapida-pc | Ventana de compra rápida |
| 14-menu-pc | Menú lateral |
| 15-ficha-acordeones-pc | Medios de pago (GOcuotas) y envío abiertos |
| 16-agregado-al-carrito-pc / 17-carrito-lateral-pc | Aviso de agregado y carrito con barra de envío gratis |
| 18-buscador-resultados-pc / 19-buscador-sin-resultados-pc | Buscador |
| 20-contacto-pc | Contacto |
| 21-menu-celular / 22-filtros-celular / 23-compra-rapida-celular | Menú, filtros y compra rápida en celular |
| 24-ficha-celular / 25-ficha-celular-descripcion-y-talles / 26-ficha-celular-relacionados-y-pie | Ficha en celular por tramos |
| 27-ficha-zoom-pc | Foto a pantalla completa |
| 28-portada-fotos-clientes-pc | Carrusel de selfies con media pantalla vacía |
| 29-envios-y-devoluciones-pc | Políticas |
| 30-buzos-fin-de-lista-pc | Final de la lista de buzos |
| 31-ficha-mas-vendida-pc | Corteiz x Ronaldinho |
| 32-ficha-color-blanco-elegido-pc | Color Blanco elegido y foto negra |
