# akari · A-variant

## Decisions
- Grid / preset and why: 4-column poster grid on the 794 × 1123 px board, following preset `16` (the 8-field A4 grid split vertically). `swiss-page-builder` would pick `8` or `6` for few large pictures and short text; those 2-column presets give a centre gutter, but the brief asks for a title that ends on a column end and a two-column hours table, so the 8-field grid is subdivided to 4 columns. Line module is 16 px (book 12 pt at 96 dpi). Type area is 624 px wide — the book’s 468 pt A4 type area at 96 dpi — with 4 × 144 px columns and 16 px gutters. Margins are unequal: left 72, right 98, head 48, foot 0 because the lower picture bleeds. The axis is the end of column 2 (x = 376). The centre gutter (376–392) separates the two halves of the text band. Right-hand text starts at column 3 (x = 392).
- Typeface and why: one family, `helvetica` → `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif` (`swiss-typefaces`). Offline the page renders in Nimbus Sans. Unity of typeface; contrast comes from size and weight only.
- Type sizes and weights: strictly two sizes. Small text 12 px / 16 px, weight 400 (book 9/12 pt analogue). Title `akari` 130 px, weight 700, right-aligned so the last letter ends on the axis. After the first render the Nimbus Sans `i` stopped 10 px short of x = 376 because of the right side bearing, so the title box was extended 10 px; the rendered stem now ends on the axis.
- How each point of the brief maps to the layout:
  - Upper square picture `#A0A0A0`: type-area width, 624 × 624 px, at (72, 48), filling the upper part of the board.
  - Text band between the pictures, split at the axis: left block columns 1–2 (x 72–376), right block columns 3–4 (x 392–696).
  - Left: three museum lines small and flush left at column 1; `akari` large, flush right, ending on column 2 end.
  - Right: four description lines small, starting at column 3; hours table under the description, also starting at the axis.
  - Hours: two-column table, days in the first column, times on one common tab (x ≈ 587).
  - Lower wide picture `#A0A0A0`: same 624 px width, 163 px visible (about a quarter of 624), bleeding off the bottom edge.
  - Colours: paper `#443860`, ink `#E5DCCD`. No rules, no decoration.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: start here; content first; few large pictures and short text point to a simple grid; one family; no arbitrary margins; pictures fill whole fields. The “do not centre the whole composition” rule was set aside because this brief requires a centre-axis split.
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md` and `reference.md`, plus `knowledge/packs/fundamentals.md`: field = integer lines × column; vertical gutters as whole empty lines; quietness (two picture sizes only); grid chosen for this job.
- `.cursor/skills/modular-css-grid-builder/SKILL.md` and `reference.md`, plus `knowledge/packs/modular-grid.md` and `knowledge/grid-presets.json`: listed presets; used `16` as the 8-field grid split to 4 columns; 12 pt / 16 px module; A4 type area 468 pt. Print JSON for presets `16`, `8`, `32`, and `6` set the column logic and unequal book margins.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md` and `reference.md`, plus `knowledge/packs/type-modules.md`: body 12/16 on a 16 px module; title line box 112 px = 7 modules; spaces in whole lines (16 / 32).
- `.cursor/skills/swiss-typefaces/SKILL.md` and `reference.md`, plus `knowledge/typefaces.json`: Helvetica → Inter, stack and cap height; one sans family; bold for display, regular for small text; no same-style pairing.
- `.cursor/skills/page-margins-and-type-area/SKILL.md` and `reference.md`, plus `knowledge/packs/type-area-margins.md`: unequal margins; bleed allowed for the lower picture; `margin-proportion.mjs` confirmed the book/asymmetric preference, then the poster type area was fitted to the square picture.
- `.cursor/skills/media-in-grid/SKILL.md` and `reference.md`, plus `knowledge/packs/media-in-grid.md`: both pictures span the full type-area width; tables treated as field-sized content; no floating decoration.
- `.cursor/skills/typography-measure-leading/SKILL.md` and `reference.md`, plus `knowledge/packs/measure-leading.md`: 2-column halves at 12 px sit in the 7–10 word band; 4 narrow columns do not, so the text band uses the two halves rather than four text columns; normal tracking; short poster lines may break the measure rule.
- `knowledge/packs/layout-patterns.md`: whole-line spacing; title placement by size and position; ragged short lines; consistency checklist.
- `knowledge/glossary.md`: type area, field, gutter, bleed, quietness.
- `.cursor/skills/swiss-penpot/SKILL.md` (opening only): A4 boards at 96 dpi are 794 × 1123, matching this poster board.
- Scripts: `emit-css-grid.mjs --list` and `--mode print --json`; `font-stack.mjs --face helvetica`; `margin-proportion.mjs`; `type-module-scale.mjs`; `compute-measure.mjs`; `suggest-line-height.mjs`; `validate-column-count.mjs`; `solve-field-lines.mjs`; `build-modular-grid.mjs --help`.

## Skill gaps
- `swiss-page-builder` and `scaffold-page.mjs` build scrolling web pages, not a fixed 794 × 1123 poster. The poster was built by hand from the grid, type, margin, and media skills.
- `type-module-scale.mjs` stops at display sizes far too small for a title that must fill a 304 px half-column. The title size was chosen from the rendered Nimbus Sans width of `akari`.
- No skill covers optical side-bearing: a right-aligned word can sit short of the grid line even when its box ends there. The first render showed a 10 px gap; the title box was extended by that amount.
- Book A4 type-area width at 96 dpi (624 px) makes a square taller than half of 1123 px. The brief’s “square about the width of the type area” was kept; “upper half” was read as the large picture occupying the top of the poster.
- Offline, Inter does not load. The stack still names Inter, and the result was judged in Nimbus Sans.

## Self-check
- The square (624 px) runs past the vertical midpoint; a shorter square would match “upper half” more literally but would narrow the type area.
- Right-hand text starts at x = 393, one pixel after column 3, from the left side bearing of the first letters.
- The title baseline sits a little below the last hours line; aligning those two baselines would tighten the band.
- The hours tab is a fixed 176 px measure inside the right half, not the start of column 4, because `Dienstag, Donnerstag, Freitag` is wider than one 144 px column at 12 px.
