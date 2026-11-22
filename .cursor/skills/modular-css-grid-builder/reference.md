# Reference — Modular CSS grid

Pack: [`knowledge/packs/modular-grid.md`](../../../knowledge/packs/modular-grid.md)  
Formulas: [`knowledge/formulas.json`](../../../knowledge/formulas.json) → `grid`, `css_mapping`

## Scripts
- `scripts/solve-field-lines.mjs`
- `scripts/build-modular-grid.mjs`
- `scripts/emit-css-grid.mjs`
- `scripts/validate-column-count.mjs`

## Book grid presets (`knowledge/grid-presets.json`)
| ID | Structure | When |
|---|---|---|
| `8` | 2×4 | leaflets/brochures; 8 size formats |
| `8-caption-1` / `8-caption-3` | 2×4 + caption gutters | picture grids with legends |
| `16` | 4×4 | subdivision of 8-field |
| `20` | 4×5 | high variation; 20 size formats |
| `32` | 4×8 | fine mesh / this book’s own grid |
| `18` | 3×6 | 53-line worked example |
| `6` | 2×3 | construction sketch (26 lines) |

```bash
node scripts/emit-css-grid.mjs --preset 32 --unit rem
node scripts/emit-css-grid.mjs --preset 20 --json   # inspect mm/pt model
```

## Worked example
Draft 57 lines, 4 fields, 1-line gutters → 13 lines/field, final depth 55.
