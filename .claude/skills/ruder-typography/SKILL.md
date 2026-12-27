---
name: ruder-typography
description: >-
  Applies Emil Ruder's typography rules for posters, articles and Swiss layouts:
  50–60 letter measure, line-versus-surface leading, active counterform, contrast
  and grey values, black-plus-red proportions, rhythm, and type-with-image.
  Use when designing a poster, judging whitespace or contrast, setting body
  measure, pairing type and pictures, or adding a second colour.
disable-model-invocation: true
---

# Ruder typography

Read the packs; do not invent ratios. Numbers live in [`knowledge/ruder-typography.json`](../../../knowledge/ruder-typography.json). Conflicts with Müller-Brockmann are settled in [`knowledge/conflicts.md`](../../../knowledge/conflicts.md).

## When to use
Posters, lecture notices, concert bills, long-read articles, any layout where contrast, white space, grey, colour or pictures decide the result. Keep using the grid skills for construction.

## Instructions
1. Build the grid with `swiss-page-builder` / `modular-css-grid-builder` as usual.
2. Read the packs that match the job:
   - measure, leading, spacing: [`ruder-legibility-spacing.md`](../../../knowledge/packs/ruder-legibility-spacing.md)
   - white space and optical corrections: [`ruder-form-counterform.md`](../../../knowledge/packs/ruder-form-counterform.md)
   - contrast and grey: [`ruder-contrast-grey.md`](../../../knowledge/packs/ruder-contrast-grey.md)
   - colour and proportions: [`ruder-colour-proportions.md`](../../../knowledge/packs/ruder-colour-proportions.md)
   - rhythm, series, pictures: [`ruder-rhythm-variation-image.md`](../../../knowledge/packs/ruder-rhythm-variation-image.md)
3. **Measure.** Continuous text: 50–60 letters per line, never more than 60 characters. Cross-check with 7–10 words (`compute-measure.mjs`).
4. **Leading.** Lines must stay readable as lines, and the block must still read as one grey surface.
5. **Counterform.** After placing type and pictures, name the large whites. Merge crumbs. Let white reach an edge when the poster needs tension.
6. **Contrast.** Pick one main opposition (size, weight, direction, positive/negative). Never pair extra-bold with bold. Small type is what makes large type look large.
7. **Grey.** Informational text: one grey. Posters and ads may use a richer scale. Judge from a distance.
8. **Colour.** Black first. If you add red, use a yellowish red, large bold type, unequal quantities, few grouped marks. Never 50/50.
9. **Pictures.** Choose assimilation or contrast with the type, and keep that choice.
10. **Rhythm.** Trace the reading path. Unequal word lengths, line lengths and sizes make rhythm; equalized spacing kills it.

## Do not
- Start from a decorative grey and fit the type into it.
- Split accent colour into confetti.
- Mix a matched type-image pair with a contrasting pair on the same page.
- Lock the layout to the Golden Section unless the brief asks.
