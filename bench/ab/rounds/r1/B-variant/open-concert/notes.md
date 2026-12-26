# open-concert · B

## Decisions
- Grid / preset and why: Müller-Brockmann preset `8` (2×4) on A4, converted to the 794×1123 board. Content is one large picture plus a short concert bill, which the page-builder maps to `8` or `6`. The picture occupies two columns × two field rows so it is a single quiet size. Unequal book margins (head 18.99 mm, right 20.42 mm, foot 30.98 mm, left 13.61 mm) keep the type area from floating.
- Typeface and why: one family, Helvetica → `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif`. 1960s Basel/Zürich concert bills used a grotesque; Helvetica is the period face. Offline render falls back to Nimbus Sans.
- Type sizes and weights: three sizes only — display 36 pt bold (orchestra), text 12 pt regular/bold (series, date, venue, personnel, programme), ticket 9 pt regular. Regular + bold is a line/surface pair; no extra-bold. Line module 12 pt, matching the `8` grid.
- How each point of the brief maps to the layout:
  - Orchestra name: large blue bold, two unequal lines (`Kammerorchester` / `Basel`) at the top of the type area.
  - Series: 12 pt black under the name, one empty line of air.
  - Picture field `Bild`: `#A0A0A0`, no label, spanning the two-column type width; left and right edges match the title and the ticket line so picture and text share one type area. Height is two field rows plus the gutter.
  - Date, venue, Leitung, Solistin: 12 pt black, date in bold as the time signal.
  - Programme: three ragged lines, composer bold + work regular, unequal lengths as the rhythm of the list.
  - Tickets: 9 pt at the foot of the type area, same left axis.
  - Colour quantity: black is paramount; accent `#1F4FA0` is only the large orchestra name (grouped, not sprinkled, not 50/50). Paper `#F2EFE8`. Grey picture is the photograph stand-in, not a second accent.
  - Type/image: **contrast** — precise grotesque against a diffuse grey photographic field. Held throughout.
  - Counterform: unequal margin slits, deep foot, ragged programme whites, and the large white between the programme and the ticket line.
  - Avoided: centred layout, decoration, motifs, gradients, rules, second family, fourth size.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: content-first; few large pictures → preset `8`; one family; no centred axis; Ruder review after construction. Scaffold/web workflow was not used because the brief is a fixed 794×1123 poster.
- `.cursor/skills/ruder-typography/SKILL.md` and `knowledge/ruder-typography.json`: assimilation vs contrast, counterform, colour quantity, rhythm, no extra-bold with bold.
- `knowledge/packs/ruder-rhythm-variation-image.md`: unequal programme line lengths; contrast of precise type against diffuse picture; reading path down the bill.
- `knowledge/packs/ruder-colour-proportions.md`: black first; accent only in large bold type; unequal quantities; grouped colour. Brief named blue, so yellowish-red default was not used.
- `knowledge/packs/ruder-contrast-grey.md`: small series type makes the orchestra name large; regular/bold pair; poster may use more than one grey.
- `knowledge/packs/ruder-form-counterform.md`: named the leftover whites; kept them large; unequal margins.
- `knowledge/packs/ruder-legibility-spacing.md`: ragged programme; posters may break 50–60 measure; ticket line is 68 characters and stays one line.
- `knowledge/conflicts.md`: Müller-Brockmann grid for construction, Ruder for white/colour/picture; 50–60 letters primary, posters may break measure.
- `knowledge/glossary.md`: counterform, grey, assimilation/contrast, bleed.
- `.cursor/skills/swiss-typefaces/SKILL.md` + `reference.md` and `scripts/font-stack.mjs`: Helvetica → Inter stack and weights.
- `.cursor/skills/modular-css-grid-builder/SKILL.md` + `reference.md` and `scripts/emit-css-grid.mjs --preset 8 --mode print`: A4 margins, type area, two-field picture height.
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md` and `knowledge/packs/fundamentals.md`: one picture size; content before grid.
- `.cursor/skills/media-in-grid/SKILL.md` and `knowledge/packs/media-in-grid.md`: picture fills whole fields; no floating tint.
- `.cursor/skills/page-margins-and-type-area/SKILL.md` and `knowledge/packs/type-area-margins.md`: unequal margins; `margin-proportion.mjs` was checked, then the book `8` margins were used.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md` and `scripts/type-module-scale.mjs`: 12 pt module candidates; poster sizes then limited to three by the brief.
- `knowledge/packs/layout-patterns.md`: whole-line spacing, ragged setting, one face.
- `knowledge/packs/measure-leading.md`: titles and posters may break body measure.
- `knowledge/packs/modular-grid.md`: 8-field pitch and type area.
- `templates/content.schema.md`: read; not used, because the poster is hand-built HTML rather than a scaffolded page.

## Skill gaps
- `swiss-page-builder` is written for a responsive web page (scaffold, Google Fonts, G-key overlay). The A/B protocol wants one offline `poster.html` at 794×1123, so the grid was taken from `emit-css-grid --mode print` and written by hand.
- Picture fields must be unnamed flat `#A0A0A0` in the protocol, while the brief says the field is named “Bild”. The name is only `id` / `aria-label`, not visible type.
- Book 8-grid body is 9–10 pt on a 12 pt module. At poster viewing size that felt small, so informational type is 12/15 pt, slightly off the book module.
- Ruder colour packs assume yellowish red. The brief’s accent is blue; quantity and weight rules were kept, the hue was not.

## Self-check
- The white between the programme and the ticket line is large; pulling tickets up would tighten the bill but lose the foot alignment.
- Date, venue, personnel and programme share 12 pt, so the programme rhythm depends on bold composers and unequal rags rather than a size jump.
- After the first render the picture bled right; the second render locked it to the type-area edges so picture and text share one structure.
