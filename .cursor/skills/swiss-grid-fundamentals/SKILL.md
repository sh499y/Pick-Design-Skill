---
name: swiss-grid-fundamentals
description: >-
  Applies Müller-Brockmann Swiss modular grid fundamentals: fields as line×column
  cells, whole-line gutters, quietness via fewer image sizes, content-first analysis.
  Use when starting a layout, choosing a grid, or the user mentions modular grid,
  Swiss grid, or grid systems.
disable-model-invocation: true
---

# Swiss grid fundamentals

## When to use
Starting any multi-block layout (landing page, brochure-like site, editorial UI) where text and media must share one ordering system.

## Instructions
1. Read [reference.md](reference.md) and the pack at `knowledge/packs/fundamentals.md` if deeper quotes are needed.
2. Analyse content first: text volume, media count, relative importance, hierarchy.
3. Define a **field**: height = integer text lines; width = one column.
4. Separate fields with **whole empty lines** vertically (never half lines). Horizontal gutters follow type/image size.
5. Size every illustration to 1, 2, 3, 4… fields. Prefer fewer size variants (**quietness rule**).
6. Do not invent a universal grid — match the network to this job.
7. For implementation details, hand off to `modular-css-grid-builder`.

## Modern mapping
Map fields to CSS Grid tracks; keep the same line module across breakpoints when possible.

## Examples
- Brochure hero + body: 2 columns × 4 fields; photos only 1- or 2-field spans.
- Dense stats page: 4 columns subdivisible to 8; still one field height module.
