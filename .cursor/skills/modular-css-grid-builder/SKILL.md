---
name: modular-css-grid-builder
description: >-
  Constructs modular CSS grids from Swiss grid math: integer field line counts,
  empty-line gutters, column systems, CSS Grid emission. Use when implementing
  a layout grid, solving field depths, or generating grid CSS/tokens.
disable-model-invocation: true
---

# Modular CSS grid builder

## When to use
Turning a content plan into an implementable CSS Grid (or design tokens) using Müller-Brockmann construction.

## Instructions
1. Read [reference.md](reference.md) and ensure fundamentals + measure skills were considered.
2. Pick columns (prefer 2→4→8 or 3→6). Narrower → smaller type; keep 7–10 words/line.
3. Solve vertical fields with integers only:
   ```bash
   node scripts/solve-field-lines.mjs --total 57 --fields 4 --gutter 1
   ```
4. Build the grid model:
   ```bash
   node scripts/build-modular-grid.mjs --width 210 --height 297 --columns 2 --fields 4 --gutter-lines 1 --line-height 12 --unit mm
   ```
5. Emit CSS from a book grid style (preferred) or from JSON:
   ```bash
   node scripts/emit-css-grid.mjs --list
   node scripts/emit-css-grid.mjs --preset 8 --unit rem
   node scripts/emit-css-grid.mjs --preset 20 --unit rem
   node scripts/emit-css-grid.mjs --preset 32 --unit rem
   # variants: 8-caption-1, 8-caption-3, 16, 18, 6
   node scripts/emit-css-grid.mjs --from-json grid.json
   ```
   Presets use cicero/pt dimensions from the book diagrams (`knowledge/grid-presets.json`).
6. Align images/captions/titles to the line module (`type-scale-baseline-modules`).
7. Re-check margins (`page-margins-and-type-area`). Restart if the type area fights the page.

## Core formula
`total_lines = fields * lines_per_field + (fields - 1) * gutter_lines`
