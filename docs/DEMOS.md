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
