# jazz-and-pop · A-variant

## Decisions
- Grid / preset and why: One-column type area, not a book 8/20/32 preset. The brief asks for a single ruled list the full width of the type area and one square picture of that same width. A two- or four-column field grid would split the list or the picture. `swiss-page-builder` is a web scaffold; this board is a fixed 794 × 1123 poster, so the type area is set by hand. Side margins stay modest and slightly unequal (left 44 px, right 48 px) so the square can sit near the lower two thirds. Head 21 px. Gap from the closing rule to the picture is one line module (32 px). Picture bottom lands at 1106 px, leaving a 16 px foot.
- Typeface and why: One family, Helvetica, mapped by `swiss-typefaces` to Inter. Offline the stack falls through to Nimbus Sans. Weight is bold throughout, as the brief requires. No second face.
- Type sizes and weights: One size for every line: 27.5 px / 700. Line module 32 px, so eleven lines plus the closing rule occupy 352 px. Rules 1 px, ink `#222222`. Title only in `#D92A00`. Paper `#F5F5F5`. At this size the longest line, “organisiert durch den neuen berliner kunstverein nbk”, nearly fills the 702 px type area.
- How each point of the brief maps to the layout:
  - All eleven content lines, lowercase, verbatim, each on its own ruled line.
  - Thin rule above every line; last line closed by a rule below; rules 32 px apart; text on a shared baseline inside each module.
  - Hours tab-aligned: days in a 116 px first column, times (and “geschlossen”) on one tab.
  - List and picture share the 702 px type-area width.
  - Picture field: 702 × 702 px square, `#A0A0A0`, no stroke or label, sitting under the list in the lower part of the board.
  - Hierarchy only from the accent title, order, and rules. No larger title.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: start from content, one family, no arbitrary decoration. The scaffold itself is a responsive web page, so the poster board was written by hand.
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md` and `reference.md`, plus `knowledge/packs/fundamentals.md`: content first; one picture size; field width equals the type-area width.
- `.cursor/skills/page-margins-and-type-area/SKILL.md` and `reference.md`, plus `knowledge/packs/type-area-margins.md`: keep a marginal zone and unequal margins. The script’s A4 asymmetric type area (~157.5 mm) was too narrow for a square that fills the lower two thirds, so the type area was widened to 702 px.
- `.cursor/skills/modular-css-grid-builder/SKILL.md` and `reference.md`, plus `knowledge/packs/modular-grid.md` and `knowledge/grid-presets.json`: listed presets and emitted print CSS for `8` and `6`. Those two-column A4 grids do not match this single-column list-plus-square brief, so they were not used as the board.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md` and `reference.md`, plus `knowledge/packs/type-modules.md`: one line module for every line. Mixed caption/title sizes were rejected because the brief requires one size.
- `.cursor/skills/swiss-typefaces/SKILL.md` and `reference.md`, plus `knowledge/typefaces.json`: Helvetica → Inter, bold 700, fallback stack `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif`.
- `.cursor/skills/media-in-grid/SKILL.md` and `reference.md`, plus `knowledge/packs/media-in-grid.md`: picture sized to the type area; closed geometric field; no floating cut-out.
- `.cursor/skills/typography-measure-leading/SKILL.md` and `reference.md`, plus `knowledge/packs/measure-leading.md` and `knowledge/formulas.json`: one family, normal tracking. The 7–10 words-per-line band was set aside because the brief wants display lines that fill the type width.
- `knowledge/packs/layout-patterns.md`: title pattern 1/2, same size as the other lines, contrast from colour and rules rather than a larger face. Vertical space in whole modules.
- `knowledge/glossary.md`: type area, line module, empty line.
- Scripts: `font-stack.mjs --face helvetica` and `--face akzidenz-grotesk`; `margin-proportion.mjs` asymmetric and golden; `emit-css-grid.mjs --list`, `--preset 8 --mode print`, `--preset 6 --mode print`; `type-module-scale.mjs`.

## Skill gaps
- `swiss-page-builder` builds a scrolling web page with Google Fonts. This task needs one offline 794 × 1123 poster, so the board was written by hand.
- Book presets assume a 468 × 657 pt A4 type area and two or more columns. This brief needs one wide column and a square picture, which those presets cannot give without splitting the list or the picture.
- `margin-proportion.mjs` returns a type area too narrow for a square that fills the lower two thirds. Following it would have made the picture much smaller than the brief’s lower-two-thirds placement.
- Type-scale and measure skills assume mixed sizes and running text. The brief’s single-size ruled list sits outside those defaults.
- Offline Inter does not load. The poster was judged in Nimbus Sans Bold.

## Self-check
- Descenders of j, p, g and the comma sit close to the rule below; a little more air in the 32 px module would be safer if the board had more height.
- The picture starts at 405 px, a little below the exact one-third line, because eleven large ruled lines need more than 374 px.
- The last line fills the type width; a 1–2 px optical leftover remains at the right of “nbk”.
