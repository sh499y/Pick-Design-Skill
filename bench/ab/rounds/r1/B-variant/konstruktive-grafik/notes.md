# konstruktive-grafik · B

## Decisions
- Grid / preset and why: Custom 12-column × 16-row grid on the full 794×1123 board, no outer margin, so bleeding picture fields and the text band share the same column and row lines. swiss-page-builder’s 8-field preset is too coarse for a four-part band; 12 columns give the title four fields and three fields each to hours and exhibitors. The band occupies rows 7–8, so its centre sits a little above the vertical middle. Few large pictures and short text match the “8 or 6” content rule, but the band needs the finer 12-part division; pictures still span whole fields.
- Typeface and why: One grotesque family, Helvetica mapped to Inter, stack `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif`. Offline render falls back to Nimbus Sans. Bold for title, venue and names; regular for hours and dates. No extra-bold with bold.
- Type sizes and weights: Three sizes only. Title 38/42 bold; venue and exhibitor names 18/22 bold; hours and dates 12/16 regular. Small type next to the title is what makes the title look large.
- How each point of the brief maps to the layout:
  - One horizontal band, rows 7–8, holds every text block. Four flush-left columns, ragged right.
  - Title cols 1–4, two lines: Konstruktive / Grafik.
  - Venue cols 5–6, broken as Kunstgewerbe / museum / Zürich.
  - Hours cols 7–9, beside the venue, then the dates in the same small size.
  - Exhibitors cols 10–12: Arbeiten / von, then the three names.
  - Top picture: cols 1–2, rows 1–6, bleeds the top edge, stops at the band.
  - Lower left: cols 1–5, rows 9–16, bleeds left and bottom.
  - Lower right: cols 9–12, rows 9–12, bleeds the right edge.
  - Pictures stop on the band’s top and bottom row lines. No picture enters the band.
  - Paper `#E3C205`, ink `#000000`, picture fields `#A0A0A0`.
  - Ruder: main contrast is large title vs small hours, and horizontal band vs vertical picture fields. Yellow is the majority ground; grey fields and black type stay unequal. Counterform is the large yellow above-right, the yellow channel between the lower pictures, and the yellow under the right field. Type/image mode is contrast: precise type against flat grey surfaces. Reading path runs left to right across the band.

## Skills and knowledge used
- `swiss-page-builder/SKILL.md`: content first; few large pictures and short text; one family; pictures fill whole fields; review with Ruder after the grid is filled. Scaffold/G-key path skipped because the output is a fixed poster board, not a web page.
- `ruder-typography/SKILL.md` and packs `ruder-contrast-grey.md`, `ruder-form-counterform.md`, `ruder-rhythm-variation-image.md`, `ruder-colour-proportions.md`, `ruder-legibility-spacing.md`: one main contrast (size); small type beside large; bold with regular, not extra-bold; large shaped yellows; yellow majority; type/image contrast; unequal line lengths for rhythm.
- `knowledge/ruder-typography.json` and `knowledge/conflicts.md`: posters may break the 50–60 letter measure; keep Müller-Brockmann field alignment, then judge leftover yellow as counterform.
- `modular-css-grid-builder` skill + reference, `swiss-grid-fundamentals`, packs `modular-grid.md` and `fundamentals.md`: integer field spans, quietness, content-specific grid. Book 8/16/20 presets were measured, then set aside because their A4 margins fight edge bleeds.
- `swiss-typefaces` skill + reference and `scripts/font-stack.mjs`: Helvetica → Inter, stack and cap-height.
- `type-scale-baseline-modules`, `typography-measure-leading`, packs `type-modules.md` and `measure-leading.md`: 16 px small-line module; three distinct sizes. Nested 27 px display was rejected because the brief needs a medium step between 12 and the title.
- `media-in-grid` skill + pack: picture fields as integer spans, aligned to the same lines as the band.
- `page-margins-and-type-area` and pack `type-area-margins.md`: bleed for monumentality; unequal leftover yellow rather than equal margins.
- `knowledge/packs/layout-patterns.md`: flush left, ragged right, whole-line spacing.
- Scripts run: `font-stack.mjs`, `emit-css-grid.mjs --list` and print JSON for presets 8/16/20, `margin-proportion.mjs`, `type-module-scale.mjs`, `compute-measure.mjs`, `suggest-line-height.mjs`, `validate-column-count.mjs`.

## Skill gaps
- swiss-page-builder assumes a responsive web page, Google Fonts, and a scaffold. A 794×1123 poster with bleeding fields needed a custom full-board grid instead.
- Book A4 presets keep a type-area margin, so they cannot place the required edge bleeds without leaving the preset.
- 794 is not divisible by 8 or 12, so column tracks are fractional pixels.
- `validate-column-count.mjs` fails the short poster columns; `conflicts.md` allows that for posters, but the skill itself does not say so.
- Offline render cannot load Inter; sizes were judged on Nimbus Sans.

## Self-check
- Hours–exhibitor gap is the tightest interval in the band.
- The long hours line has to wrap; the brief’s three hour lines become four.
- Dates sit close under the hours; one more small-line of air would help if the band grew.
- The top field also meets the left edge, which the brief does not require.
