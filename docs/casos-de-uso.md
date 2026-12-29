# Casos de uso de ArreShop

Qué puede hacer cada persona en ArreShop, en qué estado está cada cosa y qué decidimos dejar afuera.
Sirve para que los dos (y nuestros Claude) veamos de un vistazo qué está hecho, qué falta y qué no se hace.

Relevado contra el código el 2026-12-29 (rama `main` en `4bc617e`).

## Cómo se usa

- **Cada PR que agrega, cambia o saca una función actualiza su fila acá**, en el mismo PR, igual que el `CHANGELOG.md`.
- Si algo se descarta, no se borra la fila: pasa a **Descartado** con la fecha y el motivo.
- Los casos nuevos se numeran a continuación del último de su grupo (no se reusan números).

**Estados**

| Estado | Qué quiere decir |
|---|---|
| ✅ Hecho | Funciona en `main`. |
| 🟡 A medias | Existe, pero le falta una parte (se dice cuál). |
| 🧪 Simulado | Anda con un proveedor de prueba; falta conectar el real. |
| ⏳ Planeado | Está en un plan, no hay código. |
| ⛔ Descartado | Se decidió no hacerlo (por ahora). |

## Quiénes usan ArreShop

| Persona | Quién es | Dónde entra |
|---|---|---|
| **Comerciante** | El dueño o encargado de un local de Arrecifes. Opera desde el celular, con poco tiempo. | `/admin` |
| **Comprador** | Un vecino que compra en la tienda de un local. | `/{tienda}` |
| **Vecino** | Cualquiera que mira la portada o el mapa sin comprar todavía. | `/`, `/mapa` |
| **Dueño de la plataforma** | Nosotros: cobramos el abono, armamos demos y damos soporte. | `/superadmin` |
| **Sistema** | Tareas automáticas y avisos de terceros (cron, webhooks). | `/api/...` |

---

## Vecino (portada y mapa)

| # | Caso de uso | Estado | Dónde | Notas |
|---|---|---|---|---|
| V-01 | Conocer ArreShop: qué es, precios y preguntas | ✅ | `/` | Dirección visual "Rotulación". |
| V-02 | Armar una tienda de prueba en la portada (nombre, rubro, color) y verla en un celular | ✅ | `/` | El "armador". |
| V-03 | Ver el mapa de Arrecifes y entrar a un local tocándolo | 🟡 | `/mapa` | Anda, con día y noche reales. Las ubicaciones están fijas en `src/lib/mapa.ts` por slug; falta que cada tienda cargue su lat/lng. |
| V-04 | Pedir sumar su local al mapa | ✅ | `/mapa` | Link al alta. |
| V-05 | Leer términos y privacidad | ✅ | `/terminos`, `/privacidad` | |

## Comprador (tienda pública)

| # | Caso de uso | Estado | Dónde | Notas |
|---|---|---|---|---|
| B-01 | Ver la tienda con la marca del local (color, letra, logo, portada) | ✅ | `/{tienda}` | Portada por bloques ordenables. |
| B-02 | Buscar y filtrar productos (categoría, precio, talle, color) | ✅ | `/{tienda}/productos` | Buscador con sugerencias. |
| B-03 | Ver un producto con fotos, variantes, stock y guía de talles | ✅ | `/{tienda}/productos/{slug}` | |
| B-04 | Ver una colección (temporada, regalos) | ✅ | `/{tienda}/colecciones/{slug}` | |
| B-05 | Entrar a una tienda +18 confirmando la edad | ✅ | tiendas Grow | Solo secciones Grow; fertilizantes van en Vivero (abierto). |
| B-06 | Armar el carrito con promociones (2x1, 3x2, packs) aplicadas solas | ✅ | `/{tienda}/carrito` | |
| B-07 | Comprar en una sola página: datos, envío y pago | ✅ | `/{tienda}/checkout` | Todo se recalcula en el servidor (`src/lib/checkout.ts`). |
| B-08 | Usar un cupón de descuento | ✅ | checkout | |
| B-09 | Pagar por transferencia al alias o CBU del local | ✅ | checkout | Monto exacto, sin centavos ni código en el concepto (ver "Para revisar"). |
| B-10 | Pagar con un CVU único por pedido que se aprueba solo | 🧪 | checkout | Proveedor simulado con botón "Simular transferencia". Falta contratar un PSP real. |
| B-11 | Pagar con Mercado Pago (credenciales del local) | ✅ | checkout | MP cobra su comisión; nosotros no sumamos nada. |
| B-12 | Pagar en efectivo al retirar | ✅ | checkout | |
| B-13 | Elegir retiro en el local, zona de envío o correo con tarifa fija | ✅ | checkout | Cotizar Correo Argentino en vivo: ver C-31. |
| B-14 | Seguir el pedido por pasos y copiar los datos de pago | ✅ | `/{tienda}/pedido/{token}` | Con botón de WhatsApp. |
| B-15 | Recibir mails cuando cambia el estado del pedido | 🟡 | — | Sin SMTP configurado los mails solo salen en la consola. |
| B-16 | Volver a un carrito abandonado desde el link del recordatorio | ✅ | `/{tienda}/carrito/r/{token}` | |
| B-17 | Sumar y canjear puntos, e invitar a otros | ✅ | `/{tienda}/puntos` | Fidelización con referidos, no afiliados con comisión en dinero. |
| B-18 | Pedir aviso cuando vuelve el stock | ✅ | ficha de producto | |
| B-19 | Opinar sobre una compra | ✅ | `/{tienda}/opinar/{token}` | Se pide a los 3 días de entregado. |
| B-20 | Arrepentirse de una compra (10 días) | ✅ | `/{tienda}/arrepentimiento` | Botón de arrepentimiento obligatorio. |
| B-21 | Leer páginas informativas del local (cómo comprar, cambios) | ✅ | `/{tienda}/p/{slug}` | |
| B-22 | Entrar a la tienda con dominio propio (`tutienda.com.ar`) | ⏳ | — | Solo existe la columna `Store.customDomain`: ningún código la lee todavía (no hay middleware que la resuelva). Va en el plan más caro. |

## Comerciante (panel `/admin`)

**Cuenta y alta**

| # | Caso de uso | Estado | Dónde | Notas |
|---|---|---|---|---|
| C-01 | Registrarse e ingresar | ✅ | `/registro`, `/login` | |
| C-02 | Recuperar la contraseña | ✅ | `/recuperar` | |
| C-03 | Crear la tienda en 3 pasos con productos de ejemplo del rubro | ✅ | `/admin/crear-tienda` | Rubros con muestras: ropa, vivero/growshop, almacén. Los demás entran como "Otro rubro". |
| C-04 | Cambiar el rubro de una tienda ya creada | ⏳ | — | Hoy solo desde la base. Pendiente de decisión (ver `docs/superpowers/pendientes-del-duenio.md`). |
| C-05 | Ver y pagar su plan | 🟡 | `/admin/plan` | Muestra el plan; el pago del abono lo registra el dueño a mano (D-03). |

**Día a día**

| # | Caso de uso | Estado | Dónde | Notas |
|---|---|---|---|---|
| C-10 | Ver el inicio: ventas, pedidos, ticket promedio, visitas y checklist de puesta a punto | ✅ | `/admin` | Comparado con el mes anterior. |
| C-11 | Gestionar pedidos por estado (confirmar pago, preparar, listo, enviado, entregado, cancelar) | ✅ | `/admin/pedidos` | Cancelar repone el stock; cada cambio avisa al cliente. |
| C-12 | Cargar una venta de mostrador o de WhatsApp | ✅ | `/admin/vender` | Descuenta stock y suma en reportes. |
| C-13 | Recuperar carritos abandonados (mail automático o WhatsApp) | ✅ | `/admin/carritos` | |
| C-14 | Atender arrepentimientos | ✅ | `/admin/arrepentimientos` | |
| C-15 | Ver reportes de ventas y exportarlos | ✅ | `/admin/reportes`, `/admin/exportar/ventas` | |
| C-16 | Recibir un aviso al instante cuando entra un pedido | ⏳ | — | Guardado para una futura app de celular (P4, push). |
| C-17 | Imprimir el pedido en una impresora térmica | ⏳ | — | Plan P4. |

**Productos**

| # | Caso de uso | Estado | Dónde | Notas |
|---|---|---|---|---|
| C-20 | Cargar y editar productos (hasta 10 fotos, variantes, stock, SKU, precio tachado, destacados, duplicar) | ✅ | `/admin/productos` | |
| C-21 | Escribir la descripción con IA ("Escribirla por mí") | 🟡 | ficha de producto | Solo aparece con `ANTHROPIC_API_KEY`; cuesta por uso. |
| C-22 | Ordenar categorías | ✅ | `/admin/categorias` | |
| C-23 | Armar colecciones | ✅ | `/admin/colecciones` | |
| C-24 | Cargar guías de talles | ✅ | `/admin/talles` | Solo en rubros con talles. |
| C-25 | Cambiar muchos precios de una vez, con vista previa y deshacer | ✅ | `/admin/precios` | |
| C-26 | Crear promociones (2x1, 3x2, "3 por $X") | ✅ | `/admin/promociones` | |
| C-27 | Crear cupones (%, monto fijo, envío gratis, mínimo, límite, vencimiento) | ✅ | `/admin/cupones` | |
| C-28 | Cargar o editar productos desde Excel / Google Sheets | ✅ | `/admin/planilla` | Con planilla de ejemplo. |
| C-29 | Armar combos de productos | ✅ | ficha de producto | |

**Envíos**

| # | Caso de uso | Estado | Dónde | Notas |
|---|---|---|---|---|
| C-30 | Configurar retiro, zonas con precio, envío gratis desde un monto y correo con tarifa fija | ✅ | `/admin/envios` | |
| C-31 | Cotizar Correo Argentino (MiCorreo) en la compra | ⏳ | — | Superplan correo, entrega A2. Espera credenciales de MiCorreo. |
| C-32 | Cargar el envío en Correo Argentino, imprimir la etiqueta y seguirlo solo | ⏳ | — | Entregas A3/A4. |
| C-33 | Cargar el código de seguimiento a mano | ✅ | pedido | |
| C-34 | Despachar con Andreani | ⏳ | — | Su API pide ~300 envíos por mes; queda para más adelante. |

**Clientes y fidelización**

| # | Caso de uso | Estado | Dónde | Notas |
|---|---|---|---|---|
| C-40 | Ver clientes, cuánto gastó cada uno y escribirles por WhatsApp | ✅ | `/admin/clientes` | |
| C-41 | Configurar el programa de puntos | ✅ | `/admin/puntos` | Por defecto: 1 punto cada $100, 1 punto = $1, vencen a los 12 meses. |
| C-42 | Moderar reseñas | ✅ | `/admin/resenas` | |

**Tienda**

| # | Caso de uso | Estado | Dónde | Notas |
|---|---|---|---|---|
| C-50 | Personalizar el diseño con vista previa en vivo | ✅ | `/admin/diseno` | Color, letra, logo, portada, barra de anuncios. |
| C-51 | Elegir medios de pago | ✅ | `/admin/pagos` | |
| C-52 | Publicar el catálogo en Google, Instagram y Facebook | ✅ | `/admin/difusion` | Feed en `/{tienda}/catalogo.xml`. |
| C-53 | Escribir páginas informativas | ✅ | `/admin/paginas` | |
| C-54 | Cargar los datos del local | ✅ | `/admin/configuracion` | Falta la ubicación para el mapa (V-03). |
| C-55 | Sumar empleados con permisos | ⏳ | — | Plan P4 (`StoreMember`). Hoy hay un solo dueño por tienda. |

## Dueño de la plataforma (`/superadmin`)

| # | Caso de uso | Estado | Dónde | Notas |
|---|---|---|---|---|
| D-01 | Ver todas las tiendas con su abono, ingreso mensual y lo vendido | ✅ | `/superadmin` | |
| D-02 | Cambiar el plan de una tienda, suspenderla o reactivarla | ✅ | `/superadmin` | |
| D-03 | Registrar el pago del abono | 🟡 | `/superadmin` | A mano. No hay cobro automático del abono. |
| D-04 | Editar planes (precio, límite de productos, beneficios) | ✅ | `/superadmin/planes` | Se ven en la portada y en el panel. |
| D-05 | Crear, entrar, resetear y borrar demos para reuniones | ✅ | `/superadmin/demos` | Guion en `docs/DEMOS.md`. |
| D-06 | Sumar una tienda al mapa | 🟡 | `src/lib/mapa.ts` | Hoy se agrega a mano en el código (ver V-03). |
| D-07 | Configurar el dominio propio de una tienda | ⏳ | — | Ver B-22: falta que la app resuelva el dominio, además del certificado en Caddy. |

## Sistema (tareas automáticas e integraciones)

| # | Caso de uso | Estado | Dónde | Notas |
|---|---|---|---|---|
| S-01 | Mandar recordatorios de carrito abandonado | ✅ | `src/lib/jobs/abandoned-carts.ts` | Lo dispara `POST /api/cron/run` cada 10 min en producción. |
| S-02 | Pedir reseñas después de la entrega | ✅ | `src/lib/jobs/review-requests.ts` | |
| S-03 | Avisar que volvió el stock | ✅ | `src/lib/jobs/stock-alerts.ts` | |
| S-04 | Aprobar un pedido cuando llega la transferencia al CVU | 🧪 | `/api/webhooks/cvu/{proveedor}` | Simulado. |
| S-05 | Actualizar un pedido con el aviso de Mercado Pago | ✅ | `/api/webhooks/mercadopago` | |
| S-06 | Llevar todo cambio de stock por un libro de movimientos | ✅ | `src/lib/stock.ts` | Único camino para tocar el stock. |
| S-07 | Guardar cifradas las credenciales de terceros | ✅ | `src/lib/crypto.ts` | Con `APP_SECRET`. |
| S-08 | Ofrecer las tiendas a Google (sitemap, robots) sin las demos | ✅ | `sitemap.ts`, `robots.ts` | |
| S-09 | Seguir los envíos del correo cada 6 horas | ⏳ | — | Entrega A3. |

---

## Planeado, sin empezar

| Parte | Qué es | Plan | Qué la frena |
|---|---|---|---|
| P4 | Tickets térmicos, empleados con permisos y avisos push al comercio | `docs/superpowers/plans/2026-12-10-p4-operacion-pedidos.md` | Nada; no se arrancó. Las tareas 4 y 5 (envíos) pasaron al superplan del correo. |
| P5 | **ArreShop Caja**: app de Windows para el mostrador, con lector de códigos, sin internet y stock sincronizado | `docs/superpowers/plans/2026-12-10-p5-caja-escritorio.md` | Depende de P4 (tickets). Certificado de firma opcional y pago. |
| Correo | Cotizar, despachar y seguir con Correo Argentino | `docs/superpowers/plans/2026-12-16-superplan-correo-y-rediseno.md` | Credenciales de MiCorreo. |
| Panel | Llevar todas las pantallas del panel al estilo nuevo y probarlas en un celular real | `docs/superpowers/plans/2026-12-18-lavado-de-cara.md` | Nunca se probó con una sesión real en el celular. |
| Fotos | Fotos nuevas para las vidrieras y las demos | mismo plan | Clave de imágenes. |

## Descartado o fuera de alcance

| Qué | Desde | Por qué |
|---|---|---|
| Comisión por venta | siempre | Es el argumento del producto: abono fijo, la plata va directo al comercio. |
| Otras ciudades | 2026-12-18 | El producto es solo para Arrecifes. |
| Centavos al azar en las transferencias | 2026-12-18 | Se reemplazó por un código y después se sacó también el código: el monto es exacto. |
| Código en el concepto de la transferencia | 2026-12-18 | El dueño lo descartó (`PRODUCT.md`). |
| Estética "Plano del pueblo" y "Vidriera" | 2026-12-16 / 2026-12-18 | "Parece papel y hecho con IA"; quedó "Rotulación". |
| Hitos 3D en el mapa (iglesia, plaza) | 2026-12 | Solo se levantan los locales afiliados. |
| Tiendas demo en la portada y el mapa | 2026-12-18 | Vuelven cuando haya varias tiendas reales. |
| Facturación electrónica ARCA/AFIP | 2026-12-10 | No-objetivo por ahora. |
| Cobrar con posnet desde la Caja | 2026-12-10 | La Caja solo registra el medio de pago. |
| WhatsApp automático (API paga de Meta) | 2026-12-10 | Se usan links `wa.me`. |
| App móvil nativa | 2026-12-10 | Por ahora no; los avisos push quedan para una futura app. |
| Diseño distinto por comercio | 2026-12-10 | Una tienda bien hecha y personalizable; los estilos (como "Urbana") son compartidos. |
| Fotos de plantas de cannabis, semillas o esquejes en catálogos | siempre | Regla de contenido. |

## Para revisar entre los dos

Cosas que encontré al relevar y que no coinciden entre sí. No las cambio sin hablarlo:

1. **Transferencias.** El código hoy cobra el monto exacto, sin código ni centavos (se sacó en `c05e25e`). Pero `CLAUDE.md` dice que cada pedido lleva un `transferRef` de 8 caracteres, y el `README.md` dice que se suman de 1 a 99 centavos. Hay que dejar las dos en lo que vale. Además `Order.paymentRef` quedó en la base sin uso.
2. **Dominios.** `ROOT_DOMAIN` está en `.env.example` (subdominios por tienda) y `Store.customDomain` en la base, pero ninguna parte del código los lee. `PRODUCT.md` ofrece dominio propio en el plan más caro: hoy no funcionaría.
3. **Los planes de `docs/superpowers/plans/`** tienen casi todas las casillas sin marcar aunque las cosas estén hechas. Este archivo pasa a ser la referencia de qué está hecho.
4. **Dos pruebas fallan** en `tests/verticals.test.ts`: buscan las fotos con el `?v=2` del final (el que se agregó para la caché) y por eso no las encuentran. Las fotos están; hay que sacar el `?v=` en la prueba.
5. **`npm run db:seed`** no lee el `.env` (lo corre `tsx` directo). Funciona con `npx prisma db seed`; con `SEED_DEMO=1` carga además las demos.
