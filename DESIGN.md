# DESIGN.md — MiTienda

World: **papel madera + sello de goma**. The platform as the parcel that leaves the counter: kraft paper bands, a rubber stamp in stamp-pad blue, hanging price tags, a thermal receipt. Tokens live in `src/app/globals.css` (`@theme`).

## Color (Restrained on Operate surfaces, Committed on Persuade)
| Token | Hex | Role |
|---|---|---|
| kraft | #C9A57A | Whole bands on the landing and auth pages (`.kraft-surface`), trial banner, product placeholders |
| kraft-light / pale | #E6D2B5 / #F1E6D4 | Icon wells, the "Ver tienda" pill, coupon chips |
| kraft-deep / ink | #8A6A45 / #4A3722 | Text on kraft, tag hole |
| ink (stamp blue) | #1D3B8F | The only action color: primary buttons, active nav, stamp, chart bars, focus ring |
| ink-dark / soft | #142B6B / #E7ECF8 | Hover / tinted badges |
| paper / paper-2 | #FBF8F2 / #F4EFE6 | Page grounds (landing / panel) |
| char | #1E1B16 | Body text |
| muted | #6B6358 | Secondary text (5.6:1 on paper) |
| line / line-strong | #E5DDCF / #D3C7B3 | Hairlines / input borders |
| ok / warn / bad (+ -soft) | #1F7A4D / #A35C08 / #B42318 | Status only, always with a label |

Storefronts do **not** use the platform palette. Each store sets `--brand` (merchant color) and `--brand-contrast` (white or char, picked by `contrastText()` in `src/lib/color.ts`) on `.store-theme`, over neutral white and #F4F2EE.

## Type
- Archivo (Omnibus-Type, AR), variable width. Display: `.font-wide` (wdth 125, weight 800, tracking −0.03em). Panel headings: `.font-semiwide` (wdth 112). UI/body: Archivo at normal width, 15–17px.
- Store fonts the merchant can choose: Moderna = Archivo, Clásica = Alegreya, Amigable = Encode Sans. All three come from Argentine foundries.
- Numbers use `.tabular`.

## Components
- Buttons: radius 10px, heights 32/40/48. Variants are primary (ink), secondary (white + line-strong), ghost, danger and kraft.
- Cards: white, radius 14px, `--shadow-card` and no border.
- Inputs: 44px tall, 16px font (prevents iOS zoom), ink focus ring at 10%.
- Stamp (`.stamp`): double 3px border, uppercase wide caps, rotated, lands once with `stamp-land` (620ms expo-out).
- Tag (`.tag`): clipped arrow end with a punched hole.
- Product placeholder (`ProductThumb`): kraft square with wide initials sized in container units.
- Confirmations happen inline in two taps (`ConfirmButton`), never with browser dialogs.

## Motion
One authored moment: the stamp landing. Everything else is 150–300ms state feedback. Honors `prefers-reduced-motion`.
