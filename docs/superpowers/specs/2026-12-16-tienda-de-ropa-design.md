# Tienda de ropa: rubro Indumentaria completo y demo con identidad

Estado: **aprobado por el dueño el 2026-12-16**. Referencias: [comparación de DropKings, Fresh Store y Notfancy](../../design/ropa/README.md).

## Para qué

El dueño quiere una demo de ropa, como la del vivero, para mostrar en reuniones y para que después sea fácil crear la tienda de un cliente. La vara que puso: que la demo quede **a la par** de esas tres marcas. Lo que hoy falta no son solo funciones, también identidad.

**Sale bien si:**
- Puesta al lado de las tres en un celular, no parece la versión barata.
- Un cliente de ropa sale armado desde Superadmin → Demos con nombre, logo y color, sin tocar código.
- Las otras tiendas (vivero, growshop, `/rollup`, La Esquina) se ven y cobran igual que antes.

**No entra ahora:** recomendador de talle por altura y peso, "vestilo con…", cuenta regresiva, newsletter, fotos de clientes, cálculo de envío por código postal. El botón de arrepentimiento es de toda la plataforma y va como trabajo aparte.

**No queremos:** marcas o personajes ajenos, urgencia falsa, letra de menos de 13 px, talle preseleccionado, ni precios que cambien según la página.

## Caminos considerados

| Camino | Por qué sí o no |
|---|---|
| **A. Rubro completo con demo encima** (elegido por el dueño) | Todo queda en la plataforma y se maneja desde el panel |
| B. Solo una demo linda | Rápido, pero sin guía de talles ni 2x1 no llega a la par |
| C. Plantilla aparte para streetwear | Dos diseños para mantener. Se toma su idea como un estilo más |

## 1. Identidad

### Estilo "Urbana" (nuevo, se elige en Panel → Diseño)
Es la cuarta opción junto a Moderna, Clásica y Amigable, y la que trae por defecto Indumentaria.
- **Color:** negro, blanco y gris de foto `#F1F1EF`. Los botones son negros. El color de la marca queda reservado para promos, descuentos y la barra de anuncios.
- **Letra:** Archivo, que ya está cargada. Títulos anchos y muy gruesos, textos normales. No se suma otra fuente.
- **Formas:** esquinas rectas, sin sombras, líneas finas.
- **Fotos verticales 4:5** en grilla, ficha y carrito. Las demás tiendas siguen cuadradas.
- **Portada:** imagen a todo el ancho con el título encima, con versión horizontal y vertical. Sigue así: novedades, categorías con foto grande, banda de promo, colección, más productos, texto de marca, local.
- **Barra de anuncios** en movimiento, quieta si el sistema pide menos animación.

### Marca de la demo
Inventada y reemplazable en un minuto. Propuesta: **SIESTA**, ropa urbana de pueblo.
- **Idea:** la hora en que todo cierra y la calle queda para los que no duermen.
- **Color:** naranja de sol de las tres de la tarde, `#FF4B1F`.
- **Logo:** solo letras, en Archivo ancha, como SVG propio.
- **Voz:** corta, rioplatense, con humor seco. "Abrimos cuando baja el sol." "Para la vereda, la plaza y lo que pinte."
- **Colecciones:** "Drop 01: Hora de la siesta" y "Básicos".
- **Dirección web:** `/ropa-de-muestra`.

No se verificó si "Siesta" está registrada como marca. Alcanza para una demo, no para vender.

## 2. Elegir bien

- **Talle sin preseleccionar.** El botón dice "Elegí un talle". Con un solo talle, queda elegido.
- **Guía de talles con datos.** Tablas por tipo de prenda, editables en el panel (nuevo: Productos → Guías de talles) y asignadas a una categoría o a un producto. Se abre en una ventana al lado del selector y marca el talle elegido. Vienen cargadas: remera oversize, remera clásica, buzo, pantalón y calzado.
- **Fotos por color.** En el formulario, a cada foto se le puede decir de qué color es. Al elegir el color, la galería va a esa foto, y esa es la que entra al carrito y al pedido.
- **Muestras de color.** Círculos en la ficha, y más chicos en la tarjeta si hay 2 o más. El color sale del nombre ("Negro", "Crudo"…); uno desconocido se muestra con texto.
- **Filtros por talle y color.** Solo cuentan variantes con stock. Con talle M y color Negro, tiene que haber M negro.
- **Ficha de la prenda:** calce, género, tela, gramaje, cuidados y "Modelo: mide 1,78 y usa M". Calce y género también filtran; una prenda Unisex aparece en Hombre y en Mujer.
- **Orden de la ficha:** precio, transferencia, cuotas, promo, color, talle con guía, botón con el precio. Descripción, cuidados, envíos y cambios van en acordeones.

## 3. Comprar rápido

- **Compra rápida.** El "+" de la tarjeta abre una ventana (en celular, hoja desde abajo) con color, talle y botón. Sirve para cualquier producto con variantes, de cualquier rubro.
- **Barra fija en celular** con los talles adentro. Sin talle elegido, el botón los señala en vez de quedar muerto.

## 4. Vender más

### Promociones (nuevo: Panel → Promociones)
Un solo motor con dos tipos:
- **Llevá N, pagá M** (2x1, 3x2).
- **Llevá N por $X** (packs: "3 básicas por $62.000", con talles y colores libres).

Reglas:
- Se aplica a categorías o a productos elegidos, y puede tener fecha de fin. Al vencer, deja de aplicarse de verdad.
- En un N por M, las gratis son siempre las más baratas de cada grupo.
- Cada unidad entra en una sola promo. Si hay más de una posible, se arma la combinación que más le conviene al cliente dentro de cada promo, en el orden que fija el comercio.
- Una promo de packs nunca sube el precio: si el grupo suelto es más barato, no se aplica.
- Los combos actuales no entran en promociones.
- Se suma al descuento por transferencia. **No** se suma a cupones ni al descuento por referido: si hay cupón, se usa lo que más descuente.
- El envío gratis y el tope de puntos se calculan sobre lo que queda **después** de la promo.
- El cálculo está en una función única, usada por carrito, checkout y pedido. El servidor siempre recalcula.
- En el pedido se guarda el nombre de la promo y cuánto descontó, y se ve en el panel y en la página del cliente.
- Se muestra como etiqueta en la tarjeta, cartel en la ficha y aviso en el carrito ("Sumá 1 remera más y es gratis").

### Cuotas
El comercio carga cuántas cuotas sin interés ofrece (Panel → Pagos). Se ve "3 cuotas sin interés de $X" en tarjeta y ficha. Es informativo: las cuotas se configuran en su Mercado Pago, y el panel lo aclara.

### Colecciones
Nuevo: Panel → Colecciones. Nombre, texto, imagen y productos. Cada una tiene su página y puede salir en la portada y en el menú.

## 5. Catálogo y demo

- **Categorías:** Remeras, Buzos, Pantalones, Camperas, Calzado, Accesorios.
- **16 productos**, 8 de ellos en dos colores. Remeras, buzos y pantalones con nombre y texto de la marca; jeans, campera y zapatillas más neutros, para que también le sirva a un local clásico.
- **Stock variado:** algunos talles agotados y alguno con pocas unidades, para mostrar el tachado y el aviso de reposición.
- **Promos cargadas:** 2x1 en remeras, "3 básicas por $62.000" (los básicos van en su propia categoría, así no chocan), 15% por transferencia, 3 cuotas y envío gratis desde $80.000. Precios de referencia de las tres tiendas.
- **Páginas:** cambios (por talle, 30 días), envíos y quiénes somos.
- **Cliente nuevo:** al crear una demo de Indumentaria salen el estilo, las categorías, las guías, la promo y los productos. La marca SIESTA queda solo en la demo pública; el resto usa nombres neutros.
- **Landing:** "Ropa y regalería" enlaza a la demo. **Mapa:** se suma como tienda de muestra.

## 6. Fotos

El dueño pidió usar las que ya se encontraron y él completa el resto. Se buscó en Openverse, solo CC0.

**Ya están (todas CC0, revisadas a ojo):**

| Uso | Foto | Página |
|---|---|---|
| Gorro de lana | Gorro crudo con pompón | https://www.rawpixel.com/image/6042659/photo-image-public-domain-free |
| Sweater a rayas | Doblado, fondo claro | https://www.rawpixel.com/image/5921020/photo-image-public-domain-fashion-free |
| Zapatilla blanca | Lisa, sin marca | https://www.rawpixel.com/image/11524416/white-sneaker-with-pink-led-lights |
| Bolso de cuero | Fondo blanco | https://www.flickr.com/photos/198895458@N04/53097411519 |
| Cinturón | Cuero marrón | https://stocksnap.io/photo/brown-leather-DFDGN6Q757 |
| Anteojos | Fondo celeste y rosa, hay que recortarlos | https://stocksnap.io/photo/sunglasses-summer-EVAARS1W4M |
| Campera de jean | Puesta, dos fotos; tapar la etiqueta | https://stocksnap.io/photo/blue-denim-UMLWILXWPK y https://stocksnap.io/photo/blue-denim-BWPRK5DEF0 |
| Pantalón chino | Puesto | https://www.rawpixel.com/image/3283318/free-photo-image-man-guy-standing-apparel |
| Jean | Detalle de tela y bolsillo | https://www.rawpixel.com/image/5923353/photo-image-public-domain-fabric-fashion |
| Portada o categoría | Perchero y remeras colgadas | https://www.rawpixel.com/image/3283850/free-photo-image-clothes-closet-dressing-room y https://www.rawpixel.com/image/11515767/t-shirts-hanging-wooden-hangers |

Al usarlas se recortan a 4:5 y se llevan al mismo fondo gris `#F1F1EF`, para que se vean parejas. Varias se bajaron en 960 a 1024 px; se busca el original más grande y, si no está, se usan solo donde no se note. El crédito va a `docs/design/fotos.md`.

**Faltan, y son las que definen la marca (las trae el dueño):**

| Prioridad | Qué | Cómo |
|---|---|---|
| 1 | Remera lisa oversize, de frente: negra, blanca y cruda | Sola, 4:5, desde 1200 × 1500, fondo liso |
| 1 | Buzo con capucha liso: negro y gris | Igual |
| 1 | Portada: alguien con ropa urbana, en la calle | Horizontal 2000 × 900 y vertical 1080 × 1350 |
| 2 | Pantalón cargo o jogging solo | Igual que las remeras |
| 2 | Las mismas prendas puestas | 4:5 |

**Con 5 prendas lisas y la portada alcanza.** Las estampas las hace Claude (letras y dibujos simples de SIESTA) y se montan sobre la prenda lisa, así salen las 6 remeras y los 3 buzos del catálogo con el mismo encuadre. Esto todavía no se probó: se prueba apenas llegue la primera remera.

Tienen que ser de uso libre y sin logos. Las de otras tiendas no sirven. Van en una carpeta, con el producto y el color en el nombre (`remera-lisa__negro.jpg`), y un script las carga.

Sin las de prioridad 1 la demo funciona, pero **no se enlaza desde la landing ni desde el mapa**.

## 7. Qué se toca

- **Base (migraciones que solo agregan):** color en `ProductImage`; tablas `SizeChart`, `Promotion` y `Collection`; guía en `Category` y `Product`; cuotas e imagen vertical de portada en `Store`; promo aplicada en `Order`.
- **Tienda:** tarjeta, ficha, galería, catálogo, carrito, checkout, portada y encabezado.
- **Panel:** formulario de producto, Diseño, Pagos, y las pantallas Guías de talles, Promociones y Colecciones.
- **Riesgo mayor:** las promos cambian cuánto se cobra. Van con pruebas propias del cálculo antes de conectarlas al checkout. Sin promos cargadas, el total tiene que dar igual que hoy.
- **Pruebas:** se escriben pruebas automáticas, pero se despliega y se prueba en el servidor, como pidió el dueño. Las que necesitan base de datos no tienen dónde correr hoy en el servidor; se avisa en cada entrega cuáles no se corrieron.

## 8. Entregas

Cada una queda desplegada y se puede mirar.

1. **Identidad:** estilo Urbana, portada, fotos 4:5 y la demo SIESTA creada.
2. **Elegir bien:** talles, guías, colores, filtros y ficha.
3. **Comprar rápido:** compra rápida y barra del celular.
4. **Promos, cuotas y colecciones.**
5. **Cierre:** fotos cargadas, comparación lado a lado con las tres en celular y computadora, corrección de lo que desentone, y enlace en la landing y el mapa.

## Decisiones tomadas por Claude, para revisar
- Nombre, color y voz de la marca de muestra.
- Packs como promoción y no como producto aparte.
- La promo se suma a la transferencia y no al cupón.
- Un solo producto con varios colores, en vez de uno por color.
