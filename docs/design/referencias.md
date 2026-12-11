# Referencias de diseño — 2026-12-11

Estudio de tiendas y plataformas reales (texto de las páginas vía WebFetch; el layout renderizado no siempre se pudo observar: "n/o").
Se toman **patrones**, nunca marca, textos ni gráfica.

## A. Tiendas
| Tienda | Rubro / plataforma | Qué se ve |
|---|---|---|
| [Vivero Verde Vida](https://viveroverdevida.com.ar/) | Vivero, WooCommerce | Barra de anuncio "Envío GRATIS en Gran Mendoza > $70.000". Categorías por tipo de planta (Árboles, Suculentas y Cactus, Rosales), Combos, Macetas, Tierra, Fertilizantes. Portada: hero → combos (3x2, 2x1) → plantas de interior → gift card → macetas → consejos. WhatsApp para lo que no está en la tienda. |
| [Vivero Spinelli](https://www.viverospinelli.com.ar/) | Vivero, Tiendanube | ~14 categorías en un desplegable. El carrito calcula envío por código postal. Retiro en sucursales. Botón de arrepentimiento. Portada: carrusel → banners de servicio → 3 tarjetas grandes de categoría → promos → destacados. |
| [Mini Ánima](https://www.minianima.com.ar/) | Indumentaria infantil, Tiendanube | **Precio tachado → precio → "$X con transferencia" en negrita → cuotas**, todo en la tarjeta. Barra rotativa de beneficios. Íconos circulares de categoría y "Comprá por talle". Carrito en cajón con calculador de CP. Prueba social con números reales (4,9★, pedidos, recompra). |
| [Cardón](https://www.cardon.com.ar/) | Indumentaria local, Tiendanube | Carrito con umbral de envío gratis. Las tarjetas cargan swatches, talle, cantidad y stock: **demasiado**. |
| [Cataleia](https://www.cataleia.com.ar/) | Indumentaria, Tiendanube | Barra de promos rotativa, etiqueta "Envío gratis" en cada tarjeta, franja de beneficios. |
| [María Cher](https://www.maria-cher.com.ar/) | Indumentaria, Tiendanube | Cajón "Mi carrito" con **barra de progreso de envío gratis**. Link "¿Tenés dudas?" a WhatsApp en cada tarjeta. |
| [Garmin AR](https://www.garmin.com.ar/) | Marca grande, Tiendanube | Banners por categoría, franja de 3 confianzas, cajón con CP. "Pago único −25%" como precio más bajo. |

## B. Landings de plataformas
| Plataforma | Hero | Prueba | Precios | Imágenes |
|---|---|---|---|---|
| [Tiendanube](https://www.tiendanube.com/) | Genérico ("para vender más") | Números grandes, marcas | 5 planes en la home, "Más elegido", toggle anual | Mockups de tiendas reales |
| [Jumpseller](https://jumpseller.com.ar/) | "Imaginá tu tienda… creala" | Cifras + "soporte humano" | Escondidos tras un link | Paredes de capturas |
| [Shopify AR](https://www.shopify.com/ar) | Lenguaje IA/enterprise | Marcas globales | Página aparte | Fotos de comerciantes |

## C. Paneles
- **[Shopify](https://help.shopify.com/en/manual/shopify-home):** navegación en 3 grupos (núcleo / canales / configuración). Home = métricas de 30 días + **tareas con contador** (por preparar, por cobrar) + tarjetas de ayuda.
- **[Tiendanube app](https://ayuda.tiendanube.com/es_AR/160400-por-tiendanube/como-gestionar-mi-tiendanube-desde-la-aplicacion-movil):** lista de ventas con búsqueda, filtros, acciones masivas y detalle. Pagos y plan solo en desktop.

## Qué adoptamos
1. **"$X con transferencia"** en negrita en cada tarjeta y en la ficha. Es *nuestro* diferencial (0% comisión) y casi nadie lo muestra bien.
2. Barra de beneficios corta y **una sola fuente de verdad** (los mismos datos en la barra, el carrito y la ficha).
3. Carrito en **cajón** con barra de progreso de envío gratis y opciones de entrega.
4. WhatsApp a mano: flotante y "¿Tenés dudas?" en la ficha. Así vende el comercio de pueblo.
5. Landing con **capturas reales** de tiendas hechas con MiTienda, precios visibles en la home, "0% comisión" demostrado con números (calculadora).
6. Portada de vivero: categorías por tipo de planta, combos, consejos, entrega local.
7. Selector temático tipo "Comprá por luz / por lugar" (se conecta con los filtros de la ficha de cuidados de P2).
8. Panel: home con **tareas con contador** + métricas. Lista de pedidos pensada para el celular, con filtros.
9. Prueba social real (cuando exista): reseñas (P3), pedidos.

## Qué evitamos
1. Heros genéricos sin producto ("vendé más", "potenciá tu negocio").
2. Prueba hecha solo de logos.
3. Tarjetas sobrecargadas (swatches + talle + cantidad + stock).
4. Menús con 14+ categorías en el celular.
5. Precios escondidos o "consultanos".
6. Datos de confianza que se contradicen entre secciones.
