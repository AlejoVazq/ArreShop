# DESIGN.md — ArreShop

**World: Plano del pueblo.** The platform drawn on the town plan: city blocks, street names, the merchant's lot marked in green, a dashed delivery zone, a legend box with a hairline frame. The argument is locality: your shop, your zone, every neighbour who can buy from you. The chosen direction is in `docs/design/direccion.md`. Tokens live in `src/app/globals.css` (`@theme`). The catalogue of every base component in every state is `/dev/ui`, which only exists outside production.

## Color: Restrained on Operate, Committed on Persuade
| Token | Hex | Role |
|---|---|---|
| plano | #E7EAE3 | Streets: the map ground on the landing and auth pages (`.plano-surface`) |
| manzana | #D6DBD1 | City blocks; neutral badge tint |
| papel / papel-2 | #FAFBF8 / #EEF0EB | Working surfaces (cards, legend box) / panel ground |
| tinta | #1D2A24 | Text, legend frame, marker, secondary button border |
| tinta-2 | #4E5B53 | Secondary text (5.0:1 on manzana, 6.9:1 on papel) |
| verde / verde-osc | #1F6B4A / #17543A | **The shop.** The only action color: primary buttons, the marked lot, focus ring, active nav |
| zona | #DDE8E0 | Delivery-zone tint, selection, "new" badge |
| calle | #2B5A86 | Informational links and references, never actions |
| filete / filete-fuerte | #CBD2C7 / #7F8A82 | Hairlines / field borders (3:1) |
| ok / warn / bad (+ -soft) | #2C6E2F / #8F5300 / #B42318 | Status only, always with text |

The legacy color names from the kraft world were removed in P1 Task 7. Only the prop values `variant="kraft"` (Button: solid tinta) and `tone="kraft"` (Badge: plano) keep the old name, to avoid changing the component API.

**Storefronts do not use the platform palette.** Each store sets `--brand` (merchant color) and `--brand-contrast` (from `contrastText()` in `src/lib/color.ts`) on `.store-theme`, over neutral store tokens: `t-ink` #1A1C1B, `t-ink-2` #595E5B, `t-line` #E3E4E2, `t-line-strong` #8B908D, `t-soft` #F4F4F2. `--brand` is only a fill paired with `--brand-contrast`; text and focus rings use `t-ink`. The only thing a store takes from the plan is its own location: address, hours and delivery zone.

## Type
Archivo (Omnibus-Type, AR), variable width.
- **Display** (`.font-display`): wdth 88, weight 850, tracking −0.02em. Used for page titles (30px in the panel) and the landing headline (up to 64px). Never above 6rem.
- **Map label** (`.font-rotulo`): wdth 75, weight 650, uppercase, +0.09em, 11–13px. Used for street names, legend captions, table headers and status keys. It is never an eyebrow above a heading.
- **UI/body:** Archivo at normal width, 15–17px. Body measure up to 65ch.
- Store fonts the merchant can choose: Moderna = Archivo, Clásica = Alegreya, Amigable = Encode Sans.
- Numbers always use `.tabular`.

## Shape and depth
- Cartographic and crisp. Controls take a 4px radius (`--radius-control`) and cards 6px (`--radius-card`). Badges are 2px, and nothing is a pill except the toggle.
- Elevation is declared once: resting surfaces get a 1px `filete` border with no shadow. Only things floating over the map (drawer, popover, the marker) use `--shadow-lift`.
- The legend box (`.recuadro`) is papel with a 1.5px tinta frame. It is the container for landing and auth content placed over the plan.

## Components (`src/components/ui`)
- **Button.** Heights 32/40/48.
  - primary: verde with white text (6.4:1)
  - secondary: papel with a 1.5px tinta border, zona on hover
  - ghost
  - danger: bad outline
  - kraft (legacy name): solid tinta
- **Input / Select / Textarea / MoneyInput.**
  - white field, 1px filete-fuerte border, 44px tall, 16px font
  - focus: verde border plus a 2px ring
  - `aria-invalid` turns the border bad
  - disabled: papel-2
- **Field:** label 14px semibold; the hint carries the error text in bad.
- **Card / CardHeader:** papel, filete border, header divided by a filete.
- **Badge:** square 2px tint plus text. Tones: neutral (manzana), ink (zona → "nuevo"), ok, warn, bad, kraft (plano).
- **Table / Th / Td:** `font-rotulo` headers over a 1.5px tinta rule, filete rows, numeric cells right-aligned and tabular.
- **EmptyState:** a dashed zone square holding the icon. The copy says what will appear here and how to make it happen.
- **Marker (`.marcador`):** tinta label with a pointer, naming a place or a state ("Vivero Las Rosas · abierto").
- **Zone (`.zona`):** dashed verde area at 12% tint.
- **Logo:** a 2×2 city block with the bottom-right lot in verde, plus "ArreShop" in display. Tones: ink and light.
- Confirmations stay inline in two taps (`ConfirmButton`), never browser dialogs.

## Motion
- One authored moment: **the marker plants itself** (`.marcador-planta`, 520ms expo-out, drops 14px). It fires when a shop opens and when an order is paid.
- Delivery zones may draw their dashed outline once on first view.
- Everything else is 150–200ms state feedback.
- `prefers-reduced-motion` collapses all motion.

## Browser surfaces
- Selection: zona with tinta text.
- Caret: verde.
- Focus: 2px verde outline at 2px offset.
- Scrollbar: filete-fuerte, thin.
- Link underline offset: 3px.
