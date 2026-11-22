# Pack: Swiss grid fundamentals

Source: Müller-Brockmann, *Grid Systems* — “The typographic grid”, purpose, philosophy. Pages ~6–9 in scan markers. Verified against English prose; see `knowledge/cleaned/book-en.md`.

## Definition
- A **grid** divides a plane into fields (or space into compartments).
- **Field height** = a specific number of text lines.
- **Field width** = column width.
- Dimensions are stated in typographic measures (points / ciceros) — for web, map to `rem` / `px` via a chosen body module.

## Gutters
- Fields are separated so pictures do not touch and captions can sit below images.
- **Vertical** distance: 1, 2, or more text lines (empty lines).
- **Horizontal** space: depends on type size and illustration size.

## Fitting content
- Typography, photography, illustration, and colour are sized to grid fields and fitted precisely into them.
- Smallest illustration = smallest field.
- Larger media = 1, 2, 3, 4… combined fields.
- Goal: uniformity in presenting visual information.

## Quietness rule
> The fewer the differences in the size of the illustrations, the quieter the impression created by the design.

## Purpose (agent checklist)
Use a grid to:
1. Construct the argument objectively with visual means
2. Arrange text and illustration systematically and logically
3. Organize material in a compact arrangement with its own rhythm
4. Structure information so it is intelligible and tense (not slack)

Also: economic (faster/cheaper), rational (uniform style), and attitudinal (clarity as cultural responsibility).

## Credibility
Clear titles, subtitles, texts, illustrations, and captions are read faster, understood better, and remembered better. Order supports credibility.

## Agent procedure
1. Analyse content volume, picture count/sizes, and hierarchy needs **before** picking columns/fields.
2. Choose a field network specific to the job — there is no universal “one grid”.
3. Prefer fewer image size variants for a quiet layout.
4. Keep all elements on integer field spans.

## Modern web mapping (not from the book)
- CSS Grid / subgrid encode fields; Flexbox for local component rows.
- Use design tokens for column count, field height, and gutters.
- Responsive breakpoints change column count; keep the **same line module** across breakpoints when possible.
