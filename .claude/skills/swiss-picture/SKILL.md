---
name: swiss-picture
description: >-
  Draws a flat geometric picture for a grid field: SVG from Müller-Brockmann
  field fitting and Ruder contrast, counterform, and black-plus-red. Use when
  a page, poster, portfolio, shop, or article needs a picture, illustration,
  product image, or placeholder graphic and no photograph is supplied.
---

# Swiss picture

Constructs the picture itself. Placement on the page stays with `media-in-grid`. Book numbers stay in the packs and JSON. Conflicts: [`knowledge/conflicts.md`](../../../knowledge/conflicts.md). Output contract and series rules: [reference.md](reference.md).

## When to use
A field needs a picture and the brief has no photograph. Also when a series of product, portfolio, or editorial images must share one visual language.

## Workflow
1. **Read the field.** Aspect ratio, span, and the page palette (`--ink`, `--paper`, `--accent`, `--tint`). One picture fills one field or an integer span (`media-in-grid`, [`fundamentals.md`](../../../knowledge/packs/fundamentals.md)).
2. **Name the subject in one sentence.** Reduce it to two to four geometric marks: plane, bar, disc, fold, letter, rule.
3. **Pick one main contrast** from [`ruder-contrast-grey.md`](../../../knowledge/packs/ruder-contrast-grey.md) and [`knowledge/ruder-typography.json`](../../../knowledge/ruder-typography.json). Write it down before drawing.
4. **Set colour** from [`ruder-colour-proportions.md`](../../../knowledge/packs/ruder-colour-proportions.md) and [`knowledge/conflicts.md`](../../../knowledge/conflicts.md).
5. **Shape the white** with [`ruder-form-counterform.md`](../../../knowledge/packs/ruder-form-counterform.md). Correct squares, circles, and optical weight by eye.
6. **If type sits in the picture,** it is the subject. Face from `swiss-typefaces`. Assimilation or contrast with the surrounding page type: one choice, from [`ruder-rhythm-variation-image.md`](../../../knowledge/packs/ruder-rhythm-variation-image.md).
7. **Write the SVG** as in [reference.md](reference.md). `viewBox` matches the field aspect. Flat fills. No gradient, shadow, or texture.
8. **For a series,** lock the constants first ([`ruder-rhythm-variation-image.md`](../../../knowledge/packs/ruder-rhythm-variation-image.md)): palette, mark vocabulary, margin inside the picture, one accent. Vary one axis per picture.
9. **Place** with `media-in-grid`. Crop the picture to the field (`object-fit: cover`), not the grid.
10. **Review** the checklist in [reference.md](reference.md). Look at the picture at field size, then at a distance as greys.

## Construction
- Closed geometric pictures take the field width ([`media-in-grid.md`](../../../knowledge/packs/media-in-grid.md)).
- Prefer fewer picture sizes across a page ([`fundamentals.md`](../../../knowledge/packs/fundamentals.md)).
- A 9-square may plan picture positions; hide it in the finished picture ([`conflicts.md`](../../../knowledge/conflicts.md)).
- Examples of this language: [`examples/web-studio/img/`](../../../examples/web-studio/img/).

## Do not
- Draw a grey rectangle and call it a picture.
- Add gradient, shadow, or photographic texture.
