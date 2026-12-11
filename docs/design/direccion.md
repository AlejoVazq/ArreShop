# Dirección visual elegida: Plano del pueblo

Elegida por el dueño el 2026-12-11, en la segunda tanda de la página de decisión. En la primera tanda pidió otras opciones.

**Tesis:** la plataforma puesta en el plano del pueblo. Muestra el local, su zona de envío y a cada vecino que le puede comprar. El argumento es lo local.

**Linaje:** planos municipales y catastrales de pueblos de la provincia: cuadrícula de manzanas, nombres de calles, recuadro de referencias.

**Paleta de partida:**

| Uso | Color |
|---|---|
| Fondo plano | `#E7EAE3` |
| Manzana | `#D6DBD1` |
| Calle / papel | `#FAFBF8` |
| Tinta | `#1D2A24` |
| Verde local | `#1F6B4A` |
| Zona de envío | verde al 13% |

**Materiales:**
- cuadrícula de manzanas
- recuadro de referencias con filete
- zonas de envío punteadas
- marcador del local con globo
- Archivo (ejes de ancho)

**Cómo vive en cada superficie:**
- **Landing (persuadir):** plano de fondo y recuadro de referencias como titular más el alta.
- **Panel (operar):** fondo claro "papel", listas con filetes y la leyenda del plano como patrón de etiquetas. Las zonas de envío se dibujan sobre el plano.
- **Tienda:** neutra. Usa el `--brand` de cada comercio. Del plano solo toma la info del local (dirección, horario y su zona).

**Riesgo declarado:** es una dirección cercana a lo obvio para "comercio de barrio". La distinción está en la ejecución: precisión cartográfica, nada de pines de app de delivery.

**Muestra aprobada:** `.impeccable/mocks/decision/r1-pick.png` (fuente HTML en `.impeccable/mocks/decision/src/r1-pick.html`, fuera del repo).

**Idea derivada:** mapa de la ciudad con todos los locales; ver superplan §9.
