---
name: modular-css-grid-builder
description: >-
  Constructs modular CSS grids from Swiss grid math (Müller-Brockmann): the
  book's 8/16/20/32-field A4 grids and practice grids as presets, integer field
  line counts, empty-line gutters, responsive container-query CSS for the web or
  fixed A4 mm CSS for print. Use when implementing a layout grid, solving field
  depths, or generating grid CSS/tokens.
disable-model-invocation: true
---

# Modular CSS grid builder

## When to use
Turning a content plan into an implementable CSS Grid (or design tokens) using Müller-Brockmann construction.

## Instructions
1. Read [reference.md](reference.md). Measure first (`typography-measure-leading`): 7–10 words per line.
2. **Prefer a book preset.** List them and pick by content (see the reference table):
   ```bash
   node scripts/emit-css-grid.mjs --list
   ```
3. Emit web CSS (default `--mode web`). It is responsive: `container: grid / inline-size`, columns collapse 4→2→1 below `--min-col` rem per column, and spans wider than the current column count go full width.
   ```bash
   node scripts/emit-css-grid.mjs --preset 20 --body-size 1 --line-height 1.5 --cap-height 0.728
   node scripts/emit-css-grid.mjs --preset 32 --svg          # CSS, then --- and an SVG overlay
   node scripts/emit-css-grid.mjs --preset ibm-21 --json     # inspect the model
   ```
   Take `--cap-height` from `font-stack.mjs` (`swiss-typefaces` skill). Markup: `.grid-wrap > .grid-<id> > .field-CxR | .span-cN.span-rN | .text-col | .caption-col`; text goes in `.field-text`, images in `.field-media`.
4. Print or PDF at A4, using the book's exact dimensions:
   ```bash
   node scripts/emit-css-grid.mjs --preset 8 --mode print
   ```
5. Custom grid (not a preset): solve integer field depths, then build the model:
   ```bash
   node scripts/solve-field-lines.mjs --total 57 --fields 4 --gutter 1
   node scripts/build-modular-grid.mjs --width 210 --height 297 --columns 2 --fields 4 \
     --line-height 12pt --draft-lines 57 --trim 3pt --out grid.json
   node scripts/emit-css-grid.mjs --from-json grid.json --mode print
   ```
   Lengths take unit suffixes (`12pt`, `4.5mm`, `24px`, `1.5rem`).
6. Align captions, titles and pictures to the line module (`type-scale-baseline-modules`, `media-in-grid`). Use layout patterns from `knowledge/packs/layout-patterns.md`.
7. Re-check margins (`page-margins-and-type-area`). Restart if the type area fights the page.

## Core model
```
total_lines = fields × lines_per_field + (fields − 1) × gutter_lines     (integers only)
row  = (pitch_lines − gutter_lines) × module − trim
gap  = gutter_lines × module + trim
```
The trim (2–3 pt in the book diagrams) is the optical correction between the line box and the letters: the book aligns picture edges with the ascenders and descenders of the text (scan p.52). On the web the script uses cap height and baseline, which are reliable font metrics: `trim = line-height − cap-height × font-size`, plus `text-box: trim-both cap alphabetic`.
