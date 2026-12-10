# MiTienda — Documento de diseño

Fecha: 2026-12-10 · Estado: aprobado para construir (el dueño pidió avanzar sin más preguntas)

## Intención

Plataforma de e-commerce multi-tienda (estilo "creá tu tienda online") para ofrecer a comercios de la ciudad.
Diferencial: **0% de comisión por venta**. La plataforma cobra un **abono mensual fijo** por plan.
El objetivo inmediato es una app funcional y bien diseñada para presentar en locales y hostear en un VPS propio.

Funcionalidad equivalente a las plataformas líderes del rubro, con **identidad visual y nombre propios** (no se copia marca, logos ni textos de terceros).

## Usuarios

1. **Comerciante** (dueño del local): crea su tienda, carga productos, recibe y gestiona pedidos. Puede no ser técnico → todo debe ser obvio, en español rioplatense, usable desde el celular.
2. **Comprador**: entra a la tienda, compra rápido, sin registrarse obligatoriamente.
3. **Superadmin** (dueño de la plataforma): ve todas las tiendas, planes, suspende/activa, registra pagos de abonos.

## Objetivos

- Onboarding en < 5 minutos: registro → nombre de tienda → tienda publicada con productos de ejemplo opcionales.
- Panel de administración completo: dashboard, productos (variantes, stock, fotos, categorías), pedidos, clientes, cupones, envíos, pagos, diseño de tienda, páginas, configuración, plan.
- Tienda pública rápida, linda y mobile-first: inicio, catálogo, categoría, búsqueda, producto, carrito, checkout, confirmación, seguimiento del pedido, botón de WhatsApp.
- Pagos: **CVU único por pedido** (vía proveedor PSP enchufable; incluye proveedor simulado), transferencia al alias del comercio, efectivo/pago en local, Mercado Pago (credenciales del comercio).
- Envíos: retiro en local, envío propio por zonas (costo por zona + envío gratis desde monto), transportistas (Andreani / Correo Argentino) con adaptador preparado y tarifa fija configurable hasta tener credenciales.
- Deploy simple en VPS: Docker Compose (app + PostgreSQL + Caddy con HTTPS automático al tener dominio).

## No-objetivos (por ahora)

- App móvil nativa, marketplace de apps de terceros, multi-idioma/multi-moneda, facturación electrónica AFIP, POS físico.
- Emisión propia de CVU (requiere ser PSP registrado ante BCRA).

## Anti-objetivos

- Cualquier comisión por venta escondida.
- Pantallas confusas para el comerciante: si algo necesita explicación, falla.
- Copiar la marca/diseño de terceros.

## Restricciones

- VPS propio, dominio todavía no comprado → la tienda se sirve por ruta `/{slug}` y el middleware queda listo para subdominios `{slug}.dominio` y dominios propios.
- Sin credenciales reales de pagos/envíos todavía → todo integrable vía adaptadores con modo simulado.

## Enfoques considerados

1. **Monolito Next.js (App Router) + PostgreSQL + Prisma** — un solo servicio, server actions para el panel, SSR para la tienda (SEO). Fácil de deployar en un VPS. **Elegido.**
2. API separada (NestJS) + frontend SPA + tienda SSR — más piezas, más deploy, sin beneficio a esta escala.
3. Basarse en un e-commerce open source (Medusa, Saleor) — potente pero pesado, multi-tienda no nativo, difícil de dejar simple para comercios chicos.

## Decisiones técnicas (del constructor)

- Next.js 15 + TypeScript + Tailwind CSS v4. Componentes propios (sin librería de UI pesada), íconos `lucide-react`.
- PostgreSQL 16 + Prisma ORM. Multi-tenant por `storeId` en todas las tablas de la tienda.
- Auth propia: email + contraseña (bcrypt), sesiones en base de datos con cookie httpOnly.
- Imágenes: subida a disco (`/uploads`, volumen Docker), servidas por ruta de la app.
- Emails: SMTP opcional (nodemailer); sin SMTP se registran en consola.
- Pagos: interfaz `PaymentProvider` con implementaciones `cvu` (proveedor PSP enchufable: `simulated` incluido), `transfer`, `cash`, `mercadopago`. Webhook `/api/webhooks/cvu/{provider}` concilia el pedido automáticamente por CVU + monto.
- Envíos: interfaz `ShippingCarrier` con `pickup`, `zones`, `andreani`/`correo` (tarifa fija hasta tener API).
- Planes: tabla `Plan` (Emprendedor / Comercio / Pro) con límites (productos) y precio mensual; `Subscription` con prueba de 14 días; el superadmin registra pagos manualmente. Cobro automático del abono queda para cuando haya cuenta de cobro.

## Lo que queda abierto para el dueño

- Proveedor real de CVU (contrato + credenciales) o registro como PSP.
- Credenciales de Andreani/Correo Argentino.
- Dominio y SMTP.
- Precios definitivos de los planes (se cargan valores de ejemplo).
