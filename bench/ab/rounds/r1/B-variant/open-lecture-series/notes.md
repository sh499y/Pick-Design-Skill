# open-lecture-series · B

## Decisions
- Grid / preset and why: Started from the 12-field (3×4) A4 print grid because the lecture list is three columns. The longest topic wrapped in an equal third, so the outer type area stayed on the 16-field margins and tracks, while the list itself used content-sized columns. Title occupies the first two field rows; the empty remainder of those rows is the Gegenform.
- Typeface and why: one family, Helvetica → Inter, stack `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif`. Offline render falls back to Nimbus Sans. Unity of face; contrast from size and weight.
- Type sizes and weights: Title 112/112 px semibold. Subtitle 28/32 px semibold in accent. Lecture list and details 16/24 px regular. Weights 400 + 600 only.
- How each point of the brief maps to the layout:
  - Series title first, top-left, largest, black, two lines.
  - Subtitle immediately under the title, one grouped yellowish-red mark (`#E63312`).
  - Large white field between title block and list: active counterform.
  - Five lectures as a three-column table; middle dots kept; unequal date and topic lengths make the rhythm.
  - Time, venue, admission last, same size as the list, one grey.
  - Asymmetric print-grid margins; flush left; no centred invitation layout.
  - Paper `#FFFFFF`, ink `#000000`, one accent used once and in a smaller quantity than black.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: content first; empty fields as active white; no centred composition; one family.
- `.cursor/skills/ruder-typography/SKILL.md`: read the matching packs; name the large whites; one main contrast; black first, then unequal accent.
- `knowledge/packs/ruder-form-counterform.md`: keep one large white between title and list; do not crumb the blank into equal leftover gaps.
- `knowledge/packs/ruder-contrast-grey.md`: large–small and semibold–regular as the main opposition; small list type makes the title large; never extra-bold with bold.
- `knowledge/packs/ruder-colour-proportions.md`: yellowish red, large enough semibold subtitle, one grouped mark, black majority.
- `knowledge/packs/ruder-rhythm-variation-image.md`: lecture table rhythm from unequal word lengths; reading path title → list → details.
- `knowledge/packs/ruder-legibility-spacing.md`: list leading kept as lines that still read as one grey block; no decorative grey first.
- `.cursor/skills/swiss-typefaces/SKILL.md` and `reference.md`: Helvetica → Inter; `scripts/font-stack.mjs`.
- `.cursor/skills/modular-css-grid-builder/SKILL.md` and `reference.md`: `scripts/emit-css-grid.mjs --preset 12|16 --mode print --json` for margins, tracks, and type area, scaled to 794×1123.
- `.cursor/skills/page-margins-and-type-area/SKILL.md` and `knowledge/packs/type-area-margins.md`: unequal margins; `scripts/margin-proportion.mjs`.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md`: 16 px module from the scaled 12 pt grid; `scripts/type-module-scale.mjs`.
- `.cursor/skills/typography-measure-leading/SKILL.md`: poster lines may break the 50–60 letter measure (`knowledge/conflicts.md`).
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md` and `knowledge/packs/fundamentals.md`: grid follows the three-part lecture content.
- `knowledge/packs/layout-patterns.md`: whole-line spaces; one family; ragged setting.
- `knowledge/ruder-typography.json` and `knowledge/glossary.md`: colour, weight, and counterform constants.
- `knowledge/conflicts.md`: Müller-Brockmann grid for construction, Ruder for white, contrast, and colour.

## Skill gaps
- `swiss-page-builder` scaffolds a scrolling web page. For this fixed poster I took the print-grid JSON and wrote the board by hand.
- Equal 12-field columns were too narrow for `Rhythmus und Wiederholung` at 16 px. The list columns were then sized to the words so the table would not wrap.
- Web fonts do not load; Inter never appeared. The poster was judged as Nimbus Sans.
- The type-scale script is aimed at web rem sizes; poster display size was set by eye against the 16 px module after the first render.

## Self-check
- The list and the practical details share one size and weight, so the third reading step is quieter than it could be.
- After grouping list and details, a deep white remains under `Eintritt frei` inside the last field plus the grid foot margin.
- A hairline above the list was left out; alignment alone has to carry the table.
