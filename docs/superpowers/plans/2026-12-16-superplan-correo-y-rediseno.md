# Superplan: Correo Argentino y rediseño de ArreShop

> **Para quien lo ejecute:** usar superpowers:executing-plans, tarea por tarea. Las casillas marcan el avance.

**Objetivo:** que un comercio cotice, despache y siga envíos de Correo Argentino desde ArreShop, y que la plataforma deje de parecer papel y plantilla.

**Estado:** en marcha. Dirección visual elegida el 16/12/2026: **Vidriera**. Credenciales de MiCorreo: solicitud en curso por el dueño.

**Reemplaza:** las tareas 4 y 5 de `2026-12-10-p4-operacion-pedidos.md` y la dirección "Plano del pueblo" de `DESIGN.md`.

## Reglas para todo el plan
- Trabajo en `v2/p3-ventas`. Pruebas en la copia del VPS, no en local. Se publica al cerrar cada entrega.
- Migraciones solo aditivas. No se restablece ni se edita el contenido de `/rollup`.
- Credenciales cifradas con `src/lib/crypto.ts` o en `/etc/arreshop/arreshop.env`. Nunca en el repo ni en los registros.
- Montos en centavos. Textos en voseo. Celular primero: 360, 390 y 1280 px.
- Sin conexión con el correo, la compra funciona igual que hoy.

---

# Parte A · Correo Argentino

## Qué dice la documentación oficial
Manual de MiCorreo del 18/5/2026 y de PAQ.AR 2.0 de abril de 2023, publicados por el correo.

| | MiCorreo | PAQ.AR 2.0 |
|---|---|---|
| Para quién | Cualquiera con cuenta de MiCorreo | Comercios con acuerdo comercial |
| Cotizar por código postal | **Sí**, a domicilio y a sucursal, Clásico y Expreso | No figura |
| Sucursales por provincia | Sí | Sí |
| Cargar el envío | Sí, pero solo devuelve la fecha | Sí, y devuelve el número de seguimiento |
| Etiqueta en PDF | **No** | **Sí**, 10×15 |
| Cancelar | No figura | Sí |
| Seguimiento | Sí | Sí |
| Límites | 50 kg, 200 cm por lado, 300 cm sumados | Según el acuerdo |
| Acceso | Usuario y clave que entrega el correo, más el `customerId` de cada comercio | `agreement` y clave por comercio |

Prueba: `https://apitest.correoargentino.com.ar/micorreo/v1`. Producción: `https://api.correoargentino.com.ar/micorreo/v1`.

## Decisiones
1. **MiCorreo primero**, porque cotiza y lo puede usar un comercio chico. PAQ.AR después, para quien tenga acuerdo.
2. **Una credencial de ArreShop** para la API y el `customerId` de cada tienda. Si el correo no lo permite, la credencial pasa a ser por tienda; la interfaz ya lo contempla.
3. Para vincular su cuenta, el comerciante escribe email y clave de MiCorreo. Se usan una vez en `/users/validate` y **la clave no se guarda**.
4. El envío se carga con un botón en el pedido, no solo: antes se confirman peso y medidas.
5. Si la cotización falla o tarda más de 4 segundos, se usa la tarifa fija que ya existe. Sin tarifa fija, no se ofrece correo y se explica.

## Qué se averiguó en internet (16/12/2026)
Fuentes: preguntas frecuentes de MiCorreo, ayuda de Tiendanube y código público del plugin del correo para WooCommerce.

- **Después de importar:** el comercio paga en la web de MiCorreo y genera el rótulo en "Mis Envíos > Pagados". El número de seguimiento nace **después del pago**. Lo importado y no despachado se cancela a los 30 días.
- **Armado del paquete** (así lo hace el plugin): se suman los pesos; el alto es la suma del lado menor de cada unidad; largo y ancho son el máximo de los otros dos lados.
- **Código postal:** solo los 4 números.
- **Mínimos:** 10 g y 1 cm por lado. Máximos: 50 kg, 200 cm por lado, 300 cm sumados.
- **Cortes:** hay reportes de respuestas vacías en `/token` y `/rates` durante minutos. El plugin guarda cotizaciones 6 h y sucursales 12 h.
- **Plazos para el comprador:** en sucursal lo guardan 5 días hábiles.
- **Seguro:** según Tiendanube, por ahora no ofrece. No prometerlo.
- **Seguimiento público:** el plugin arma el enlace `https://www.correoargentino.com.ar/formularios/e-commerce?id=` con el número de **pedido**, no el de seguimiento. Probar cuál funciona antes de mostrárselo al comprador.
- El plugin trae credenciales escritas en su código. **No se usan:** son del correo. ArreShop pide las propias.

## Qué falta confirmar con el correo
- [ ] Si una plataforma puede usar una credencial para muchos comercios. Indicio a favor: el plugin separa la credencial de la API del `customerId` de cada tienda, y un usuario reporta que comparten la misma. Sin confirmación oficial.
- [ ] Si el precio de `/rates` incluye IVA. Ninguna fuente lo dice.
- [ ] Con qué identificador se consulta `/shipping/tracking`. Ninguna fuente lo dice.
- [ ] Cuánto tardan en dar las credenciales: hay un reporte de más de una semana sin respuesta (para PAQ.AR).

## Entrega A1 · Base de envíos (no necesita credenciales)

### A1.1 Peso, medidas y dirección completa
- `Product`: `weightGrams`, `heightCm`, `widthCm`, `lengthCm` (todos opcionales). `Store`: `originPostalCode`, `defaultWeightGrams` (500) y medidas por defecto (10×20×30).
- `Order`: `shippingStreet`, `shippingNumber`, `shippingFloor`, `shippingApartment`, `shippingProvince`, `shippingPostalCode`, `shippingAgencyCode`, `shippingAgencyName`. `shippingAddress` sigue guardando el texto completo.
- Crear `src/lib/domain/provinces.ts` (24 códigos del manual) y `src/lib/domain/parcel.ts`: `parcelsFor(lines, defaults): Parcel[]` y `parcelProblem(parcels): string | null`.
- [ ] Tests: producto sin peso usa el de la tienda; un combo suma sus componentes; dos remeras de 30×20×3 dan 30×20×6; más de 50 kg o 300 cm sumados da un motivo en voseo; "B2740" y "2740" son el mismo código postal.

### A1.2 Envíos y seguimiento manual
- Modelo `Shipment`: `orderId` único, `carrier`, `status` (`DRAFT|IMPORTED|IN_TRANSIT|DELIVERED|FAILED`), `service`, `trackingCode`, `cost`, `error`, `events Json`, `lastCheckedAt`.
- El pedido muestra el envío con sus pasos. El comprador ve el código y el enlace al seguimiento oficial.
- [ ] Tests: cargar un código pasa el pedido a "en camino" una sola vez y manda un solo mail.

## Entrega A2 · Cotizar en la compra

### A2.1 Cliente de MiCorreo
- `src/lib/carriers/types.ts`: `Carrier { quote(input): Promise<Rate[]>; agencies(province): Promise<Agency[]>; importShipment(input): Promise<void>; tracking(code): Promise<TrackingEvent[]> }`.
- `src/lib/carriers/micorreo.ts`: token en memoria hasta su vencimiento; ante un 401, un solo reintento; errores traducidos.
- [ ] Tests con respuestas copiadas del manual: `498.06` → `49806`; 401 renueva el token; 402, 422 y tiempo agotado dan `CarrierError` con mensaje claro; ni la clave ni el token aparecen en el error.

### A2.2 Conectar la cuenta
- En Envíos: email y clave de MiCorreo, código postal de origen, paquete por defecto y botón "Probar cotización".
- [ ] Solo el dueño de la tienda puede vincular o desvincular. Cinco intentos por hora.

### A2.3 Elegir envío al comprar
- El comprador escribe el código postal y ve "A domicilio" y "A sucursal" con precio y demora. Para sucursal elige de una lista de las que aceptan retiro, ordenada por localidad.
- Calculadora de envío en la ficha y en el carrito.
- Las cotizaciones se guardan hasta su `validTo`, con 6 horas como máximo; las sucursales, 12 horas. Al confirmar, el servidor usa su propia cotización, nunca el precio del navegador; si cambió, avisa y vuelve a mostrar el total.
- [ ] Tests: cotización vencida se vuelve a pedir; precio alterado en el navegador se rechaza; envío gratis deja $ 0 al comprador y conserva el costo real para el comercio; caída del correo usa la tarifa fija.

## Entrega A3 · Despachar y seguir
- [ ] En el pedido, "Cargar en Correo Argentino" con peso y medidas editables. `extOrderId` es el id del pedido: si el correo contesta "ya fue importada", se toma como cargada y no se duplica.
- [ ] Después: "Pagá e imprimí la etiqueta en MiCorreo", con enlace, y campo para pegar el seguimiento.
- [ ] Tarea periódica: consulta envíos en camino cada 6 horas, actualiza los pasos y deja de consultar al entregarse o a los 45 días.
- [ ] Lista "Para despachar" con los pedidos pagos que van por correo.
- [ ] Prueba completa en el ambiente de prueba del correo, y un envío real con un comercio antes de ofrecerlo a todos.

## Entrega A4 · Etiquetas con PAQ.AR (cuando haya un comercio con acuerdo)
- [ ] Cargar `agreement` y clave, crear la orden, guardar el seguimiento, bajar una o varias etiquetas en PDF y cancelar.

**Nota para producción:** "Envíos por correo" figura en el plan Comercio. La cotización automática respeta ese límite con `planAllows(store, "carrierQuotes")`.

---

# Parte B · Rediseño

## Por qué hoy parece papel y hecho con IA
1. **Todo está teñido del mismo gris verdoso**, separado con líneas finas y sin profundidad. Los colores base se llaman, literalmente, `papel`, `tinta` y `filete`.
2. **La portada es la plantilla de siempre:** etiqueta "Nuevo", panel dibujado con celular encima, grilla de funciones, tres pasos, tres planes con "El más elegido", preguntas y franja final.
3. **Casi no hay fotos ni tiendas reales.** Dos rubros muestran un dibujo de manzanas vacías.
4. **El panel da el mismo peso a 18 secciones.** Todas son la misma caja blanca con borde.
5. **Las tiendas sin fotos muestran iniciales** ("GC", "AD") y una portada con manchas difusas.

## Direcciones: elegida Vidriera (imágenes en `docs/design/direcciones-2026-12/`)
| | Idea | A favor | Riesgo |
|---|---|---|---|
| **Vidriera** (recomendada) | Las tiendas y sus fotos son la marca. El panel toma el color de cada comercio. | Lo más lejos del papel; mejora sola con cada cliente nuevo | Depende de tener buenas fotos |
| **Micro** | Franjas de los micros de larga distancia: azul, amarillo y rojo | La más reconocible, y cuenta bien lo del envío | Fuerte para usar todo el día; compite con el color de cada tienda |
| **Estándar** | Azul, tarjetas blancas, sombras suaves | Familiar y sin sorpresas | Se parece a todas: no arregla lo de "hecho con IA" |

Se descartaron del sorteo de mundos: consola oscura, revista con serifas, risografía, caja de ritmos, tipografía en movimiento y capa textil. Ninguno le habla a un comerciante y dos vuelven al papel.

## Entrega B1 · Sistema
- [ ] Colores, letra, radios y profundidad nuevos en `globals.css`, con nombres por función (`superficie`, `texto`, `accion`, `borde`) en lugar de `papel` y `tinta`. Son 479 usos en 58 archivos: se migran todos y no quedan nombres viejos.
- [ ] Botones, campos, tarjetas, tablas, estados, vacíos y logo. Contraste AA y foco visible.
- [ ] `DESIGN.md` reescrito. Muestrario en `/dev/ui`.

## Entrega B2 · Panel: lo de todos los días
- [ ] **Menú:** Inicio, Pedidos, Productos, Clientes y Tu tienda. Promociones, cupones, colecciones y talles quedan adentro de su sección. Ninguna dirección actual se rompe.
- [ ] **Inicio:** primero qué hay que hacer; después las ventas. El gráfico aparece solo si hay datos para comparar.
- [ ] **Pedidos:** con foto de lo comprado y la acción siguiente a un toque. El pedido se lee en el orden en que se trabaja: preparar, cobrar, despachar.

## Entrega B3 · Panel: el resto
- [ ] Productos y formulario en pasos cortos, con vista previa. Diseño, pagos, envíos, promociones, colecciones, talles, clientes, puntos, reseñas, carritos, páginas, plan y datos.
- [ ] Recorrerlo completo con sesión en una demo: las pantallas de promociones, talles y colecciones nunca se probaron así.

## Entrega B4 · Portada, ingreso y alta
- [ ] Portada nueva con tiendas reales al frente, una compra contada de punta a punta, la cuenta del ahorro y los precios. Sin grilla de funciones ni tres pasos numerados.
- [ ] Ingreso, registro, crear tienda y marco del mapa. El mapa 3D no se toca.
- [ ] Mails con la misma identidad.

## Entrega B5 · Tiendas
- [ ] Producto sin foto: fondo del color de la tienda con el nombre, sin iniciales. Portada sin imagen: color pleno y los productos destacados, sin manchas.
- [ ] El botón de WhatsApp deja de tapar títulos y botones en el celular.
- [ ] Revisar La Esquina, vivero, growshop, SIESTA y Roll Up! antes y después. Con Roll Up!, mostrarle al dueño cómo queda antes de publicar.

## Cierre
- [ ] Capturas antes y después, revisión de accesibilidad y velocidad, y autorevisión del diff.

---

# Orden
1. **A1** y **B1** primero: son la base de todo.
2. **B2**, que ya incluye la pantalla nueva del pedido donde vive el envío.
3. **A2** y **A3**. El código se hace con las respuestas del manual y se activa cuando lleguen las credenciales.
4. **B3**, **B4** y **B5**.
5. **A4**, cuando haya un comercio con acuerdo.

# Lo que más puede fallar
- El comprador pone un código postal inexistente → mensaje claro y las demás formas de entrega siguen disponibles.
- El correo responde lento un viernes a la noche → tarifa fija, sin trabar la compra.
- Productos viejos sin peso → paquete por defecto, y aviso al comerciante de cuáles falta completar.
- Doble toque en "Cargar en Correo" → un solo envío.
- Tienda con color muy claro o muy oscuro en el panel → el texto elige solo el contraste.
