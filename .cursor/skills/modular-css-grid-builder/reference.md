# Reference: modular CSS grid

Packs: [modular-grid.md](../../../knowledge/packs/modular-grid.md), [layout-patterns.md](../../../knowledge/packs/layout-patterns.md)
Data: [grid-presets.json](../../../knowledge/grid-presets.json), [formulas.json](../../../knowledge/formulas.json) (`grid`, `css_mapping`)

## Scripts
| Script | Purpose |
|---|---|
| `emit-css-grid.mjs` | Preset to responsive web CSS, A4 print CSS, SVG overlay or JSON model |
| `solve-field-lines.mjs` | Integer lines per field from a draft depth, plus exact alternatives |
| `build-modular-grid.mjs` | Custom grid to a version 2 JSON model (feeds `--from-json`) |
| `validate-column-count.mjs` | Words per line check for a width and column count |

## Book presets (A4, 12 pt module, type area 468 × 657 pt)
| ID | Grid | Pitch / gutter / trim (lines, lines, pt) | Source | Use |
|---|---|---|---|---|
| `8` | 2×4 | 14 / 1 / 3 | diagram p.65 | leaflets and brochures; 8 picture sizes |
| `8-caption-1` | 2×4 | 14 / 2 / 3 | derived | 1 caption line under each field |
| `8-caption-3` | 2×4 | 14 / 4 / 3 | derived | 3 caption lines under each field |
| `16` | 4×4 | 14 / 1 / 3 | derived | the 8-field grid split vertically |
| `20` | 4×5 | 11 / 1 / 2 | diagram p.69–71 | high variation; 20 picture sizes |
| `32` | 4×8 | 7 / 1 / 3 | diagram p.79–80 | fine mesh; the book's own grid (text 2 columns, captions 4) |
| `12` | 3×4 | 14 / 1 / 3 | derived p.98–100 | 3-column magazines |
| `18` | 3×6 | 9 / 1 / 3 | derived p.57 | the 53-line worked example |
| `6` | 2×3 | 18 / 1 / 3 | derived p.55 | construction sketch; large pictures |
| `soutter-16` | 4×4 | 14 / 1 / 3 | practice p.104 | catalogue: text in 2 columns, captions in 4 |
| `wide-narrow` | 180/180/84 pt | 7 / 1 / 3 | practice p.110 | two wide columns plus a narrow notes column |
| `ibm-21` | 3×7 | 7 / 1 / 3, row 1 pitch 11 | practice p.113 | taller top field for long titles |

Measured on the diagrams: 8 → row 153 / gap 15 pt; 20 → 118 / 14; 32 → 69 / 15. The model reproduces them exactly.

## Web output
- `.grid-wrap`: `container: grid / inline-size`, `max-width` from `--max-width` rem.
- Variables on `.grid-<id>`: `--cols`, `--line-module`, `--trim`, `--row-track`, `--col-gap`, `--row-gap`.
- `grid-auto-rows: minmax(var(--row-track), auto)`: fields hold their module height but grow when the content is longer, so nothing is clipped on small screens.
- Breakpoints: `@container grid (max-width: prev×minCol + (prev−1)×gap)`. Uniform grids go 4→2→1 or 3→1; non-uniform tracks (`wide-narrow`) go straight to 1.
- Without `text-box` support (progressive), only the trim is lost. The grid still works.

## Print output
`@page { size: A4; margin: 0 }`, `.page` padding equals the margins, and fixed mm tracks. Use it for PDFs and print stylesheets.

## Worked example (scan p.51–52)
A draft of 57 lines with 4 fields and 1-line gutters gives 13 lines per field, for a final depth of 55. At a 12 pt module, the 2-column type area gives a column of 19 cicero = 85.73 mm.
```bash
node scripts/build-modular-grid.mjs --width 210 --height 297 --columns 2 --fields 4 --line-height 12pt --draft-lines 57
```
