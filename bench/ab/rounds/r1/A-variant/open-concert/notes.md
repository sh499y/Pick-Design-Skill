# open-concert · A-variant

## Decisions
- Grid / preset and why: Book preset `8` (2×4), emitted with `emit-css-grid --preset 8 --mode print` and mapped from A4 mm onto the 794×1123 board. `swiss-page-builder` assigns few large pictures and short text to `8` or `6`; one orchestra photograph plus a short programme fits the 8-field leaflet grid. Unequal print margins from that preset (deeper foot, wider right) keep the type area from floating. The picture occupies two columns × two field rows so its top and bottom share field lines with the text blocks.
- Typeface and why: One family, Helvetica (`font-stack.mjs --face helvetica` → Inter), because the brief allows one family and Helvetica is the Basel neo-grotesque of this period. Offline stack: `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif`. Role weights: regular 400 for information, semibold 600 for the orchestra name and the date.
- Type sizes and weights: Two sizes only, from `type-module-scale.mjs --body-size 16 --body-leading 4`: display 50/60 px semibold (three 20 px modules) and body 16/20 px. Accent `#1F4FA0` is reserved for `Donnerstag, 12. März, 20.00 Uhr`. No rules, no third size.
- How each point of the brief maps to the layout:
  - Orchestra `Kammerorchester Basel`: top of the type area, flush left, 50 px.
  - Series `3. Abonnementskonzert`: immediately under the name, 16 px.
  - Date and venue: same first field row, under two empty line modules; date in accent.
  - Picture field `Bild`: field rows 2–3, left edge on the type-area left, right edge bleeding to the board; top and bottom sit on field lines. Named only as `id` / `aria-label`.
  - Conductor and soloist: first lines of field row 4, flush left.
  - Programme: three-row table under one empty line; composer, middot and work share columns so the three titles keep one rhythm.
  - Tickets: last line of the type area, same 16 px, held to the foot of field row 4.
  - Colours: paper `#F2EFE8`, ink `#111111`, accent `#1F4FA0`, picture `#A0A0A0`.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: content-first; few large pictures and short text → preset `8`; one family; empty space as active white; no centred axis; pictures fill whole fields.
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md` and `reference.md`, `knowledge/packs/fundamentals.md`: field = integer lines × column; whole-line gutters; one picture size.
- `.cursor/skills/modular-css-grid-builder/SKILL.md` and `reference.md`, `knowledge/packs/modular-grid.md`, `knowledge/grid-presets.json`, `knowledge/formulas.json`: chose preset `8`, ran `emit-css-grid --list` and `--preset 8 --mode print`, used the print type area and unequal margins.
- `.cursor/skills/page-margins-and-type-area/SKILL.md` and `reference.md`, `knowledge/packs/type-area-margins.md`: ran `margin-proportion.mjs` (asymmetric and golden); kept the print preset’s unequal margins rather than equal sides; picture bleed allowed for monumentality.
- `.cursor/skills/media-in-grid/SKILL.md` and `reference.md`, `knowledge/packs/media-in-grid.md`: one field-span picture, no floating cut-out, edges on the same structure as the text.
- `.cursor/skills/swiss-typefaces/SKILL.md` and `reference.md`, `knowledge/typefaces.json`: Helvetica → Inter, one sans family, fallbacks named not embedded, `font-stack.mjs`.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md` and `reference.md`, `knowledge/packs/type-modules.md`: 16/20 body module; 50/60 title = three modules.
- `.cursor/skills/typography-measure-leading/SKILL.md` and `reference.md`, `knowledge/packs/measure-leading.md`: ran measure, line-height and column-count scripts; kept normal tracking and one family.
- `knowledge/packs/layout-patterns.md`: whole-line spaces; title larger at the top (placement 3/4); ragged flush-left setting; checklist of one face and consistent sizes.
- `knowledge/glossary.md`: type area, field, bleed, quietness.
- `templates/content.schema.md`: empty fields and whole-field spans as the content model, even though the poster was written by hand.
- `.cursor/skills/swiss-penpot/SKILL.md` (opening only): skipped; the output is HTML, not Penpot.
- `README.md`: confirmed script entry points and that print A4 at 96 dpi matches 794×1123.

## Skill gaps
- `swiss-page-builder` scaffolds a responsive web page with Google Fonts. This brief needs one offline 794×1123 board, so the print CSS from `emit-css-grid --preset 8 --mode print` was converted to pixels and the poster was written by hand.
- Book presets assume a 12 pt module and 9 pt body. A concert poster needs larger type; the module was reset to 20 px and the field geometry was kept.
- `validate-column-count.mjs` fails both the full type-area width (too many words) and one column (too few) at 16 px. Programme lines are titles, not prose, so they stay on the full type-area width.
- The nested caption size on a 20 px module is 9 px, too small for the ticket line on a poster. Tickets stay at the 16 px body size.
- Offline render cannot load Inter; the poster was judged in the Nimbus Sans fallback.
- `display: contents` on list items did not produce aligned programme columns in the render browser; a three-column table did.

## Self-check
- The cream band between the venue and the picture is the unused depth of field row 1; a tighter poster could start the picture sooner, at the cost of leaving the 8-field rows.
- Composer-to-middot gaps vary because the names differ in length; the middots and work titles do align.
- Nimbus Sans Bold stands in for semibold 600, so the title and date print heavier than Inter would.
