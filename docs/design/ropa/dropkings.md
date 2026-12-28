# DropKings (dropkings.com.ar): informe para la tienda de ropa de ArreShop

Relevado el 16/12/2026, alrededor de las 13 h. Tienda en Tiendanube (tema "Rio", con una ficha de producto y una cuenta regresiva hechas a medida).

**Cómo leerlo.** Todo lo que sigue está comprobado en el HTML o en capturas, salvo lo marcado **[supongo]**. Descargué las 112 fichas del sitemap. Capturas en `C:\Users\vtxal\AppData\Local\Temp\claude\s\925907882658\scratchpad\informe\dropkings\` (se citan por número).

**Lo que no pude ver**
- El carrito con productos: no agregué nada, por ser solo lectura. Lo que digo del carrito lleno sale de los textos que ya vienen en el HTML, sin ver cómo se muestran.
- El checkout, los medios de envío reales, sus costos y plazos (no cargué un código postal).
- Si el 2x1 se suma al 15% por transferencia o al 10% del primer pedido.
- La cuenta regresiva andando: había vencido 13 horas antes.
- Cómo queda en un iPhone real: la versión celular es Chromium emulando 390 x 844. Chrome no está instalado en esta PC, así que usé el Chromium de Playwright.

**Pistas previas, verificadas**

| Pista | Resultado |
|---|---|
| Cuenta regresiva "EL 2X1 TERMINA EN" | Existe en el código, pero **estaba oculta**: fin `16/12/2026 00:01`. El 2x1 seguía activo igual |
| Barra 2X1 // 15% OFF // 3 Y 6 CUOTAS | Confirmada, texto en movimiento |
| Menú HOME / SHOP / COLLECTIONS y dos guías de talles | Confirmado |
| Selector de talle en la tarjeta | **No se ve.** Está en el HTML, oculto (`js-item-variants hidden`), también al pasar el mouse |
| Pack de 2 remeras con dos selectores | Confirmado |
| Agotados con 2x1 | Confirmado en la ficha: "SIN STOCK" y al lado "¡Llevá 2 y pagá 1!" |
| Newsletter | Confirmado en el pie, y además hay un popup de 10% OFF |

---

## 1. Resumen
- **Qué vende:** remeras oversize y hoodies estampados en DTF, más anteojos, tops, packs básicos y una campera con cierre. 112 productos publicados, 93 con stock.
- **A quién [supongo]:** jóvenes de 16 a 28 años, estética 2000s/skate/playa, que llegan desde Instagram. No separa hombre y mujer.
- **Qué la distingue:** imagen muy consistente (prenda recortada sobre blanco + foto de campaña), catálogo de pocos moldes con muchas estampas, promoción 2x1 como motor, y textos con voz propia.
- **Lección principal:** la tienda es simple. Lo que la hace ver cara son las fotos, la repetición de una sola grilla y el uso de un único color de promoción.

## 2. Identidad visual
**Paleta (variables del tema)**

| Uso | Color |
|---|---|
| Fondo / texto | `#FFFFFF` / `#000000` (ficha: `#111`) |
| Encabezado y barra | `#000000` con texto blanco |
| Etiquetas y cartel 2x1 | **`#36FF00`** con texto negro |
| Pie | **`#0074FF`** con texto blanco |
| Acento (envío gratis, cuotas) | `#008CFF` |
| Botones | `#000000`; "Agregar al carrito" `#111` |
| Porcentaje de descuento en ficha | `#C92424` |
| Líneas divisorias de ficha | `#DEDEDE` |

**Tipografías:** títulos, nombres y precios en *Inter Tight* 600; textos en *Inter*; Outfit como respaldo. Tamaños medidos: título de ficha 28,8 px, precio 26 px, botón 12 px/700, talles 15 px, nombre en tarjeta 12 px, texto base 12 px. Variables chicas de 8, 10 y 11 px: **es todo muy chico**.

**Logo:** "DropKings" blanco, sans gruesa, inclinada y apretada. Siempre arriba a la izquierda. Las estampas usan otras letras (graffiti, script, óvalo, estrella).

**Fotos**
- Foto 1: prenda sola, recortada, sobre blanco, **casi siempre la espalda** porque ahí está la estampa grande. Originales de 4000 x 5000 (4:5).
- Foto 2 (la del hover): modelo en la calle, la playa o el desierto, o la prenda apoyada en el piso.
- Después: tabla de talles, frente, otra de modelo y detalle de cuello con etiqueta o de estampa.
- Cantidad por producto: 24 tienen 3 fotos, 30 tienen 4, 28 tienen 5, 18 tienen 6; extremos 1 y 8.
- Varias fotos de campaña parecen generadas o retocadas con IA **[supongo]**.
- Las prendas viejas rompen la línea: modelo con auto, fondo negro (capturas 11, 25).

**Densidad:** portada y categoría sin márgenes laterales; mucho blanco alrededor de la prenda; casi sin bordes ni sombras. Esquinas rectas en botones, redondeadas solo en etiquetas (cartel de 6 px).

**Tono:** rioplatense, informal, en primera persona. Ejemplos literales:
- "Diseñamos esta remera para que sea la mas under dentro de las under. Es tan under que si te descuidas te la mandamos sin bolsita ni stickers."
- "Podes usar las prendas de esta colección los 7 días de la semana y nadie te va a decir nada, es la gracia de tener un básico."
- "Las gafas neo van para un día de playa como para el after mas picado de tu vida."
- "No es merch. No es tendencia. Es historia." (hoodie Argentina)
- Popup: "A UN CLIC DE ENTRAR AL REINO".
- Contracara: faltas ("Vitage", "hobros", "Comming Soon bby") y descripciones de una línea.

## 3. Estructura
- **Encabezado:** logo, lupa, cuenta, bolsa con contador y menú hamburguesa. **También en computadora el menú es hamburguesa**: las categorías no están a la vista. Transparente sobre el banner de portada y negro en el resto; queda fijo al bajar.
- **Menú (panel lateral derecho, captura 21):**
  - HOME
  - SHOP → Ver todos los productos, Remeras, Buzos & Hoodies, Accesorios
  - COLLECTIONS → Ver todo, `SS27 • 1 // "Summer vibeS"`, Basics by DK
  - Guía de talles Remeras Oversize
  - Guía de talles Hoodies
- **Buscador (captura 23):** panel lateral, resultados al escribir: 6 productos con miniatura, coincidencia en negrita, precio y "VER TODOS LOS RESULTADOS". Sin resultados: "Escribilo de otra forma y volvé a intentar.", sin sugerir productos.
- **Pie (`#0074FF`):** newsletter, Instagram, columna titulada "Categorías" que en realidad tiene Contacto y Política de Devolución, 12 logos de pago, defensa del consumidor, botón de arrepentimiento y "creado con Tiendanube".
- **Error 404:** "Quizás te interesen los siguientes productos." con cuatro tarjetas.
- Dos páginas de contacto: `/contacto1/` (Instagram y WhatsApp, enlazada en el pie) y `/contacto/` (formulario).

## 4. Portada (de arriba a abajo)
Capturas 01, 02, 30, 31. Alto total: 5113 px en computadora, 5433 px en celular.

| # | Bloque | Qué es | Para qué |
|---|---|---|---|
| 0 | Cuenta regresiva | Franja verde, "EL 2X1 TERMINA EN" + d/h/m/s. Oculta al vencer | Urgencia |
| 1 | Barra de anuncios | 30 px, negra, texto corrido | Las tres promos en todas las páginas |
| 2 | Banner principal | Computadora: "summer vibes / ver todo", enlaza a SS27. Celular: **otras dos imágenes**, "2X1 NAVIDAD, REMERAS Y BUZOS, COMBINÁ COMO QUIERAS" y "2X1 PROMO NAVIDAD" con un Papá Noel | Campaña |
| 3 | 8 productos, sin título | Mezcla a propósito: 2 anteojos, 3 remeras, hoodie, campera, pack. Grilla 4 x 2 | Mostrar el abanico |
| 4 | Banners de categoría | REMERAS, HOODIES, ACCESORIOS: foto grande en la arena, deslizable, franja oscura con nombre y flecha | Entrar al catálogo |
| 5 | "Destacados" | 8 remeras en pares blanca/negra | Estampas actuales |
| 6 | Banner "Everyday Basics" | Foto negra a todo el ancho, enlaza a Basics by DK | Segunda colección |
| 7 | Pie | Newsletter, enlaces, pagos | Cierre |

Los banners del 2x1 de celular no tienen enlace. Si se toca la promo más fuerte, no lleva a ningún lado. No hay reseñas, beneficios con íconos, Instagram ni historia de marca.

## 5. Tarjeta de producto
Capturas 20 y 37. Medida en computadora: 324 x 490 px, foto de 309 x 386 (4:5).
- **Muestra, en orden:** foto, etiquetas, nombre, precio anterior tachado, precio, y "$40.800,00 con Transferencia (bancaria, mercado pago, etc)", que ocupa dos renglones.
- **Etiquetas verdes sobre la foto, abajo a la izquierda:** "2X1", "22% OFF", "ENVÍO GRATIS". Esta última aparece solo si el precio llega a $80.000. Las de 2x1 reemplazan a la de porcentaje. "SIN STOCK" va en negro.
- **Hover:** cambia a la segunda foto (la de modelo). Sin zoom ni botones.
- **Colores:** círculos debajo del precio, solo en productos con variante de color (18 de 112 tienen más de un color).
- **Talles y compra rápida:** no se ven. El código existe y está oculto.
- **Cuotas:** no se ven en la tarjeta.
- **Agotados:** siguen listados al final, con precio, y conservan "ENVÍO GRATIS" al lado de "SIN STOCK". No hay aviso de reposición.

## 6. Categoría
Capturas 03, 03b, 24, 41.
- **Cabecera:** ruta (Inicio . Remeras), título, orden y "FILTRAR". Hoodies suma una línea útil: "Buzos de frisa // Costuras reforzadas // Estampado premium".
- **Columnas:** 4 en computadora, 2 en celular.
- **Orden:** Destacado (por defecto), precio menor/mayor, A-Z, Z-A, más nuevo, más viejo, más vendidos.
- **Filtros (panel lateral):** categoría (solo en "Productos"), color con círculo y cantidad, talle con cantidad, precio desde/hasta.
- **Carga:** 12 por tanda, automática al bajar. En "Productos" frenó en 60 y pasó a necesitar "Mostrar más productos".

**Fallas de los filtros**
1. **Color engañoso:** en Remeras el filtro dice Negro (9) y Blanco (7) sobre 53. Casi todas son blancas o negras, pero el color está en el nombre y no como dato, así que quedan afuera.
2. **Cuentan agotados:** talle S (53) incluye 7 remeras sin stock.
3. El pack crea filtros propios: "Talle "coronita"" y "Talle "DropKings" logo".

## 7. Ficha de producto
Capturas 07, 27, 09, 10, 19, 29, 38 a 40. **Es lo mejor de la tienda.**

**Computadora:** dos tercios de galería, un tercio de datos. La galería es una grilla de 2 columnas con todas las fotos a la vista, sin miniaturas. La columna de datos no queda fija: si bajás a mirar fotos, perdés el botón.

**Orden de la columna**
1. Nombre.
2. Precio; si hay rebaja: tachado y "-17% OFF" en rojo.
3. "Precio sin impuestos $39.669,42".
4. Fila: Transferencia, **$40.800,00**.
5. Fila: 6 cuotas sin interés de, **$8.000,00**.
6. Cartel verde: "**¡Llevá 2 y pagá 1!** (combinable con otros productos)".
7. Talle: letras sueltas de 44 px de alto; la elegida, en negrita y subrayada. Viene "S" preseleccionada.
8. Color: cuadraditos, solo si corresponde. El blanco casi no se ve.
9. "Guía de talles", enlace que abre ventana.
10. Botón negro de 54 px: "AGREGAR AL CARRITO" a la izquierda y **el precio a la derecha**.
11. "¡Agregá este producto y tenés envío gratis!" si llega a $80.000.
12. Acordeones: Descripción, Calculadora de envíos, Cambios y devoluciones, Medios de pago.
13. "También podés sumar": carrusel de relacionados (4 visibles).

**Detalles**
- **Talle agotado:** tachado en diagonal y gris, se puede tocar; el botón pasa a "SIN STOCK" (captura 19b).
- **Zoom:** al tocar, foto a pantalla completa con contador "2 / 6" y flechas. No encontré videos.
- **Medios de pago (captura 28):** ventana con pestañas. Transferencia 15% OFF; Mercado Pago con 1, 3 y 6 cuotas sin interés. En remera de $48.000, 12 cuotas cuestan $74.587,20 o $88.627,20 según la tarjeta, y 24 cuestan $101.755,20.
- **Stock:** no se muestra cantidad ni "últimas unidades". En los datos, casi todo figura sin límite de stock; solo 5 productos tienen número. Es compatible con estampado a pedido **[supongo]**, y explicaría los plazos largos.
- **Descripción:** hilo del algodón en 42 fichas (24.1 en 31, 20.1 en 11), DTF en 69, "oversize" en 15. **En ninguna ficha hay gramaje, instrucciones de lavado ni talle y altura del modelo.**
- Ejemplo de ficha técnica: "Algodón peinado 24.1 • Costuras reforzadas en cuello y hombros • Estampado DTF".
- Anteojos: "Filtro UV400, incluye estuche y paño limpiador", sin medidas.

**Las cuatro fichas pedidas**

| Producto | Precio | Particularidad |
|---|---|---|
| Remera Orbital Negra | $48.000 / $40.800 transf. | Colaboración con Buitre Vintage, 6 fotos |
| Hoodie Sport Blanco | $89.200 / $75.820 | 4 fotos, envío gratis, descripción larga |
| Anteojos "Neo" | $105.000 (antes $135.000) / $89.250 | Sin talle, sin guía, sin 2x1 |
| Pack Basic Negro (2 remeras) | $48.000 o $58.000 | Dos talles independientes, sin 2x1, **sin enlace a la guía** |

## 8. Guía de talles
Las tablas son **imágenes**, no texto. Medidas en centímetros.

**Remeras oversize** (página, ventana y galería)

| | S | M | L | XL | XXL |
|---|---|---|---|---|---|
| Largo | 72 | 74 | 76 | 80 | 82 |
| Ancho | 57 | 59 | 61 | 63 | 66 |

**Hoodies, tabla vigente** (página y ventana)

| | S | M | L | XL | XXL |
|---|---|---|---|---|---|
| Largo | 70 | 71 | 72 | 74 | 76 |
| Ancho | 60 | 62 | 65 | 70 | 75 |

**Hoodies/Crewnecks, tabla vieja** (en la galería de 12 hoodies)

| | S | M | L | XL | XXL |
|---|---|---|---|---|---|
| Largo | 68 | 70 | 72 | 74 | 76 |
| Ancho | 58 | 60 | 62 | 64 | 66 |

Notas de las tres: "Las medidas están expresadas en centimetros (cm). Los talles pueden variar entre 1 y 2 centimetros (cm). Todas las imágenes son a modo ilustrativo." Página: "La idea es que midas una prenda tuya que te calce perfecta y la compares con nuestra tabla."

- **Contradicción:** en esos 12 hoodies la foto muestra la tabla vieja y la ventana abre la vigente. En XXL hay **9 cm de diferencia de ancho**. Son: Center Crown blanco y negro, Essential blanco y negro, Clip, DPKS, DropK, E98, Formula Verde, Lips, Mov y NoPlans.
- La remera "Buitre" trae otra imagen con las mismas medidas.
- **Muy bien resuelto:** largo en verde y ancho en rojo sobre la prenda; ventana sin salir de la ficha; pestañas REMERAS OVERSIZE / HOODIES; abre sola la que corresponde según la categoría.
- **Falta:** manga, hombro, altura y peso de referencia, tabla para zip, top, jean y medias (39-41 / 41-43).

## 9. Promociones

**2x1.** Textos: "¡Llevá 2 y pagá 1!", "Válido para este producto y todos los de la categoría: Remeras." y "Podés combinar esta promoción con otros productos de la misma categoría."
- Dos remeras distintas entran, o dos buzos distintos.
- Remera con buzo: por el texto, no. Pero el banner dice "REMERAS Y BUZOS, COMBINÁ COMO QUIERAS", que se entiende al revés. **No pude probarlo en el carrito.**
- Cuál se regala si tienen distinto precio: no lo dice. **[supongo]** la más barata.
- Quedan afuera packs ("PACK NO VÁLIDO EN PROMOCIONES DE 2X1"), zip ("Este producto no aplica para promociones"), anteojos, tops y medias.
- Letra chica del banner: "válida hasta agotar stock. La marca se reserva el derecho de finalizar la promoción en cualquier momento".

**Cuenta regresiva.** Se carga una fecha en horario argentino; al vencer se esconde sola. La promo siguió igual: **la fecha no cortaba el descuento**. Resta confianza.

**Packs**

| Pack | Precio | Talles |
|---|---|---|
| Basic Negro (2) | $48.000 (antes $58.000) | Uno por remera, 25 combinaciones |
| Basic Negro (3) | $62.000 (antes $78.000) | Las tres del mismo talle |
| Basic Blanco (3) | $62.000 (antes $78.000) | Las tres del mismo talle |

- **Pack mal cargado [supongo error]:** si la remera "coronita" es S o M vale $48.000; con L, XL o XXL salta a $58.000 (captura 10b). Son 15 de 25 combinaciones.
- **Choque de promos:** con el 2x1, dos remeras Basics cuestan $48.000, lo mismo que el pack.

**Otros**
- Transferencia: 15%, "No acumulable con algunas promociones" (no aclara cuáles).
- 3 y 6 cuotas sin interés.
- Envío gratis desde $80.000.
- Popup: 10% OFF en el primer pedido a cambio de email y nombre. Apareció tras bajar por la página; quieto un minuto, no. En celular tapa casi la mitad superior y convive con el cartel de cookies.
- Cupón SUN4EVER en la descripción de una remera SUN, como guiño. No lo probé.
- Rebajas: 11 remeras de $52.000 a $48.000; anteojos 22%; Hoodie Majestic de $89.200 a $78.000, que por eso **pierde el envío gratis**.

## 10. Carrito y compra
- **Comprobado:** carrito en panel lateral derecho (captura 22) y página aparte (captura 13). Vacío: "El carrito de compras está vacío.", sin sugerencias ni botón.
- **Textos en el código, no vistos en uso:** barra "¡Estás a $X de tener envío gratis!" y "¡Genial! Tenés envío gratis"; "Envío gratis superando los $80.000,00"; Subtotal (sin envío), Precio sin impuestos, Descuento, Total; total con transferencia y cuotas; aviso "¡Agregado al carrito!"; ventana de venta cruzada "¡Descuento exclusivo!"; "¡Uy! No tenemos más stock de este producto…".
- **Pagos visibles:** Visa, Mastercard, Amex, Diners, Cabal, Naranja, Argencard, Cabal Débito, Maestro, Visa Débito, un logo genérico y Nuvempago **[supongo, por el archivo]**.
- **Envíos:** calculadora por código postal en la ficha, con "No sé mi código postal". No hay página de envíos, y los transportes no se nombran.

## 11. Confianza e información
**Cambios y devoluciones (textual en lo importante)**
- Cambios "en todas las prendas (excepto medias y ropa interior)", hasta **10 días corridos**, sin uso, con etiquetas y envoltorio.
- Envío de ida a cargo del cliente; el de vuelta lo regalan.
- "Las prendas ofrecidas en SALE no tienen devolución de dinero."
- En promoción la entrega puede "demorar hasta 20 días habiles".
- Se gestiona por mensaje privado a @dropkings.site. "**NO se realizan devoluciones.**"

Para ArreShop: **no copiar ese texto.** En la compra a distancia argentina rige un derecho de arrepentimiento de 10 días, y esa frase parece contradecirlo, además de convivir con el botón de arrepentimiento del pie. Conviene revisarlo con alguien que sepa.

- **Los 20 días hábiles** están en el acordeón de cambios, no junto al botón de compra. Casi todo el catálogo está en 2x1, así que alcanza a casi todas las compras.
- **Contacto:** Instagram @dropkings.site; WhatsApp "(solo mensajes)" como texto, sin enlace. No hay botón flotante de WhatsApp. "Puede que tardemos en contestarte pero tranquilo, ¡todos los mensajes se responden!"
- **Formulario:** nombre, email, teléfono, mensaje y captcha.
- **Botón de arrepentimiento:** en el pie, lleva al formulario de contacto.
- **No hay:** reseñas, "quiénes somos", dirección, preguntas frecuentes, seguimiento ni fotos de clientes.
- Miden con Google Analytics, Tag Manager, Meta y TikTok.

## 12. Catálogo

| Grupo | Publicados | Agotados | Precio con stock |
|---|---|---|---|
| Remeras | 53 | 7 | $42.000 a $58.000 (37 a $48.000) |
| Buzos & Hoodies | 46 | 7 | $78.000 a $95.200 (37 a $89.200) |
| Packs | 3 | 0 | $48.000 a $62.000 |
| Zip Hoodie "ICON" | 1 | 0 | $125.000 |
| Tops crop | 2 | 0 | $25.000 |
| Anteojos | 2 | 0 | $105.000 |
| Jeans | 3 | 3 | ($70.000) |
| Medias | 2 | 2 | ($12.000) |
| **Total** | **112** | **19** | |

- Colecciones: COLLECTIONS 37, SS27 20, Basics 17. Accesorios tiene **solo 2 anteojos**; las medias quedaron en Basics.
- **Talles:** S a XXL en remeras y hoodies; zip S a XL; top "TALLE ÚNICO".
- **Colores: dos políticas mezcladas.** Lo nuevo va como un producto por color ("Remera DK Blanca" y "Remera DK Negra"). Lo viejo, como variante: 18 productos con más de un color (10 hoodies, 7 remeras y el Jean E98). Hay productos separados por color que igual llevan una variante "Negro".
- Un producto por color llena la grilla y muestra cada estampa, pero **las fichas no se enlazan entre sí**: en la blanca nada dice que existe la negra.
- Nombres casi repetidos: "Remera Big Summer" y "Remera Big Summer Negra"; "Hoodie DPKS" (agotado) y "Hoodie DPKS Negro".

## 13. Celular
Capturas 30, 31, 33 a 35, 37 a 42, 44, 45.
- Banner vertical propio (390 x 653), distinto del de computadora.
- Grilla de 2 columnas, categorías deslizables asomando la siguiente, pie en acordeón.
- Menú, buscador y filtros a pantalla completa; el orden se mete dentro de Filtros.
- Ficha: carrusel con puntos en lugar de grilla.
- **Barra fija de compra (98 px): talles + botón con precio, siempre a la vista.** En el pack, los talles pasan a dos listas desplegables. Es lo mejor de la versión celular. En computadora no existe.
- Guía de talles como hoja que sube desde abajo.
- **Problemas:** el cartel de cookies tapa el botón fijo hasta aceptarlo; el popup se suma; textos de 10 a 12 px; las listas del pack no dicen cuál es cada remera.

## 14. Lo que hace muy bien y lo que le falta

**Muy bien**
1. Fotos con un sistema fijo: misma prenda, encuadre y luz.
2. Hover de prenda a modelo: informa y emociona sin código raro.
3. Ficha ordenada: precio, transferencia y cuotas en filas; precio dentro del botón.
4. Barra fija con talles en celular.
5. Guía de talles en ventana, con la tabla correcta.
6. Un solo color (verde) para todo lo promocional.
7. Dos campañas distintas según pantalla.
8. Textos con personalidad.
9. "Agregá este producto y tenés envío gratis".

**Mal o ausente**
1. Dos tablas de talles contradictorias en 12 hoodies.
2. Reloj vencido con la promo vigente.
3. Plazo de 20 días hábiles escondido.
4. "Combiná como quieras" contra "misma categoría".
5. Filtro por color que deja afuera la mayoría.
6. Sin gramaje, cuidados, ni talle del modelo.
7. Sin reseñas ni prueba social.
8. Sin enlace entre colores de la misma prenda.
9. Agotados sin "avisame", y con cartel de 2x1.
10. Pack con precio distinto por talle, sin guía, y sin ventaja frente al 2x1.
11. Guía como imagen: no se adapta, no la lee un lector de pantalla ni se puede usar para recomendar talle.
12. Talle S preseleccionado: facilita comprar el equivocado.
13. WhatsApp sin enlace; menú escondido en computadora.

## 15. Componentes observados

| Componente | Dónde | Qué resuelve | Prioridad |
|---|---|---|---|
| Variantes talle + color con stock propio | Ficha | Base de vender ropa | Imprescindible |
| Talle agotado tachado y botón "Sin stock" | Ficha | No frustrar | Imprescindible |
| Guía de talles por categoría, en ventana | Ficha | Dudas y cambios. Hacerla con datos, no con foto | Imprescindible |
| Galería 4:5 con varias fotos y pantalla completa | Ficha | Ver la prenda | Imprescindible |
| Filas de transferencia y cuotas | Ficha | Precio real claro | Imprescindible |
| Barra fija con talle y precio | Ficha celular | Comprar sin volver arriba | Imprescindible |
| Segunda foto al pasar el mouse | Tarjeta | Prenda y calce en un lugar | Imprescindible |
| Filtros por talle, color y precio | Categoría | Encontrar. Contar solo stock real | Imprescindible |
| Etiquetas automáticas (2x1, % OFF, envío gratis, sin stock) | Tarjeta, ficha | Promos a la vista | Imprescindible |
| Política de cambios en la ficha | Acordeón | Confianza | Imprescindible |
| Botón de arrepentimiento | Pie | Obligación legal | Imprescindible |
| Calculadora de envío | Ficha | Costo antes de comprar | Imprescindible |
| Motor 2x1 por categoría | Todo el sitio | Subir unidades por compra | Suma mucho |
| Barra de progreso de envío gratis | Carrito | Subir el monto | Suma mucho |
| Barra de anuncios | Todas | Recordar promos | Suma mucho |
| Banner distinto por pantalla | Portada | Campaña bien encuadrada | Suma mucho |
| Banners de categoría | Portada | Navegar con fotos | Suma mucho |
| Colecciones o drops | Menú, portada | Novedad | Suma mucho |
| Cuenta regresiva atada a la promo | Encabezado | Urgencia honesta: que termine de verdad | Suma mucho |
| Pack con un talle por prenda | Ficha | Vender conjuntos | Suma mucho |
| Relacionados | Ficha | Segunda unidad del 2x1 | Suma mucho |
| Búsqueda con miniaturas | Encabezado | Llegar rápido | Suma mucho |
| Círculos de color en la tarjeta | Categoría | Mostrar variantes | Suma mucho |
| Carrito lateral | Todas | No cortar la recorrida | Suma mucho |
| Precio sin impuestos | Ficha, carrito | Transparencia fiscal | Imprescindible (revisar norma) |
| Carga automática de 12 | Categoría | Recorrer mucho | Opcional |
| Popup de 10% | Todas | Juntar emails; molesta en celular | Opcional |
| Newsletter | Pie | Emails | Opcional |
| Compra rápida en tarjeta | Apagada acá | Comprar sin entrar | Opcional |
| Error 404 con productos | 404 | Recuperar visitas | Opcional |

**No están y convendría sumar [opinión]:** enlace entre colores de la misma estampa, talle y altura del modelo, gramaje y cuidados como campos fijos, "avisame cuando vuelva", reseñas con "¿cómo te quedó?", plazo de entrega junto al botón y WhatsApp con enlace.
