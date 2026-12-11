# MiTienda

Plataforma para que los comercios de tu ciudad creen su tienda online **sin comisión por venta**. Los comercios pagan un abono mensual fijo.

## Qué incluye

**Para el comercio (`/admin`)**
- Registro y alta de la tienda en 3 pasos, con productos de ejemplo opcionales.
- Inicio con ventas, pedidos, ticket promedio y visitas comparados con el mes anterior, más un gráfico de ventas por día y una checklist de puesta a punto.
- Productos con fotos (hasta 10), precio anterior tachado, variantes (talle, color…), stock por variante, SKU, visibilidad, destacados y duplicado.
- Categorías ordenables, cupones (porcentaje, monto fijo, envío gratis, con mínimo, límite y vencimiento) y clientes con lo que gastó cada uno y un botón de WhatsApp.
- Pedidos por estado: confirmar pago, preparar, listo para retirar, enviado con código de seguimiento, entregado o cancelado (cancelar repone el stock), con historial y nota interna. Cada cambio le avisa al cliente por email.
- Diseño con vista previa en vivo: color, tipografía, logo, portada y barra de anuncios.
- Medios de pago: transferencia al alias o CBU propio (con descuento opcional), **CVU único por pedido**, efectivo y Mercado Pago.
- Envíos: retiro en el local, zonas propias con precio, envío gratis desde un monto y correo con tarifa fija.
- Páginas informativas, datos del local y la pantalla del plan.

**Para el comprador (`/{tienda}`)**
- Inicio, catálogo con filtros y orden, buscador, ficha de producto con variantes y stock, carrito y checkout en una sola página.
- Página del pedido con instrucciones de pago y botones para copiar, seguimiento por pasos y botón de WhatsApp.

**Para vos, el dueño de la plataforma (`/superadmin`)**
- Todas las tiendas con su abono: cambiar el plan, registrar pagos, suspender o reactivar. Muestra el ingreso mensual por abonos y lo vendido por las tiendas.
- Edición de los planes (precio, límite de productos y beneficios).

## Cómo correrlo en tu compu

Requisitos: Node 22+ y Docker Desktop.

```bash
cp .env.example .env
docker compose up -d          # base de datos PostgreSQL en el puerto 5433
npm install --legacy-peer-deps
npx prisma migrate deploy
npm run db:seed               # planes, superadmin y la tienda demo "La Esquina"
npm run dev                   # http://localhost:3000
```

Cuentas de prueba (creadas por el seed):

| Rol | Email | Contraseña |
|---|---|---|
| Comercio demo | demo@mitienda.local | demo1234 |
| Superadmin | admin@mitienda.local | admin1234 |

Tienda demo: http://localhost:3000/la-esquina

Tests: `npm test` · Build: `npm run build`

## Pagos: cómo funciona el "sin comisión"

- **Transferencia (por defecto):** el cliente le transfiere directo al alias o CBU del comercio, ya sea banco o billetera. Recibir transferencias no tiene costo. A cada pedido se le suman entre 1 y 99 centavos para que el monto sea único y el comercio lo identifique a simple vista. El comercio confirma el pago con un botón.
- **CVU único por pedido:** cada pedido recibe su propio CVU y el pago se aprueba solo cuando llega la transferencia. Emitir CVUs requiere un **proveedor de pagos (PSP) que ya esté registrado** y los emita por API. Es un contrato comercial, no tenés que hacer ningún trámite ante el BCRA. Hoy funciona con un **proveedor simulado**, con un botón "Simular transferencia" para las demos. Para conectar uno real hay que implementar la interfaz `CvuProvider` en `src/lib/payments/cvu.ts` y apuntar su webhook a `/api/webhooks/cvu/{proveedor}`.
- **Mercado Pago (opcional):** se usan las credenciales del propio comercio. Mercado Pago cobra su comisión y la plataforma no suma nada.

## Estructura

```
src/app/page.tsx              Portada de la plataforma
src/app/(auth)/               Ingreso y registro
src/app/admin/                Panel del comercio
src/app/[store]/              Tienda pública
src/app/superadmin/           Panel del dueño de la plataforma
src/lib/domain/               Lógica pura (montos, cupones, envíos, pagos), con tests
src/lib/checkout.ts           Armado del pedido (recalcula todo en el servidor)
src/lib/payments/             CVU (proveedor enchufable) y Mercado Pago
prisma/schema.prisma          Modelo de datos
```

Nombre de la marca: `src/lib/brand.ts`. Deploy: [docs/DEPLOY.md](docs/DEPLOY.md).
