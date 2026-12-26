# jazz-and-pop · B

## Decisions
- Grid / preset and why: One-column type area. The brief requires the list and the square picture to share one full type-area width, so a multi-column preset would split that width. The 8-field leaflet grid is the skill match for few large pictures and short text; both columns are merged into one type area. Board 794×1123. Type area 740 px wide so a large square can fill the lower two thirds. Unequal poster margins: left 22, right 32. Book-page asymmetric margins were rejected because they shrink the square below the lower two thirds. Golden Section was not used (Ruder / conflicts: do not lock to it unless the brief asks).
- Typeface and why: Helvetica via the swiss-typefaces default (`Inter` substitute). Offline render falls back to a Helvetica-metric sans. One family, bold only, as the brief requires. Stack: `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif`.
- Type sizes and weights: One size, 29.2 px, weight 700, lowercase, letter-spacing normal. The last line fills the 740 px type area. Line module 32 px so 11 ruled lines fit the top third. Rule weight 1 px (~0.75 pt), within hairline–1 pt. Hours: first column 128 px; times share one tab at the same x. Text sits on one shared baseline, 2 px above the lower rule of each band.
- How each point of the brief maps to the layout:
  - Top third: 11 ruled lines on a 32 px module, starting 16 px from the top.
  - Lower two thirds: one `#A0A0A0` square, 740×740, same width as the list, sitting under the list and running to the bottom edge.
  - Title only in `#D92A00`; all other lines `#222222` on `#F5F5F5`.
  - Thin rule above every line; closing rule below the last line; rules exactly 32 px apart; every line on the same baseline offset inside its band.
  - Hours tab-aligned: days in a narrow first column, times on a common tab.
  - Hierarchy from accent, order, and rules only; no second size.
  - Ruder, where the brief leaves room: main contrast is thin line vs large grey surface, plus one grouped red title against much black (unequal colour quantity, large bold type). Counterform: paper margins reach the left, right, and top edges; the gap between list and picture is one shaped white. Grey: one informational grey for the list, darkened by bold, with the picture as a second, quieter surface. Type/image: contrast (precise ruled type against a flat grey field).

## Skills and knowledge used
- `swiss-page-builder`: content-first, one family, pictures fill the type-area width, review with Ruder after construction. Scaffold was skipped because this is a fixed poster board, not a scrolling page.
- `swiss-typefaces` + `scripts/font-stack.mjs`: Helvetica → Inter, bold 700, normal tracking, commercial faces named only as fallbacks.
- `swiss-grid-fundamentals` + `knowledge/packs/fundamentals.md`: content first; one picture size; field width equals the single column.
- `modular-css-grid-builder` + `scripts/emit-css-grid.mjs --list`: 8-field leaflet grid as the content match; columns merged because the brief locks list width to picture width.
- `page-margins-and-type-area` + `scripts/margin-proportion.mjs`: unequal margins; book asymmetric/golden recipes rejected because they fight the brief’s square filling the lower two thirds.
- `type-scale-baseline-modules` + `scripts/type-module-scale.mjs`: one module for every line; rules and picture edges sit on that module.
- `media-in-grid` + `knowledge/packs/media-in-grid.md`: picture sized to the type area; no stroke, label, or decoration.
- `typography-measure-leading` + `scripts/suggest-line-height.mjs` + `scripts/compute-measure.mjs`: short-notice leading was checked, then overridden by the brief’s large fill-width size and 11 lines in the top third. Conflicts: posters may break body measure.
- `ruder-typography` + `knowledge/ruder-typography.json` + `knowledge/conflicts.md`: contrast, counterform, grey, colour quantity; no Golden Section lock; no extra-bold with bold.
- `knowledge/packs/ruder-contrast-grey.md`: line vs surface as the main opposition; one grey for the informational list.
- `knowledge/packs/ruder-form-counterform.md`: leftover white treated as form; crumbs avoided; geometric square kept because the brief asks for a square.
- `knowledge/packs/ruder-colour-proportions.md`: one red title, large and bold, unequal quantity against black, not sprinkled.
- `knowledge/packs/ruder-rhythm-variation-image.md`: contrast between precise type and flat grey field; reading path down the ruled list then into the picture.
- `knowledge/packs/ruder-legibility-spacing.md`: rules articulate the list; even grey judged from a distance.
- `knowledge/packs/layout-patterns.md` and `knowledge/packs/type-area-margins.md`: whole-module spacing where the thirds allowed it; unequal margins.

## Skill gaps
- `swiss-page-builder` is written for a responsive web page (scaffold, Google Fonts, G-key overlay). A 794×1123 poster needed a hand-built board on the same module.
- Book margin scripts assume a text page with a deep foot. That type area cannot hold a square filling the lower two thirds, so poster margins were set from the brief’s geometry.
- `suggest-line-height.mjs` wants ~40 px leading at 29 px. Eleven such lines cannot sit in the top third above a square of fill-width type. The brief’s ruled module won; the rules keep each line readable.
- Offline render cannot load Inter. The specified fallback stack was used and judged as rendered.

## Self-check
- Leading is tight: umlauts sit 3 px under the upper rule and descenders 2 px above the lower rule. A larger module would push the list out of the top third.
- The gap between the closing rule and the picture is 15 px, less than one 32 px module, because the square has to fill the lower two thirds.
- The picture meets the bottom edge, so paper does not reach that edge. Left, right, and top margins keep white on the other three sides.
- Ruder’s optical-square correction was not applied; the brief asks for a square.
