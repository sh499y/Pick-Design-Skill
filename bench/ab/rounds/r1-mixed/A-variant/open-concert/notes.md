# open-concert · A-variant

## Decisions
- **Grid / preset and why:** Adapted Müller-Brockmann's **20-field modular grid (`4 × 5`, preset `20`, book scan pp. 68–71)** to the `794 × 1123 px` A4 poster board using `build-modular-grid` pitch math on a **`24 px` poster baseline module** (`pitchLines = 8`, `gutterLines = 1`, `fieldLines = 7`, optical `trim = 6 px` → `row = 162 px`, `rowGap = 30 px`, `pitch = 192 px`). Margins are deliberately unequal (`top: 72 px` [`3 × 24 px`], `right: 66 px`, `bottom: 121 px`, `left: 44 px`; `left:right = 0.40:0.60` matching `presets.mjs`, `top < bottom` near the Golden Section `1:1.68` so the type area never floats or falls). Four uniform columns of `156 px` with `20 px` gutters create two primary flush-left vertical axes: Axis 1 (`x = 44 px`, Column 1) for concert metadata and composers, and Axis 2 (`x = 220 px`, Column 2) as the master structural spine uniting the orchestra title, the picture field, the musical works, the soloists/conductor, and the box office line.
- **Typeface and why:** Single sans-serif family **`helvetica`** from `swiss-typefaces` (cast by Miedinger & Hoffmann at Haas near Basel, 1957 — historically authentic to a 1960s Basel concert poster), written with the offline-safe stack `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif` (`--cap-height: 0.728`), rendering cleanly in the system's **Nimbus Sans** (Helvetica metric/form clone).
- **Type sizes and weights:** Strictly **three sizes** derived via `type-scale-baseline-modules` (`typeScale` on base module `M = 24 px`) and **two weights** (`400` Regular, `700` Bold — matching the installed Regular/Bold cuts of Nimbus Sans for guaranteed grey-value contrast):
  1. **Display (`42 px / 48 px`, `2 × M`, Bold `700`):** `Kammerorchester Basel` (`leading/size = 14.3%`).
  2. **Body / Programme (`18 px / 24 px`, `1 × M`, Bold `700` & Regular `400`):** Programme composers and works, conductor, and soloist (`leading/size = 33.3%`).
  3. **Caption / Metadata (`13 px / 16 px`, `3 lines = 2 × M` [`caption-3in2`], Bold `700` & Regular `400`):** Series label, date/time, venue, and ticket pre-sale line (`leading/size = 23.1%`).
- **How each point of the brief maps to the layout:**
  - **One unified picture-and-text structure:** `Bild` (`#A0A0A0`, flat rectangle with no stroke, label, or motif) spans **Columns 2–4 across Rows 2–3** (`y = 264..618`, `354 px` tall) and bleeds past the right margin to the board edge (`x = 220..794`, `574 × 354 px`, `1.62:1` Golden Rectangle). Its left edge locks onto the master `x = 220 px` spine shared by `Kammerorchester Basel` above (Row 1) and the works/artists/tickets below (Rows 4–5); its top edge (`y = 264 px`) locks horizontally to the Date & Venue block in Column 1, Row 2.
  - **Head hierarchy (Row 1, `y = 72..234`):** `3. Abonnementskonzert` anchors `(Col 1, Row 1)` in `#1F4FA0` Bold `13/16 px` on a single crisp line, cap-aligned with the two-line display heading `Kammerorchester` / `Basel` (`#111111` Bold `42/48 px`) across Columns 2–4, leaving active white space beneath both before Row 2.
  - **Date & Venue (Row 2, Col 1, `y = 264`):** `Donnerstag, 12. März, 20.00 Uhr` and `Stadtcasino Basel, Musiksaal` sit ragged-right in Column 1 (`13/16 px` Regular `#111111`), separated by one `16 px` caption line, while Column 1 Row 3 remains open `#F2EFE8` paper beside the lower half of `Bild`.
  - **Programme list rhythm (Row 4, `y = 648..810`):** The three programme entries bridge all four columns — composers flush-left in Column 1 (`x = 44 px`, `#1F4FA0` Bold `18/24 px`), the verbatim middle dot `·` on a fixed plumb line in the `20 px` column gutter (`#1F4FA0` Bold), and work titles flush-left on the `x = 220 px` spine across Columns 2–4 (`#111111` Regular `18/24 px`), separated by **one whole empty line module (`24 px`)** between items and framed by open Column 1 white space in Rows 3 and 5.
  - **Performers & Tickets (Row 5, Cols 2–4, `y = 840..1002`):** Column 1 stays empty active white space while `Leitung: Heinz Holliger` and `Solistin: Patricia Kopatchinskaja, Violine` sit as a tight two-line couplet at the top of Row 5 (`x = 220 px`, `18/24 px` `#111111`, names Bold `700`, role prefixes Regular `400`), and `Vorverkauf: Bider & Tanner, Aeschenvorstadt 2, Telefon 061 206 99 96` anchors the bottom of Row 5 (`13/16 px` Regular `#111111`), ending cleanly at the `y = 1002 px` foot line.
  - **Colours & restraint:** Paper `#F2EFE8`, primary ink `#111111`, structural accent `#1F4FA0` used consistently for the concert's subscription series identifier and the three programme composers + dots; zero centring, rules, motifs, or gradients.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: content-first layout, one family, whole-line gaps, no centring or decoration.
- `.cursor/skills/modular-css-grid-builder/SKILL.md`: 20-field (4×5) architecture adapted to the 794×1123 board on a 24 px module.
- `.cursor/skills/page-margins-and-type-area/SKILL.md`: unequal margins, `left < right`, `top < bottom`.
- `.cursor/skills/swiss-typefaces/SKILL.md`: Helvetica → Inter / Helvetica Neue / Helvetica / Arial.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md`: three nested sizes (42/48, 18/24, 13/16) on the 24 px module.
- `.cursor/skills/media-in-grid/SKILL.md`: one picture field spanning whole columns and bleeding to the right edge.
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md`: shared vertical spine at column 2 for title, picture, works, and credits.

## Skill gaps
- No concert-poster pattern. The programme list, composer column, and ticket line had to be invented from general grid rules.
- Picture-and-type relation is only “fill whole fields”. There is no rule for whether the photograph should assimilate or contrast with the type.
- Accent colour is allowed by the brief; the skills do not say how much blue to use or whether it should stay grouped.

## Self-check
- All brief copy is present, including tickets.
- One picture field named Bild, bleeding right; one family; three sizes.
- Programme reads as a two-column list with composers in accent and works on the shared spine.
- Remaining weakness: the date and venue sit in a narrow left column and wrap, and the lower half has a large empty left field that is only partly active.
