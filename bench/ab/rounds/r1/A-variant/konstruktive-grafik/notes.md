# konstruktive-grafik · A

## Decisions
- Grid / preset and why: Custom 4-column × 5-row modular grid on the 794 × 1123 board, 16 px line module, 12 px column gutter, 16 px row gutter, trim 0. Book presets 8 and 6 are 2-column and cannot hold title, venue, hours and exhibitors as one row of columns. Book 16/20/32 are 4-column, but their ~151–153 px columns cannot fit “Konstruktive” or “Carlos L. Vivarelli” at poster sizes. The 4 × 5 division follows the book’s 20-field mesh (few large pictures, short text) with column widths fitted to the copy. Margins: left 28, right 36, top 36, bottom 63 px (unequal, deeper foot). Type area 730 × 1024. Columns 173.5 px. Rows 192 px. The text band starts on row 3 at y 452 and is 128 px tall (eight line modules), ending at y 580, a little above the vertical middle.
- Typeface and why: One grotesque family. Akzidenz-Grotesk is the Swiss poster grotesque in the type skill; Google substitute Work Sans; offline stack `"Work Sans", "Helvetica Neue", Helvetica, Arial, sans-serif`. Flush left, ragged right, normal tracking.
- Type sizes and weights: Three sizes only. Title 28/32 bold. Venue and exhibitor names 20/24 bold. Hours and dates 12/16 regular. 28 px is the largest title that keeps “Konstruktive” inside one 173.5 px column; 20 px keeps “Carlos L. Vivarelli” in the same column. Small 12/16 is the suggested module for short sans text.
- How each point of the brief maps to the layout:
  - All text sits in one band: column 1 title, column 2 venue, column 3 hours then dates, column 4 exhibitors.
  - Hours sit beside the venue, not under it. Dates stay in the hours column, in the small size, after one empty 16 px line.
  - Venue breaks as Kunstgewerbe / museum / Zürich. Exhibitors set as Arbeiten / von, then the three names.
  - Picture 1: column 2, two fields tall, bleeds off the top edge, stops at the top of the band (y 452).
  - Picture 2: columns 1–2, bleeds off the left and bottom edges, starts at the bottom of the band (y 580).
  - Picture 3: column 4, bleeds off the right edge, starts at the bottom of the band, stops on the type-area foot (y 1060).
  - No picture enters the band. Inner picture edges sit on the same column lines as the text; the band top and bottom are the shared horizontal lines.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: content first; few large pictures and short text point toward a coarse field mesh; one family; no centred composition; pictures fill whole fields.
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md` and `reference.md`: field = integer lines × one column; whole-line gutters; match the network to this job; integer picture spans.
- `.cursor/skills/modular-css-grid-builder/SKILL.md` and `reference.md`: listed presets, print A4 models, custom grid when no preset fits the copy.
- `.cursor/skills/swiss-typefaces/SKILL.md` and `reference.md`: Akzidenz-Grotesk for Swiss posters; Work Sans substitute; one family; bold for display; commercial faces only as fallbacks.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md` and `reference.md`: 16 px line module; title 28/32 = two modules; small 12/16 = one module.
- `.cursor/skills/typography-measure-leading/SKILL.md` and `reference.md`: short poster lines may leave the 7–10 word band; normal tracking; one family.
- `.cursor/skills/page-margins-and-type-area/SKILL.md` and `reference.md`: unequal margins; bleed for monumentality.
- `.cursor/skills/media-in-grid/SKILL.md` and `reference.md`: integer field spans; pictures align to the same lines as text.
- `.cursor/skills/swiss-penpot/SKILL.md` and `reference.md`: A4 at 96 dpi is 794 × 1123; used only to read that mapping, not to write a Penpot file.
- `knowledge/packs/fundamentals.md`, `modular-grid.md`, `media-in-grid.md`, `layout-patterns.md`, `type-modules.md`, `type-area-margins.md`, `measure-leading.md`.
- `knowledge/grid-presets.json`, `knowledge/typefaces.json`, `knowledge/formulas.json`, `knowledge/glossary.md`.
- Scripts: `emit-css-grid.mjs --list` and print JSON for presets 6/8/12/16/20/32; `font-stack.mjs` for helvetica, akzidenz-grotesk, univers; `margin-proportion.mjs`; `type-module-scale.mjs`; `suggest-line-height.mjs`; `compute-measure.mjs`; `validate-column-count.mjs`; `solve-field-lines.mjs`; `build-modular-grid.mjs`; `export-design.mjs --target a4 --dpi 96` for presets 16/20/32.

Rules that changed a decision: page-builder “few large pictures → coarse grid” plus fundamentals “match the network to this job” led to a custom 4 × 5 rather than a 2-column leaflet grid. Typefaces “Akzidenz for posters” chose Work Sans. Type-scale put title and small text on the 16 px module. Margins stayed unequal. Media stayed on integer column spans, with bleeds only where the brief allows them.

## Skill gaps
- `swiss-page-builder` and `scaffold-page.mjs` produce a responsive web page with Google Fonts. This task needs one offline 794 × 1123 poster, so the board was written by hand from the grid scripts.
- Book 4-column presets assume the 468 pt type area. At those column widths the required names and the title word “Konstruktive” do not fit, so a custom grid was built.
- `emit-css-grid --mode print` emits millimetres; the board is pixels. Positions were taken from `build-modular-grid.mjs` in px and from `export-design.mjs --dpi 96`.
- The 7–10 words-per-line check fails for every poster column of short labels. The skill notes that titles and short notices may leave that band; columns were sized to the longest word instead.
- The nested scale has no medium step between 12 and 27/28. Venue and names were set 20/24, which is not an integer multiple of the 16 px module.

## Self-check
- The exhibitor names end about 14 px above the lower pictures; another 8 px of band height would ease that.
- Title 28 px against medium 20 px is clear, but a wider first column would allow a larger title.
- Medium 20/24 is off the 16 px module; the columns still share a top line.
- The hours column is denser than the title and venue columns, which is expected from the copy.
