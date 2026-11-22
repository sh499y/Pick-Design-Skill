# Pack: Type area, margins, folios, formats

Source pages ~10–11 (DIN), ~33–38 (margins/folios), ~42–49 (type area).

## Type area first questions
Before fixing the type area, know:
- How much text and illustrative matter?
- What nature (prose, stats, photo-heavy)?
- Overall division into text vs illustration

Sketch small, **true to final aspect ratio**. Sketch text realistically (not vague lines) or 1:1 conversion will fail.

## Margins
- Always leave a marginal zone (print trim error **1–5 mm**).
- Aesthetic: well-proportioned margins raise reading pleasure; classics used Golden Section or other math.
- Prefer **unequal** margins for tension.
- **Equal** L/R/head/tail → indecisive, dull.
- Type area optically **too high** → floats upward; **too low** → falls off the page.
- Book spreads: often deeper foot than head; wider **inner** gutter for thick books.
- Picture books: bleed for monumentality; often mix bleed + margined pages.
- Too-small margins: page feels overfull; fingers obscure content.
- Too-large margins: extravagance / stretched thin text.

## Folios (page numbers)
- Above/below type area: offset by **≥1 empty line**.
- Beside type area: distance ≈ **column gutter**; align to a text line.
- Outer placement = dynamic; center = static.
- Folio size usually ≈ body size.
- Unusual: outer margin only; avoid inner/back unless margin is wide enough.

## DIN formats (corrected)
Prefer DIN A for print/PDF. Each step doubles area (fold → next size).

| Size | mm (W×H) |
|---|---|
| A0 | 841 × 1189 |
| A1 | 594 × 841 |
| A2 | 420 × 594 |
| A3 | 297 × **420** (OCR wrongly shows 840) |
| A4 | 210 × 297 |
| A5 | 148 × 210 |

Series: **A** finished, **B** untrimmed, **C** envelopes (A fits in C, C in B).

## Agent procedure
1. Choose page/artboard size (`din-format` via formulas or margin script).
2. Prefer asymmetric or golden margins (`margin-proportion.mjs`); warn if equal.
3. Place folio with empty-line / gutter rules.
4. Re-check optical balance of type area vs page.

## Modern web mapping
- Screen “page” = viewport or content max-width container.
- CSS logical properties: `margin-inline`, `padding-block`.
- `@page` + mm units for print stylesheets.
