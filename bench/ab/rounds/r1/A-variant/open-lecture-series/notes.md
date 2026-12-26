# open-lecture-series · A

## Decisions
- Grid / preset and why: Book preset `16` (4×4), print mode. The brief has no pictures and a short lecture list that must read as a table of date · speaker · topic. Four columns let the topic span two fields while date and speaker each take one; the 8-field leaflet grid is too coarse for that table, and `32` is a fine picture mesh. The empty `1fr` band between subtitle and table is the Gegenform: active white space, not leftover padding. Margins come from the print preset (unequal: deeper foot, wider right), converted from mm to the 794×1123 board.
- Typeface and why: One family, Helvetica → Inter, as the Swiss default. Offline the stack falls back to Nimbus Sans. Only Regular 400 and Bold 700, because Nimbus Sans has no real 300/600 cuts. Contrast is size, weight, and one accent, not a second family.
- Type sizes and weights: Title 112/120 px bold (display, two lines: “Form und” / “Gegenform”). Subtitle 20/24 px regular. Lecture rows 20/24 px: dates bold, speakers regular, topics regular. Practical details 16/24 px; “Eintritt frei” bold. Line module 24 px. Hairline rules (1 px, ink) separate table rows; the brief allows rules.
- How each point of the brief maps to the layout:
  - Series title first, top-left, largest and bold, two lines so the right of the title band stays empty.
  - Subtitle under the title in the accent colour, still smaller than the title.
  - Then the five lectures as a four-column table, dates in accent so the eye hits date · speaker · topic in that order.
  - Practical details last, at the foot of the type area: time, venue, admission, all left-aligned.
  - Paper `#FFFFFF`, ink `#000000`, accent `#C8102E` used only on the subtitle and the five dates.
  - No pictures, no icons, no gradients, no centred invitation-card axis. Text stays horizontal; rotation is unnecessary for the reading order.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: content first; do not centre the composition; empty fields as active white space; one family. The scaffold path is for a responsive web page, so the poster was written by hand on the print grid.
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md` and `knowledge/packs/fundamentals.md`: grid follows this job; no pictures, so the field network organises the table and the empty band.
- `.cursor/skills/modular-css-grid-builder/SKILL.md`, `reference.md`, `knowledge/packs/modular-grid.md`, `knowledge/grid-presets.json`: listed presets, chose `16`, emitted print CSS for margins, columns, gutters and the 12 pt module.
- `.cursor/skills/swiss-typefaces/SKILL.md`, `reference.md`, `knowledge/typefaces.json`: Helvetica → Inter, one sans family, role weights, cap-height 0.728. Stack rewritten to the offline protocol form.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md`, `reference.md`, `knowledge/packs/type-modules.md`: nested sizes on a 24 px module (title 120 = 5 modules, body 24).
- `.cursor/skills/typography-measure-leading/SKILL.md`, `reference.md`, `knowledge/packs/measure-leading.md`: 7–10 words applies to prose; lecture cells are short labels, so the table uses column alignment instead. Normal tracking.
- `.cursor/skills/page-margins-and-type-area/SKILL.md`, `reference.md`, `knowledge/packs/type-area-margins.md`: unequal margins; print preset margins preferred over the looser asymmetric script values so the board stays on the book type area.
- `knowledge/packs/layout-patterns.md`: title placement 4 (still larger, strongest contrast); whole-line spaces; ragged short lines; consistency of size and colour for the same kind of content.
- `knowledge/glossary.md`, `knowledge/formulas.json`: field, empty line, measure, DIN A4.
- `.cursor/skills/media-in-grid/SKILL.md`: read; no pictures or tint fields on this brief.
- Scripts: `emit-css-grid.mjs --list` and `--preset 16 --mode print` (also compared 8, 12, 20, 32, ibm-21, wide-narrow); `font-stack.mjs --face helvetica`; `type-module-scale.mjs`; `margin-proportion.mjs`; `compute-measure.mjs`; `suggest-line-height.mjs`; `validate-column-count.mjs`.

## Skill gaps
- `swiss-page-builder` builds a scrolling web page with Google Fonts and a G-key overlay. It does not emit a 794×1123 overflow-hidden poster. Print CSS from `emit-css-grid --mode print` supplied the A4 geometry; the board was written in px by hand.
- Offline render cannot load Inter. The protocol fallback (Nimbus Sans) was used, and weights were limited to 400/700 so the hierarchy still holds.
- Book presets are picture grids. A type-only lecture table needed the 4-column division of preset `16`, but not the 57 mm picture-row heights; those rows would have clipped the 112 px title. Vertical placement used the line module and one flexible empty band instead.
- `validate-column-count.mjs` fails the lecture columns against the 7–10 word measure. That check is for body prose; the brief’s list is a table of short names.

## Self-check
- The date column is only a little wider than “11. November”; a slightly wider first column would give the speakers more air.
- The empty band is large. It is meant as Gegenform, but a judge could still read it as slack if the table felt detached from the title.
- Venue, time and admission sit close under the table; another 24 px above the details would separate the last group more clearly.
