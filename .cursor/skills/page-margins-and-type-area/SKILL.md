---
name: page-margins-and-type-area
description: >-
  Designs type area and margins with Swiss rules: unequal margins, optional Golden
  Section, folio offsets, corrected DIN formats. Use when setting page shells,
  artboards, print CSS, or content max-width frames.
disable-model-invocation: true
---

# Page margins and type area

## When to use
Choosing page/artboard size, content frame, margins, or folio placement.

## Instructions
1. Read [reference.md](reference.md).
2. Know content volume before locking the type area. Sketch at final aspect ratio.
3. Prefer **unequal** margins. Warn if all four sides are equal.
4. Compute margins:
   ```bash
   node scripts/margin-proportion.mjs --width 210 --height 297 --mode asymmetric
   node scripts/margin-proportion.mjs --width 210 --height 297 --mode golden
   node scripts/margin-proportion.mjs --width 210 --height 297 --mode canon --page verso
   ```
   `--page recto|verso` puts the inner (binding) margin on the left or the right edge. `single` (default) treats left as inner. The script warns when head ≥ foot or all sides are equal.
5. Avoid optically high (floating) or low (falling) type areas.
6. Folios: ≥1 empty line above/below, or beside at ≈ column gutter, aligned to a text line. Ready classes: `.folio-*` in `templates/patterns.css` (see `knowledge/packs/layout-patterns.md`).
7. For print/PDF prefer DIN A; use corrected sizes (A3 = 297×420, not OCR 297×840).

## Modern mapping
Viewport/container as “page”; logical CSS margins; `@page` for print.
