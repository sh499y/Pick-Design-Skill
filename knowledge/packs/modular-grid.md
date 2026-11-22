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

## Pitch model (unifies all book diagrams)
Every field row repeats with a **pitch** of whole lines. The gutter is whole empty lines. A small optical **trim** moves the picture edge from the line box to the cap height and baseline:
```
row = (pitch_lines − gutter_lines) × module − trim
gap = gutter_lines × module + trim
```
On a 12 pt module this reproduces the measured diagrams exactly:
| Grid | Pitch | Gutter | Trim | Row / gap (pt) |
|---|---|---|---|---|
| 8 fields | 14 | 1 | 3 | 153 / 15 |
| 20 fields | 11 | 1 | 2 | 118 / 14 |
| 32 fields | 7 | 1 | 3 | 69 / 15 |

The 8, 16 and 32 grids share one type area of 468 × 657 pt. Caption gutters widen the gutter in whole lines (`8-caption-1`: gutter 2, `8-caption-3`: gutter 4) and keep the pitch.

## A4 presets (book styles)
Catalog: [grid-presets.json](../grid-presets.json). Full table in the `modular-css-grid-builder` skill reference.

| Preset | Grid | Source |
|---|---|---|
| `8`, `20`, `32` | 2×4, 4×5, 4×8 | book diagrams |
| `8-caption-1`, `8-caption-3`, `16`, `12`, `18`, `6` | variants | derived from the text |
| `soutter-16`, `wide-narrow`, `ibm-21` | text grid ≠ picture grid, non-uniform columns, taller top row | practice examples p.104, 110, 113 |

```bash
node scripts/emit-css-grid.mjs --list
node scripts/emit-css-grid.mjs --preset 20                # responsive web CSS
node scripts/emit-css-grid.mjs --preset 8 --mode print    # A4 mm CSS
node scripts/emit-css-grid.mjs --preset 32 --svg          # with SVG overlay
```

## Agent procedure
1. Pick a preset, or run `solve-field-lines.mjs` for a custom integer solution.
2. Run `build-modular-grid.mjs` for a custom version 2 JSON model (page, margins, tracks, pitch, trim).
3. Run `emit-css-grid.mjs` for CSS Grid (web or print) and an optional SVG overlay.
4. Check the measure with `validate-column-count.mjs`.

## Modern web mapping
- Columns: `repeat(var(--cols), minmax(0, 1fr))` (non-uniform grids use fr ratios) plus `column-gap`.
- Rows: `grid-auto-rows: minmax(calc(fieldLines × module − trim), auto)`. Fields keep the module height but may grow on small screens.
- `row-gap = gutter_lines × module + trim`.
- `trim = line-height − cap-height × font-size`; text in fields uses `text-box: trim-both cap alphabetic`.
- Responsive: `container: grid / inline-size`; columns 4→2→1 below a minimum column width; spans wider than the current column count become `1 / -1`.
- Use subgrid for nested components that must stay on the page module.
