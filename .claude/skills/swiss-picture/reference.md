# Swiss picture: reference

Knowledge stays in the packs and JSON. This file is the drawing contract: how those rules become one SVG for a grid field.

## Knowledge map
| Job | Home |
|---|---|
| Field span, quietness, picture sizes | [`knowledge/packs/fundamentals.md`](../../../knowledge/packs/fundamentals.md) |
| Pictures, cut-outs, tint backing | [`knowledge/packs/media-in-grid.md`](../../../knowledge/packs/media-in-grid.md), `media-in-grid` |
| Contrast, line, surface, grey | [`knowledge/packs/ruder-contrast-grey.md`](../../../knowledge/packs/ruder-contrast-grey.md) |
| White, optical corrections | [`knowledge/packs/ruder-form-counterform.md`](../../../knowledge/packs/ruder-form-counterform.md) |
| Black, red, proportions | [`knowledge/packs/ruder-colour-proportions.md`](../../../knowledge/packs/ruder-colour-proportions.md), [`knowledge/ruder-typography.json`](../../../knowledge/ruder-typography.json) |
| Series, type and image, 9-square | [`knowledge/packs/ruder-rhythm-variation-image.md`](../../../knowledge/packs/ruder-rhythm-variation-image.md), [`knowledge/conflicts.md`](../../../knowledge/conflicts.md) |
| Faces | `swiss-typefaces`, [`knowledge/typefaces.json`](../../../knowledge/typefaces.json) |
| Worked pictures | [`examples/web-studio/img/`](../../../examples/web-studio/img/) |

## SVG contract
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 W H" preserveAspectRatio="xMidYMid slice">
  <rect width="W" height="H" fill="PAPER_OR_INK"/>
  <!-- two to four marks -->
</svg>
```

- `W` and `H` follow the field aspect: square `800×800`, portrait `600×800`, landscape `800×600` or `1200×700`.
- `preserveAspectRatio="xMidYMid slice"` lets the field crop the picture.
- Fills only, or one structural stroke when the subject is a frame or a rule.
- Palette from the page: ink, paper, one accent, optional tint. If the page has no accent, take the preferred red from [`knowledge/ruder-typography.json`](../../../knowledge/ruder-typography.json).
- Informative picture: the surrounding `<img>` carries `alt`. The SVG itself stays unmarked.

## Subject reduction
Name the subject, then keep only the marks that make it readable at field size.

| Subject | Marks that usually suffice |
|---|---|
| Type specimen | large letters, one rule, one short word |
| Folded sheet | two planes, one cut |
| Window or hall | a frame, two or three interior planes |
| Street | a ground band, three unequal uprights |
| Product | silhouette of the object, one accent edge |
| Rules or measure | unequal bars, one accent bar |

If a fifth mark does not change the reading, leave it out.

## Series
Write the constants before the first picture:
- palette
- mark vocabulary
- inner margin
- accent role

Then vary one axis: subject, figure-ground, or which mark carries the accent. Keep size variants few.

## Review
- the subject is readable at field size;
- one main contrast;
- leftover white follows [`ruder-form-counterform.md`](../../../knowledge/packs/ruder-form-counterform.md);
- colour follows [`ruder-colour-proportions.md`](../../../knowledge/packs/ruder-colour-proportions.md);
- squares, circles, and horizontals are optically corrected;
- a series shares constants and varies one axis;
- the picture fills the field.
