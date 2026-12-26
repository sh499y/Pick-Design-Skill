# akari · B

## Decisions
- Grid / preset and why: Custom 2-column grid on the 794×1123 board, from preset `8` (few large pictures, short text). Type area 620 px, left margin 76, right margin 98. Columns 302 / gutter 16 / 302; the gutter is the axis. A 4-column split was rejected because the longest hours-day line cannot sit in a narrow field. Both picture fields span the full type area.
- Typeface and why: One family, Helvetica → Inter, stack `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif`. Offline render uses Nimbus Sans. Regular weight only; contrast is size.
- Type sizes and weights: Small text 13/16 px regular. Title `akari` 139 px regular, advance-fitted to the 302 px left column, then optically shifted 11 px so the stem of `i` ends on the axis at x=378.
- How each point of the brief maps to the layout:
  - Square `#A0A0A0` field 620×620 at (76, 28), upper part of the board.
  - Text band at y=672, split at the centre gutter.
  - Left: three museum lines flush left; `akari` flush right, ending on the axis.
  - Right: four description lines starting at the axis; hours table under the description after one 16 px empty line.
  - Hours: days in a 188 px column, times on a common tab at x=584.
  - Wide `#A0A0A0` field 620×155 at (76, 892), a quarter of the square’s height.
  - Paper `#443860`, ink `#E5DCCD`. Two sizes only. No rules or decoration.
  - Ruder: large–small contrast; small text as one grey; gutter and unequal margins as counterform; hours under the description so the path crosses the axis once.

## Skills and knowledge used
- `swiss-page-builder`: content-first; few large pictures → 8/6 family; one face; review with Ruder after the grid.
- `swiss-grid-fundamentals` + `knowledge/packs/fundamentals.md` + `modular-css-grid-builder` + `knowledge/packs/modular-grid.md`: 2-column field network; pictures span whole columns; quietness (two picture sizes only).
- `page-margins-and-type-area` + `knowledge/packs/type-area-margins.md`: unequal margins (76/98, top 28, deep foot). Golden Section not used (`knowledge/conflicts.md`).
- `swiss-typefaces` + `font-stack.mjs --face helvetica`: Inter/Helvetica stack, cap-height 0.728, one family.
- `type-scale-baseline-modules` + `type-module-scale.mjs`: 16 px line module for small text and gaps.
- `typography-measure-leading` + `validate-column-count.mjs`: 2 columns at 12–13 px sit in the 7–10 word band on a 620 px type area. Poster lines are short notices, so Ruder’s 50–60 letter measure is not forced (`conflicts.md`).
- `media-in-grid`: picture fields sized to the type area; no strokes on the grey fields.
- `ruder-typography` and packs `ruder-contrast-grey`, `ruder-form-counterform`, `ruder-legibility-spacing`, `ruder-rhythm-variation-image`, `ruder-colour-proportions`: large–small as the main contrast; one grey for the small text; gutter and margins as shaped white; blank line before the hours; pictures as flat surfaces against precise type (contrast, not assimilation). Brief colours override black-plus-red.
- `knowledge/ruder-typography.json`: extra-bold/bold ban; informational one-grey rule.
- Scripts: `emit-css-grid.mjs --list/--preset 8|16|6 --mode print --json`, `margin-proportion.mjs`, `solve-field-lines.mjs`. Scaffold was not used: the brief requires a 794×1123 poster, not a web page.

## Skill gaps
- Book A4 presets use a 468 pt type area; a square of that width cannot sit in the upper half of this board. Custom type-area width was set from the square.
- `swiss-page-builder` scaffolds a scrolling web page. The poster was built by hand from the same grid math.
- Offline render ignores Inter; sizes were judged and fitted on Nimbus Sans.
- Hours-day lines are longer than a 4-column field, so the table tab is a measured column inside the right half, not a preset field edge.

## Self-check
- The square (620 px) runs slightly past the vertical midline; a smaller square would have tightened the hours table.
- The wide picture keeps a deep foot instead of bleeding; bleed is allowed and would pull the grey to the bottom edge.
- Title alignment depends on the 11 px optical shift measured on Nimbus Sans.
