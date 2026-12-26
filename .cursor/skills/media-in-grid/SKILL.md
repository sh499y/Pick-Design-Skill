---
name: media-in-grid
description: >-
  Places photos, illustrations, and tint blocks into modular grid fields: integer
  spans, cut-out backings, tint-vs-text edge fixes. Use when laying out images,
  cards-as-fields, captions under media, or solid color text panels in a grid.
disable-model-invocation: true
---

# Media in the grid

## When to use
Images, illustrations, tables/stats blocks, or tinted text panels inside a modular grid.

## Instructions
1. Read [reference.md](reference.md).
2. Size every media block to an **integer field span**; keep gutters.
3. Cut-outs: add field-sized tint backing, line border, or top/bottom rules — do not leave floating.
4. Treat illustrations/tables/stats like photos (field-sized). If the illustration still has to be drawn, use `swiss-picture`.
5. Tint + text sharing edges — pick one fix:
   - **(a)** Tint = field; indent text inside tint
   - **(b)** Extend tint past the text block
6. Align media top to capital/ascender line and bottom to descenders of adjacent text. On the web, `emit-css-grid` handles this with the trim and `.field-text { text-box: trim-both cap alphabetic }`; put images in `.field-media`.
7. Captions sit in whole lines under or beside the picture, with the same relationship on every page. Use a caption gutter preset (`8-caption-1`, `8-caption-3`) or caption columns (`32`, `soutter-16`, `wide-narrow`). See `knowledge/packs/layout-patterns.md`.

## Modern mapping
CSS Grid spans + `object-fit`. Prefer structural field frames over decorative card chrome unless the card is the interaction container.
