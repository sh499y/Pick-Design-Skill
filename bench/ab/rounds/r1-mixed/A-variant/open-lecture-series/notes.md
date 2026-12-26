# open-lecture-series · A-variant

## Decisions
- Grid / preset and why:
  - **Preset `32` (4 columns × 8 rows, 55 lines)** from Müller-Brockmann's *Grid Systems* (`grid-presets.json`, p. 79–80), mapped 1:1 onto the `794 × 1123 px` A4 board with a **`17 px` vertical baseline module** (matching the book's 12 Didot pt = 4.51 mm = 17.05 px module).
  - **Asymmetric margins** (`page-margins-and-type-area` / `margin-proportion.mjs`): `68 px` top (4 modules), `76 px` right, `120 px` bottom (~7 modules, head:foot ≈ 1:1.62 Golden Section), `51 px` left (3 modules), satisfying `left < top < right < bottom` and preventing a floating or falling type area (`667 × 935 px`).
  - **4 columns** of `154 px` with `17 px` (1-module) gutters (`4 × 154 + 3 × 17 = 667 px`) and **8 rows** of `102 px` (6 lines) with `17 px` (1-line) row gutters (`8 × 6 + 7 × 1 = 55 lines = 935 px`). Four columns allow an off-centre primary axis at Column 2 (`x = 171 px`), an active L-shaped counterform void in Column 1, and a clean 1 + 1 + 2 column allocation (`154 / 154 / 325 px`) for the 3-column lecture table (`date · speaker · topic`) so every entry sits on one line without awkward wraps.
- Typeface and why:
  - **Single family — Helvetica (`--face helvetica` via `font-stack.mjs`)**, written offline-safe as `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif` (rendering in Nimbus Sans on the offline test runner). Unity of typeface matches the brief's one-family constraint and classic Zurich/Basel *Schule für Gestaltung* poster practice.
- Type sizes and weights:
  - All sizes and line boxes lock to integer multiples of the `17 px` baseline module (`type-module-scale.mjs`), using only **two authentic weights** (`400` Regular and `700` Bold) so grey-value contrast stays sharp in Nimbus Sans:
    - **Series title (`Form und` / `Gegenform`)**: `86 px / 85 px` (`5 × 17 px` per line, `10 modules` total), weight `700`, `#000000`.
    - **Subtitle (`Fünf Vorträge über Typographie`)**: `20 px / 34 px` (`2 × 17 px`), weight `700`, accent colour `#D92B1E` (Swiss vermilion, used sparingly as the sole chromatic bridge between title and schedule).
    - **Lecture table (5 rows)**: `16 px / 17 px` inside `51 px` (`3 × 17 px`) rows (1 empty module above + 1 text module + 1 empty module below); dates and speakers in weight `400`, lecture topics in weight `700`, `#000000`, tabular numerals (`tabular-nums`).
    - **Practical details**: `14 px / 17 px` (`1 × 17 px` per line, `2 modules` total), `jeweils 19.30 Uhr` in weight `700`, venue and `Eintritt frei` in weight `400`, `#000000`.
- How each point of the brief maps to the layout:
  - **Reading order & hierarchy**: 1) Monumental staggered title `Form und` (Col 1–3) / `Gegenform` (Col 2–4) at the head; 2) `#D92B1E` subtitle at Row 3 (Cols 2–4) leading across an active `12-module` (`204 px`) white-space band into the 5-row ruled lecture table at Row 5 (Cols 1–4); 3) Practical details anchored to the bottom of Row 8 across Col 2 (`jeweils 19.30 Uhr` / `Eintritt frei`) and Cols 3–4 (`Schule für Gestaltung / Aula /` / `Vogelsangstrasse 15`), mirroring the table's vertical column axes.
  - **Form und Gegenform (active white space)**: The staggered 2-line title carves opposing positive/negative rectangles at top-right (Col 4) and mid-left (Col 1), extending downward into a `391 px` deep Column 1 void and a `204 px` full-width counterform band above the schedule.
  - **Well-built table with rules**: Top `3 px` solid `#000000` structural bar and `1 px` solid `#000000` row hairlines divide the five `51 px` rows cleanly; flush-left alignment to Col 1 (Date), Col 2 (Speaker), and Cols 3–4 (Topic) makes the schedule scan left-to-right effortlessly without middle-dot clutter.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: content-first, one family, whole-line spacing, no centred invitation layout.
- `.cursor/skills/modular-css-grid-builder/SKILL.md`: preset 32 mapped onto the 794×1123 board with a 17 px module.
- `.cursor/skills/page-margins-and-type-area/SKILL.md`: asymmetric margins, head smaller than foot.
- `.cursor/skills/swiss-typefaces/SKILL.md`: Helvetica → Inter / Helvetica Neue / Helvetica / Arial.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md`: title, subtitle, table, and details locked to the 17 px module. After render the title was enlarged to 97 px so the two lines fill the type-area width.
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md`: staggered title, three-column lecture table, rules on the line module.

## Skill gaps
- No text-only poster pattern. Hierarchy without pictures had to be built from grid and type-scale rules alone.
- White space is described as empty fields, but there is little guidance on judging whether a large void is active counterform or leftover.
- Accent colour is allowed; the skills do not constrain quantity or whether the subtitle is large enough to carry red.

## Self-check
- All five lectures, time, venue, and admission are present and verbatim. “weisse” keeps the brief’s spelling.
- Reading order is title, subtitle, lecture table, then practical details.
- The table is a three-column grid with shared rules; topics are bold.
- Remaining weakness: the title size in the HTML (97 px) no longer matches the first decision note (86 px), and the large white band between subtitle and table is quiet rather than tense.
- Notes vs HTML: the built poster uses title 97/85, subtitle 21/34, table 17/17, details 14.5/17.
