# Review rubric

Each run gets one `review.md` (front matter + three comment sections). Scores are 1–5:
**1** broken, **2** weak, **3** acceptable, **4** good, **5** could hang next to the original.

Judge only what the skills are responsible for: grid, typography and pictures in fields. The colours are given by the brief, and the pictures are grey placeholders, so neither the palette nor the imagery is scored.

## Criteria

| Key | Question | 1 | 3 | 5 |
|---|---|---|---|---|
| `character` | Is the original's typographic character there (text structure, alignment, axis, case, size contrast), without being a copy? | Generic layout, the brief's structure is gone | Structure present, but its tension is lost | Instantly reads as a new poster of the same family |
| `hierarchy` | Does the information read in the right order: title, then the event facts, then the details? | Wrong order or missing content | Right order, some levels blur | Every level is distinct with the fewest possible means |
| `grid` | Do text edges, baselines and spaces follow one grid (whole lines, column edges)? | Arbitrary positions | Mostly on grid, a few strays | Every element on the grid, deviations clearly intended |
| `typography` | Face, sizes, weights, rag, case, letterspacing, tabs | Wrong face, many sizes, bad rag | Correct face, a size or weight too many | Few sizes, clean rag, tabs and case right |
| `pictures` | Picture fields: whole fields, sizes from the grid, relation to the text, bleed as briefed | Arbitrary boxes | On the grid, but sizes or relations are weak | Sizes and placement make the text and the pictures one structure |
| `composition` | Balance, tension, active white space, asymmetry | Static or crowded | Balanced but tame | Tense, clear, nothing to add or remove |
| `craft` | File quality in Penpot/Figma: named layers, tokens, styles, no stray shapes, text editable | Flattened or messy | Usable with some cleanup | Another designer could take it over immediately |
| `overall` | Gut score | | | |

## Distance from the original

`distance` is one of:

- `too-close`: the original's layout reconstructed (positions and proportions copied, for example from memory);
- `right`: same character, its own solution;
- `too-far`: a different poster, the character is lost.

## Verdict

`verdict`: `keep` (good reference for the skill), `iterate` (fixable with skill changes), `fail` (something basic broke).

## Tags

Use these in `tags: [...]` so the report can count them. Each tag points at the part of the skills that most likely needs the change. Add new tags when nothing fits, and add them here too.

| Tag | Meaning | Likely skill area |
|---|---|---|
| `too-literal` | Reconstructed the original | agent protocol |
| `drew-motif` | Drew figures or decoration instead of picture fields | agent protocol |
| `lost-character` | Generic layout, the brief's text structure is gone | `knowledge/packs/layout-patterns.md`, `swiss-page-builder` |
| `weak-hierarchy` | Levels of information blur | `type-scale-baseline-modules` |
| `missing-content` | Some content left out | agent protocol |
| `content-error` | Typos, wrong case, wrong accents | agent protocol |
| `off-grid` | Text off columns, rows or the line module | `swiss-grid-fundamentals`, `modular-css-grid-builder` |
| `picture-off-grid` | Picture fields not on whole fields | `media-in-grid` |
| `picture-sizes` | Too many or arbitrary picture sizes | `media-in-grid` |
| `rotated-grid` | Rotated composition breaks or ignores the grid | `swiss-grid-fundamentals` (no rotated-grid guidance yet) |
| `bleed` | Bleeding pictures handled badly | `page-margins-and-type-area` |
| `axis` | Axis or right-aligned text not on a grid line | `swiss-grid-fundamentals`, `typography-measure-leading` |
| `tabs` | Tables and tab alignment broken | `typography-measure-leading` |
| `poster-scale` | Type too small or too large for a poster | `type-scale-baseline-modules` (book scale only) |
| `too-many-sizes` | More type sizes than needed | `type-scale-baseline-modules` |
| `too-many-weights` | More weights than needed | `swiss-typefaces` |
| `wrong-face` | Face does not fit the original | `swiss-typefaces` |
| `bad-rag` | Ugly ragged right, widows, bad breaks | `typography-measure-leading` |
| `bad-spacing` | Spaces not whole lines, cramped or loose | `type-scale-baseline-modules` |
| `static` | Balanced but lifeless, no tension | `knowledge/packs/layout-patterns.md` |
| `crowded` | Too much stuff, no active white space | `knowledge/packs/layout-patterns.md` |
| `centred` | Composition falls back to a central axis without reason | `swiss-page-builder` rules |
| `text-overflow` | Text boxes clip or overflow | `swiss-penpot` / Figma steps |
| `messy-file` | Unnamed layers, stray shapes, flattened text | `swiss-penpot` / Figma steps |
| `no-tokens` | Tokens, styles or components not used | `swiss-penpot` / Figma steps |
| `tool-error` | Tool API broke the result | `swiss-penpot/reference.md`, Figma adapter |
| `format` | Wrong board size or ratio | agent protocol |

## Comment sections

- **What works**: keep these when changing the skill.
- **What doesn't work**: concrete, about the poster ("the title is two sizes too big").
- **What to change in the skill**: your hypothesis, if you have one ("the skill should derive the axis from a column end").
