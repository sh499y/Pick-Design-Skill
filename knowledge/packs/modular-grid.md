# Pack: Modular grid construction

Source: “Construction of the type area” + “Construction of the grid”, pages ~50–56. Core worked example p.51–52.

## Column systems
| Columns | Notes |
|---|---|
| 1 | Too little freedom for image sizes |
| 2 | Text / images in separate or stacked columns; can subdivide → 4 |
| 3 | Flexible sizes; can → 6; lines get narrow → smaller type |
| 4 | Dense text + many pictures/stats; can → 8, 16 |

Rule of thumb: **narrower column → smaller type** to keep ~7–10 words/line. Wider columns get larger type. Prefer systems that subdivide evenly (2→4→8; 3→6).

## Construction procedure
1. Study format, content, typeface, production constraints.
2. Small sketches in **final aspect ratio**.
3. Choose column count; iterate type sizes until readable at ~30–35 cm analogue.
4. Discard weak sketches; enlarge 2–3 finalists to 1:1; keep one.
5. Sketch body lines into columns.
6. Overlay horizontal fields; first line flush to top of field, last line on bottom edge.
7. **Calculate** integer line fit (see formula).
8. Align images, captions, titles to the module.
9. Re-check margins vs page; if wrong, restart.

Sketch sequence (Figs 1–8): type area → columns → horizontal fields → fit line count → insert empty-line gutters → verify alignment.

## Core formula
```
total_lines = fields × lines_per_field + (fields − 1) × gutter_lines
```
All integers. No half lines.

### Worked example
- Draft depth = 57 lines; want 4 equal fields; gutter = 1 empty line → 3 gutters.
- `57 − 3 = 54`; `54 / 4 = 13.5` → invalid.
- Next whole: **13 lines/field** → `4×13 + 3 = 55` lines.
- Run: `node scripts/solve-field-lines.mjs --total 57 --fields 4 --gutter 1`

## Image / field rules
- Illustrations, tables, statistics = field-sized like photos.
- Combine fields into larger blocks; top/bottom edges still align to text lines.
- Capsules: top of image ↔ capital height; bottom ↔ descenders.

## A4 presets (book styles)
Catalog: [`knowledge/grid-presets.json`](../grid-presets.json) — cicero/pt from diagrams.

| Preset | Columns × rows | Notes |
|---|---|---|
| `8` | 2 × 4 | 19 cic cols, 12 cic 9 pt rows; leaflets/brochures |
| `8-caption-1` / `8-caption-3` | 2 × 4 | deeper row gutters for 1 or 3 caption lines |
| `16` | 4 × 4 | subdivision of 8-field |
| `20` | 4 × 5 | 8 cic 10 pt cols; 20 size formats |
| `32` | 4 × 8 | 9 cic cols; book’s own fine mesh |
| `18` | 3 × 6 | 53-line example (derived line math) |
| `6` | 2 × 3 | construction sketch |

```bash
node scripts/emit-css-grid.mjs --list
node scripts/emit-css-grid.mjs --preset 8 --unit rem
node scripts/emit-css-grid.mjs --preset 20 --svg
```

## Agent procedure
1. `solve-field-lines.mjs` for vertical integer solution.
2. `build-modular-grid.mjs` for JSON model (page, margins, columns, fields, gutters, line-height).
3. `emit-css-grid.mjs` for CSS Grid tracks + optional SVG overlay.
4. Validate measure with `validate-column-count.mjs`.

## Modern web mapping
- `grid-template-columns`: equal `1fr` tracks + column-gap.
- `grid-template-rows`: `repeat(fields, calc(lines_per_field * 1lh))` or fixed rem tracks.
- `gap` block = `gutter_lines * line-height`.
- Subgrid for nested components that must stay on the page module.
