# Crítica de diseño — 2026-12-11

Method: dual-agent (A: revisión de diseño · B: detector + navegador). Superficies: landing, auth, tienda (inicio, catálogo, ficha, carrito, checkout) y panel (dashboard, productos, producto, pedidos, pedido, diseño), a 390 y 1440. El panel solo se inspeccionó en escritorio. En el celular se evaluó desde el código.

## Por qué "se nota hecho con IA"
La idea de autor (papel madera, sello, ticket) existe pero es **decoración en la landing**: las estructuras de abajo son plantillas SaaS/Shopify con color kraft encima.

1. **Landing = plantilla SaaS en orden.** Hero partido con mockup, 3 pasos numerados, grilla de 8 features con tilde, 3 planes con el del medio "EL MÁS ELEGIDO", FAQ con "+", franja de CTA. Todas las secciones con el mismo H2 y el mismo aire (`src/app/page.tsx`).
2. **Titular en dos colores** ("Tu tienda online." negro / "Lo que vendés, es tuyo." azul). Es el patrón de hero generado más típico.
3. **Dashboard de manual:** 4 KPIs con variaciones, barras azules, "Últimos pedidos", checklist. Con datos demo muestra "Sin datos del mes anterior" ×3 y "↗ 4600%".
4. **Panel genérico:** sidebar blanca de 260px con 12 ítems e íconos, pill activo, tarjetas blancas de radio 14 con sombra suave. La ficha de producto copia a Shopify.
5. **La tienda podría ser cualquiera:** barra de anuncio, hero redondeado de color con pill blanco, chips de categoría, "Destacados"/"Novedades" a 4 columnas, WhatsApp flotante, footer de 3 columnas.
6. **Placeholders de iniciales** ("PD", "GC") sobre kraft: parece un muro de avatares generados y además mete la identidad de la plataforma en cada tienda.
7. **Selector de tipografía con tarjetas "Aa".**
8. **Ritmo de copy de stock:** "Todo lo que necesita un local." / "Un precio fijo. Cero comisión."
9. **Sello y etiquetas pegados como stickers en el mockup.** Nunca aparecen en los momentos reales: pedido pagado, primera venta.

**Lo que sí es de autor (conservar):**
- el ticket "VENTA DEL SÁBADO… TE QUEDA $50.700"
- el voseo cálido del panel
- Archivo ancha
- confirmaciones en línea
- el modelo de cobro por CVU/transferencia

## Puntajes (Nielsen)
| # | Heurística | Panel | Tienda/landing |
|---|---|---|---|
| 1 | Estado del sistema | 3 | 3 |
| 2 | Lenguaje del usuario | 2 ("Sin control", "SKU", "Acreditación parcial") | 3 |
| 3 | Control y libertad | 3 | 3 |
| 4 | Consistencia | 3 | 2 ("Ordenar" pisa los chips en celular) |
| 5 | Prevención de errores | 3 | 3 |
| 6 | Reconocer > recordar | 3 | 3 |
| 7 | Eficiencia | 2 (filtros con botón, sin acciones masivas) | 3 |
| 8 | Estética y minimalismo | 2 | 2 (muro de iniciales, landing de 7.440px en celular) |
| 9 | Recuperación de errores | n/a | n/a |
| 10 | Ayuda | 2 | 3 |
| | **Total** | **23/36 (64%, Aceptable)** | **25/36 (69%, Aceptable)** |

## Detector (impeccable detect)
- **Código fuente:** sin hallazgos. Es esperable: usa valores arbitrarios y colores en tiempo de ejecución.
- **Por URL:** 41 hallazgos.

| Regla | Cantidad | Dónde | Notas |
|---|---|---|---|
| low-contrast | 28 | texto kraft sobre kraft en la landing (3,0–3,8:1); números 56px kraft sobre blanco (2,3:1); gris #8c8c8c en precios y footer de la tienda (3,3–3,9:1) | El gris de la tienda es un problema **real** de accesibilidad |
| cream-palette | 4 | | |
| straggler | 6 | | |
| nested-cards | 2 | landing | |
| oversized-h1 | 1 | 72px en 1440 | Probablemente intencional |

**Falsos positivos:** la inicial gigante del placeholder (decorativa) y el h1 grande de la landing.

## Problemas prioritarios
1. **[P1] El panel es un cascarón SaaS genérico**, y es donde el comerciante vive.
   Inicio = "qué hago ahora": pedidos de hoy como tickets, con el sello PAGADO cayendo cuando se cobra. Las métricas pasan a una frase ("Esta semana vendiste $X y te quedó $X"). El gráfico solo aparece con 2 períodos de datos.
2. **[P1] Placeholders de iniciales en kraft dominan las tiendas.**
   Placeholder neutro teñido con el color de la tienda, con el nombre completo en su tipografía, más un empujón para subir la foto.
3. **[P1] Navegación del panel en el celular:** 12 ítems detrás de una hamburguesa.
   Barra inferior (Inicio, Pedidos, Productos, Más) y configuración agrupada en "Tu tienda".
4. **[P2] La landing sigue el orden de plantilla.**
   El ticket como argumento central, un recorrido real en vez de 1-2-3 + grilla de tildes, 4 funciones como máximo.
5. **[P2] Jerga y bugs:**
   - "Sin control" → "Sin límite"; "SKU" → "Código (opcional)"
   - dos opciones llamadas "Transferencia"
   - "Ordenar" pisa los chips en el celular
   - filtros que piden "Aplicar"
   - porcentajes absurdos sobre bases chicas
   - ticket promedio con decimales
   - gris de la tienda bajo AA

## Personas
- **Comerciante de pueblo, poco técnico, en el celular:**
  - hamburguesa con 12 ítems y jerga
  - "4600%" que parece un error
  - "$15.378,54" con centavos
  - dos badges "Pagado"
  - íconos sin texto
  - tabla de variantes ancha
- **Vecino que compra desde el celular:**
  - todas las tarjetas iguales: no reconoce "el pan" de un vistazo
  - el WhatsApp flotante tapa precios
  - 5 opciones de entrega empujan el botón de pago muy abajo
- **Accesibilidad:** textos sobre kraft y badges de 12,5px.

## Preguntas
1. Si el sello es la marca, ¿por qué nunca cae sobre un pedido real?
2. ¿El comerciante extrañaría el gráfico si lo reemplazáramos por "Hoy: 3 para armar, 1 esperando pago"?
3. ¿Las tiendas deberían ser la parte *menos* MiTienda del producto?
