# Demos para reuniones

Una demo es una tienda de muestra que armás en dos minutos para mostrarle ArreShop a un comercio. Tiene productos y pedidos de ejemplo, y en la tienda aparece un aviso de que es una demostración. Los pedidos no son reales, y el pago por CVU se puede simular aunque estés en producción.

Todo se maneja desde **Superadmin → Demos** (`/superadmin/demos`).

## Preparar la demo de un cliente

1. **Crear la demo.** Completá "Nueva demo":
   - el nombre del local, tal cual lo usa el cliente;
   - la dirección web (si la dejás vacía, se arma con el nombre);
   - el rubro;
   - el color de su marca;
   - el WhatsApp, la dirección y la ciudad;
   - una nota que te recuerde para qué reunión es.

   Se crea con los productos de ejemplo del rubro y 3 pedidos en distintos estados.
2. **Cargar el logo.** Usá el campo "Logo" del formulario, en PNG con fondo transparente si podés. Si no lo tenías al crearla, entrá al panel y subilo en **Diseño**.
3. **Ajustar productos.** Con **Entrar al panel** quedás como dueño de la demo. Cambiá precios, sacá lo que el cliente no vende y subí 2 o 3 fotos suyas: es lo que más impacta. Al entrar al panel salís del superadmin, así que para volver tocá "Salir" y entrá de nuevo con tu usuario.
4. **Resetear después de la reunión.** En la lista de demos tocá **Resetear** y confirmá. Se borran los pedidos, los clientes, los cupones y tus cambios, y vuelve a los productos y pedidos de ejemplo. Si la demo ya no sirve, **Borrar** la elimina junto con su usuario oculto.

> No cargues en una demo datos reales de clientes del comercio, como nombres de compradores o teléfonos.

## Guion de 10 minutos

| Minuto | Qué mostrar | Qué decir |
|---|---|---|
| 0–2 | Abrí la tienda de la demo en tu celular y pasáselo. | "Así la ven tus clientes. Es tu marca, tus colores y tus productos." |
| 2–4 | **Comprar desde el celular:** agregar una planta, ir al carrito y elegir retiro o envío por zona, y pagar por transferencia. | "Tu cliente te transfiere directo a tu cuenta. Nosotros no tocamos la plata." |
| 4–6 | **Ver el pedido en el panel**, en la compu o en otro celular. El pedido nuevo aparece arriba, con el monto exacto y la referencia. | "Te llega al panel y al mail. Sabés qué transferencia es de qué pedido." |
| 6–7 | **Marcar pagado** y después "Preparado". Mostrá la línea de tiempo del pedido. | "Tu cliente ve el estado de su pedido en el mismo link." |
| 7–8 | **La ficha de cuidados:** abrí una planta y mostrá luz, riego y si es apta mascotas, y los filtros del catálogo. | "Esto te ahorra contestar las mismas preguntas por WhatsApp." |
| 8–10 | **El 0% de comisión:** abrí la landing en "La cuenta" y cargá en la calculadora lo que vende por mes. | "Pagás un abono fijo. Lo que vendés es tuyo." |

Cerrá con la prueba de 14 días sin tarjeta y ofrecé ayudarlo a cargar los primeros productos.

## Demos con secciones y +18

Algunos rubros vienen armados para comercios que venden cosas para mayores de edad:

- **Vivero y growshop** separa la tienda en dos **secciones**, *Vivero* y *Grow*, con una tarjeta grande por sección en la portada. Las dos están abiertas: fertilizantes, medición, indoor y clima se ven y se compran sin pedir la edad. Solo la categoría *Parafernalia* es +18: al entrar ahí, la tienda pide una sola vez que el cliente confirme que es mayor de 18. Hasta que confirma, esas fotos no se muestran y esos productos no aparecen en Destacados ni en "Te puede interesar".
- **Growshop** pide +18 apenas se entra a la tienda. Después de confirmar, todo se ve normal.

Cualquier comercio puede hacer lo mismo desde el panel: en **Categorías** crea secciones, marca una como +18 y elige la sección de cada categoría. En **Diseño** activa "Pedir +18 al entrar a la tienda".

En el guion, después de mostrar una compra del vivero: "Mirá: el grow está a la vista, y solo la parafernalia te pide la edad, una sola vez. No hace falta armar otra tienda".

## Tiendas de ropa

La demo pública es **SIESTA** (`/ropa-de-muestra`), una marca inventada con el estilo *Urbana*. Usa el rubro **Indumentaria**, que ya trae talles, colores, guías de medidas y filtros.

### Armar la tienda de un cliente

1. **Crear la demo** con el rubro Indumentaria y el color de su marca. Viene con 18 productos neutros (sin la marca SIESTA), un 2x1, un pack, una colección y 3 cuotas. Esas promos se cargan solo en las demos: una tienda real empieza sin ninguna.
2. **Diseño:** elegí *Urbana*, subí el logo y dos portadas: una horizontal de 2000 × 900 px y otra vertical de 1080 × 1350 px para el celular. Es lo que más cambia la tienda.
3. **Productos:** cargá sus prendas con las opciones *Color* y *Talle*. En cada foto elegí qué color muestra: cuando el cliente toca ese color, la tienda salta a esa foto. Completá calce y género, que son filtros.
4. **Guías de talles:** cambiá las medidas de muestra por las suyas y elegí en qué categorías va cada guía. No publiques la tienda con las medidas de muestra.
5. **Promociones:** "Llevá 2, pagá 1" o "Llevá 3 por $X", por categoría o por producto. No se suman con cupones (queda lo que más le conviene al comprador); el descuento por transferencia sí se suma.
6. **Colecciones:** una página por lanzamiento, con link propio para compartir en Instagram.
7. **Pagos:** en "Anunciar cuotas" poné solo las que el comercio tenga activas en Mercado Pago. Es un cartel: no activa nada.

Qué fotos pedirle: cada prenda de frente y de espalda sobre fondo liso, una puesta, y un detalle de la tela. Todas con la misma proporción.

### Actualizar la demo SIESTA en el servidor

```bash
cd /srv/arreshop/web
sudo -u arreshop -H bash -c 'set -a; . /etc/arreshop/arreshop.env; set +a; npx tsx scripts/demos-ropa.ts --restablecer'
```

Sin `--restablecer` solo la crea si no existe.

### Crear las demos de grow en el servidor

En producción el seed no carga demos, así que se crean con un script. Se puede correr las veces que haga falta: si una demo ya existe, no la toca.

```bash
ssh vps
cd /srv/arreshop/web
# demo pública /growshop-de-muestra
sudo -u arreshop -H bash -c 'set -a; . /etc/arreshop/arreshop.env; set +a; npx tsx scripts/demos-grow.ts'
# además, la tienda de Roll Up! con su logo (el archivo se copia a las imágenes subidas, nunca al repo)
sudo -u arreshop -H bash -c 'set -a; . /etc/arreshop/arreshop.env; set +a; npx tsx scripts/demos-grow.ts --rollup --logo /tmp/rollup-logo.jpg'
```

### Ponerle fotos a una demo

Para que una demo no tenga productos sin foto, juntá las fotos en una carpeta, cada una con el nombre del link del producto (por ejemplo `carpa-indoor-80-80-160-cm.jpg`), y corré:

```bash
sudo -u arreshop -H bash -c 'set -a; . /etc/arreshop/arreshop.env; set +a; npx tsx scripts/attach-images.ts --store rollup --dir /tmp/fotos'
```

Solo completa los productos que no tienen foto. Las fotos quedan como imágenes subidas de esa tienda, no en el repositorio. **Restablecer la demo las borra**, porque vuelve a las muestras del rubro.
