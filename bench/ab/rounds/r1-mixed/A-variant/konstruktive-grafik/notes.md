# konstruktive-grafik · A-variant

## Decisions
- Grid / preset and why:
  A 4-column × 6-row custom modular grid (`24` fields) on the `794 × 1123 px` A4 board, built via `build-modular-grid.mjs` using the unequal margin logic of `page-margins-and-type-area` (`top: 112px`, `right: 76px`, `bottom: 179px`, `left: 54px`, so `left < right` and `top < bottom` at ≈ 1 : 1.60 Golden Section ratio) and the 4-column A4 subdivision of presets `16`/`20`/`32` (`151px` columns, `20px` column gutters; `117px` field rows, `26px` 1-line row gutters on a `26px` medium line module with `13px` cap-height trim). Six rows give an asymmetric `2 rows above : 1 row text band : 3 rows below` vertical division so Row 3 (`y = 398–515px`, midpoint `456.5px` vs `561.5px` board center) places the horizontal text band cleanly a little above the middle without centring it.
- Typeface and why:
  `akzidenz-grotesk` from `swiss-typefaces` (`font-stack.mjs --face akzidenz-grotesk`), the classic Swiss 19th-century grotesque recommended in `knowledge/typefaces.json` for Swiss posters and single-family body+display unity, written as `"Work Sans", "Helvetica Neue", Helvetica, Arial, sans-serif` (rendering offline in Nimbus Sans).
- Type sizes and weights:
  Strictly three sizes in one grotesque family, harmonized to a nested vertical module (`type-scale-baseline-modules`):
  1. Large bold title: `44px` (`font-weight: 700`), cap-aligned to the top of Row 3 (`y = 398px`), occupying the upper `2 × 26px = 52px` of the band across Columns 1–3.
  2. Medium bold venue and exhibitors: `18px` (`font-weight: 700`) on a `26px` line module (`18/26px`). Five lines in Column 4 (`Arbeiten / von / Richard P. Lohse / Hans Neuburg / Carlos L. Vivarelli`) span `13px cap + 4 × 26px = 117px` (the exact Row 3 height), while three lines of venue (`Kunstgewerbe / museum / Zürich`) occupy the lower `3` lines of Column 1 (`y = 450–515px`), sharing baselines with lines 3–5 of the exhibitors column.
  3. Small regular hours and dates: `12px` (`font-weight: 400`) on a `14.25px` nested sub-module (`5` lines: 3 hours lines + 1 whole empty line + 1 dates line, `8px cap + 4 × 14.25px = 65px`), occupying `y = 450–515px` across Columns 2–3 so both top cap-height and bottom baseline align with the venue and exhibitors columns.
- How each point of the brief maps to the layout:
  - *One horizontal text band a little above the middle:* Row 3 (`y = 398–515px`) holds 100% of the text across all 4 columns.
  - *Title, venue, hours beside venue, separate exhibitor column:* Title spans Columns 1–3 at the top of Row 3; below it sit Venue in Column 1 (`Kunstgewerbe / museum / Zürich`) and Hours + Dates beside it in Columns 2–3; Column 4 is dedicated exclusively to the Exhibitors list (`Arbeiten / von` + three names).
  - *Three bleeding picture fields (`#A0A0A0`) in whole grid fields sharing grid lines with the band:*
    1. Top narrow, tall field: Column 2, Rows 1–2 + top margin bleed (`x = 225–376px`, `y = 0–372px`), stopping one grid row-gutter above Row 3 (`y = 398px`), sharing `x = 225px` with the flush-left edge of the Hours/Dates column.
    2. Bottom-right field: Column 4, Rows 4–5 + right margin bleed (`x = 567–794px`, `y = 541–801px`), bleeding off the right edge only and sharing `x = 567px` with the flush-left edge of the Exhibitors column.
    3. Bottom-left field: Columns 1–2, Rows 5–6 + left & bottom margin bleed (`x = 0–376px`, `y = 684–1123px`), bleeding off the left and bottom edges and sharing `x = 376px` with the right grid line of Column 2 (matching the right edge of the top narrow field).
  - *Colours & surface:* Paper `#E3C205`, ink `#000000`, flat `#A0A0A0` picture fields, no rules or decoration, flush-left ragged-right setting.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: content-first workflow, one grotesque family, whole-line spacing, no decoration.
- `.cursor/skills/modular-css-grid-builder/SKILL.md` and `scripts/build-modular-grid.mjs`: 4-column A4 subdivision, whole-field picture sizes, shared grid lines between pictures and the text band.
- `.cursor/skills/page-margins-and-type-area/SKILL.md` and `scripts/margin-proportion.mjs`: unequal margins (`left < right`, `top < bottom`).
- `.cursor/skills/swiss-typefaces/SKILL.md` and `scripts/font-stack.mjs --face akzidenz-grotesk`: `"Work Sans", "Helvetica Neue", Helvetica, Arial, sans-serif`.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md`: three nested sizes on a 26 px module (44 / 18 / 12).
- `.cursor/skills/media-in-grid/SKILL.md`: picture fields fill whole fields and bleed where the brief allows.
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md`: flush-left columns, one text band, quiet surface.

## Skill gaps
- Book presets assume a 12 pt prose module. The poster needed a custom 26 px module so the three sizes and the band height could lock to whole lines.
- `margin-proportion.mjs` treats the left edge as a book spine. On a single-sheet poster the bleed fields matter more than the spine ratio.
- No poster-specific pattern for a single horizontal information band with a separate name column.

## Self-check
- All brief copy is present, including the three hours lines, dates, and the five exhibitor lines.
- Three sizes only; title is the largest; hours sit beside the venue; exhibitors occupy their own column.
- Top picture bleeds from the top edge; right picture bleeds off the right; bottom-left picture bleeds off the left and bottom. No picture overlaps the band.
- Remaining weakness: the hours block is small and dense next to the medium venue, and the yellow field around the band is large and even.
