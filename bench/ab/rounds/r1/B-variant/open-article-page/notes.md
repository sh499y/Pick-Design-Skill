# open-article-page · B

## Decisions
- Grid / preset and why: `wide-narrow` (two wide columns + a narrow notes column). The brief is a long-read with captions, a byline and a pull quote, so the notes column holds furniture while the first wide column holds the reading measure. A 32-field article grid would force either two-column body (awkward on a scrolling page) or a 2-column span wider than 60 letters at 18 px. Type area is sized so one wide column is ~462 px. Page shell is asymmetric: smaller left margin, larger right, head shorter than foot. The composition is left-aligned, not centred.
- Typeface and why: one family, Helvetica → Inter, stack `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif`. Unity of face; contrast from size and weight. Offline render falls back to a Helvetica clone.
- Type sizes and weights: body 18/28 (module 28 px, line-height 1.5556). Caption 13/14. Standfirst 28/56. Pull quote 47/56. Headline 70/84, bold. Regular body, bold titles. No extra-bold with bold. Letter-spacing normal. Ragged right, no hyphens.
- How each point of the brief maps to the layout:
  - Kicker “Essay” sits above the headline in the reading column.
  - Headline spans the two wide columns, title placement 4 (strongest size contrast). Small body type is what makes it look large.
  - Standfirst spans the two wide columns at 28 px, between headline and body.
  - Byline sits under the standfirst in the reading columns, so the header reads as one sequence. The notes column beside the header stays empty as active white.
  - Body is one wide column, measure targeted at 50–60 letters (~462 px at 18 px Nimbus Sans). Leading 18/28 so lines stay lines and the block still reads as one grey surface. Paragraphs divided by one empty line.
  - Picture 1 sits beside the opening paragraphs, spanning the second wide column and the notes column. Same size as picture 2 (quietness). Flat `#A0A0A0`. Caption under the picture, same size and offset as picture 2.
  - Pull quote sits in the same side field, 47 px, with white around it: large/small and line/surface contrast against the body.
  - Picture 2 repeats picture 1’s span, size and caption relation, beside the closing paragraphs.
  - Footer spans the type area after the article.
  - Colours: `#FFFFFF` ground, `#111111` text. No accent: the page is about grey, and informational text stays one grey. Picture fields supply the second tone.
  - Type and pictures: contrast (flat grey surfaces against precise type), held for both pictures.
  - Active white: right margin, notes column, space around the pull quote, and the unused field beside the headline.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: content first; article/caption work; one family; asymmetric shell; review with Ruder after the grid. Chose `wide-narrow` from the “text plus notes or captions” row because a 32-field 2-column body would break the 50–60 letter measure at 18 px.
- `.cursor/skills/ruder-typography/SKILL.md` and `knowledge/ruder-typography.json`: 50–60 letter measure, line-versus-surface leading, even grey, active white, one contrast, type/picture contrast held for both pictures. No accent, so colour-proportion rules stayed unused.
- `.cursor/skills/typography-measure-leading/SKILL.md` and `reference.md`: 7–10 words as companion check; `suggest-line-height` gave 18/28.
- `.cursor/skills/swiss-typefaces/SKILL.md` and `reference.md`: Helvetica → Inter; one family; `font-stack.mjs` stack and cap height.
- `.cursor/skills/modular-css-grid-builder/SKILL.md` and `reference.md`: `wide-narrow` columns 180/180/84; `emit-css-grid.mjs` for tracks, gaps and collapse.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md` and `reference.md`: `type-module-scale.mjs` for caption 13/14, display-2 47/56, display-3 70/84 on the 28 px module.
- `.cursor/skills/media-in-grid/SKILL.md`: pictures fill whole field spans; captions under pictures with the same relation twice.
- `.cursor/skills/page-margins-and-type-area/SKILL.md`: unequal margins, head shorter than foot, type area not floating on a centre axis.
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md`: quietness — both pictures the same size.
- `knowledge/conflicts.md`: 50–60 letters wins over 7–10 words; keep the line module; Ruder line-versus-surface as the visual check; whole-line spacing, then judge leftover white.
- `knowledge/packs/ruder-legibility-spacing.md`: 50–60 letters; ragged even word spaces; blank lines to break the text mass; no rivers.
- `knowledge/packs/ruder-form-counterform.md`: white as material; do not split leftover white into crumbs; large shaped whites.
- `knowledge/packs/ruder-contrast-grey.md`: one main opposition (large headline / small body); informational text one grey; small type makes large type look large.
- `knowledge/packs/ruder-rhythm-variation-image.md`: contrast mode for type and pictures; reading path down the measure, pictures and quote on the right.
- `knowledge/packs/layout-patterns.md`: whole-line spaces; title placement 4; captions same size and same relation; ragged with few divisions.
- `knowledge/packs/measure-leading.md`, `media-in-grid.md`, `modular-grid.md`, `type-area-margins.md`, `type-modules.md`, `fundamentals.md`.
- `knowledge/glossary.md`: counterform, grey value, line vs surface, 50–60 letters.
- Scripts: `font-stack.mjs`, `compute-measure.mjs`, `suggest-line-height.mjs`, `type-module-scale.mjs`, `emit-css-grid.mjs`, `validate-column-count.mjs`.
- Templates consulted: `templates/page-shell.css`, `templates/patterns.css`, `templates/content.schema.md`, `examples/article-32/` as a grid example only.

## Skill gaps
- `wide-narrow` web CSS locks every row to a 6-line field (`grid-auto-rows: minmax(var(--row-track), auto)`). That holes a kicker or byline row. I kept the preset columns and gaps, and set rows to `auto` so a scrolling article can flow.
- Default `--max-width: 72rem` on a 4-column article grid makes a 2-column body wider than 60 letters at 18 px. The skills do not say how to size a web type area from the letter measure. I set the type area so one wide column measured ~59 letters in the rendered Helvetica clone.
- `validate-column-count.mjs` uses words, not Ruder's 50–60 letters, and passed widths that the letter count later rejected.
- Offline render cannot load Inter. Nimbus Sans has Regular and Bold only, so caption “light” became Regular.
- Scaffold writes `index.html` + `styles.css` and Google Fonts links; the bench wants one offline `poster.html`. I used the scripts for tokens and wrote the page by hand.
- Body copy in the brief says “sixty to seventy characters”; Ruder and `conflicts.md` cap continuous text at 60. I followed the skills, not the essay’s sentence.
- `margin-proportion.mjs` treated the 1440×2200 px viewport as millimetres. I used the page-shell idea of unequal margins instead of those numbers.

## Self-check
- Byline is still body size; a caption-size byline would separate furniture from the reading text more clearly.
- Standfirst 28/56 is on the module but open; from a distance the two lines sit farther apart than the body.
- The judged 2200 px frame shows the whole article and a large white field below the footer. That white is leftover page, not a shaped counterform.
- Ragged endings are uneven in places (“meaning.”, “apart.”). Acceptable without hyphens, still not a perfectly even rag.
- Picture fields are 14 lines tall, taller than the two paragraphs beside them, so white sits under the text blocks.
