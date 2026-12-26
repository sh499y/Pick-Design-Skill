---
name: typography-measure-leading
description: >-
  Sets readable measure and leading from Swiss typography rules: 7–10 words per
  line, balanced leading, normal tracking, one-family preference, no same-style
  face mixing. Use when choosing body type, column width, line-height, or type pairing.
disable-model-invocation: true
---

# Typography: measure and leading

## When to use
Body copy, multi-column text, readability reviews, or type pairing decisions.

## Instructions
1. Read [reference.md](reference.md).
2. Choose body size for the primary reading context (print analogue: 30–35 cm).
3. Target **7–10 words per line**, and **50–60 letters** (Ruder, scan p.44; never more than 60 characters, scan p.15). See `knowledge/conflicts.md`. Run:
   ```bash
   node scripts/compute-measure.mjs --font-size 16 --words 10
   ```
4. Suggest line-height; flag too tight / too open:
   ```bash
   node scripts/suggest-line-height.mjs --font-size 16 --text long --face sans --measure 66 --css
   ```
   It returns a whole-pixel line module (multiples of 4 preferred), which becomes `--line-module` for the grid.
5. Validate columns against container width:
   ```bash
   node scripts/validate-column-count.mjs --width 720 --columns 2 --font-size 16
   ```
6. Prefer **one family**. Never mix same-style faces (e.g. Helvetica+Univers, Garamond+Bodoni). Choose and load faces with the `swiss-typefaces` skill (`node scripts/font-stack.mjs`).
7. Keep size/weight steps visually distinct. Use normal `letter-spacing` on body text.
8. Long prose: open enough leading + clear paragraph breaks.

## Modern mapping
Use `max-width` in `ch`/`rem`, unitless `line-height`, and WCAG contrast (book does not cover a11y — still apply it).
