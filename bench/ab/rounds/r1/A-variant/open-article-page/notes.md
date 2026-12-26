# open-article-page · A-variant

## Decisions
- Grid / preset and why: Book preset `32` (4×8), the page-builder’s article/editorial grid: body in a 2-column text span, pictures and captions on the other two columns. That avoids a centred blog column, keeps pictures on whole fields, and leaves the right rail for captions, the pull quote, and white space. Asymmetric page shell (smaller head than foot, narrower left margin than right) from the page template.
- Typeface and why: One family, Helvetica → Inter, as the Swiss default for unity of typeface. Contrast comes from size, weight, and italic. Offline stack: `"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif` (renders as Nimbus Sans).
- Type sizes and weights: Body 20/32 px (long-prose leading; 2-column measure ≈ 9.4 words/line, inside the 7–10 band). Headline title-4 at display-3 80/96 semibold. Standfirst 28/32, spanning three columns. Captions 14/16, light. Pull quote 32/32 italic. Weights: light, regular, semibold only. Accent `#D0021B` on the kicker only. Paper `#FFFFFF`, ink `#111111`.
- How each point of the brief maps to the layout:
  - Kicker, headline, standfirst, byline: full-width header band; standfirst spans three columns so the fourth stays empty.
  - Six body paragraphs: left text span, ragged, one empty line between paragraphs.
  - Picture 1 and Picture 2: equal 2-column grey fields `#A0A0A0` in the right rail; captions immediately under each picture, same size and offset.
  - Pull quote: between the two pictures, italic, set off by whole-line space.
  - Footer: below the type area after empty lines, left aligned like a folio.
  - First 2200 px shows the full article: header, body, both pictures with captions, pull quote, and footer.

## Skills and knowledge used
- `.cursor/skills/swiss-page-builder/SKILL.md`: article → preset `32`; one family; content first; empty space as a design element; no arbitrary pixel margins; pictures fill whole fields.
- `.cursor/skills/modular-css-grid-builder/SKILL.md` and `reference.md`: listed presets, emitted `32` web CSS, used 4 columns with 2-column text spans.
- `.cursor/skills/swiss-typefaces/SKILL.md` and `reference.md`: Helvetica → Inter, cap height 0.728, role weights, fallbacks only.
- `.cursor/skills/typography-measure-leading/SKILL.md` and `knowledge/packs/measure-leading.md`: 7–10 words/line, open leading for long prose, normal tracking.
- `.cursor/skills/type-scale-baseline-modules/SKILL.md` and `knowledge/packs/type-modules.md`: nested sizes on the 32 px module (caption 14/16, body 20/32, display-3 80/96).
- `.cursor/skills/media-in-grid/SKILL.md` and `knowledge/packs/media-in-grid.md`: integer field spans, same caption relationship, no card chrome.
- `.cursor/skills/swiss-grid-fundamentals/SKILL.md` and `knowledge/packs/fundamentals.md`: quietness — both pictures the same size.
- `.cursor/skills/page-margins-and-type-area/SKILL.md` and `knowledge/packs/type-area-margins.md`: unequal margins, folio below the type area after empty lines.
- `knowledge/packs/layout-patterns.md`: title-4, ragged setting, whole-line paragraph gaps, caption consistency.
- `knowledge/grid-presets.json`: confirmed `32` as text in 2 columns, captions in 4.
- `templates/content.schema.md`, `templates/page-shell.css`, `templates/patterns.css`, `examples/article-32/*`: article pattern, shell, caption and ragged classes.
- Scripts: `emit-css-grid.mjs`, `font-stack.mjs`, `compute-measure.mjs`, `suggest-line-height.mjs`, `validate-column-count.mjs`, `type-module-scale.mjs`, `margin-proportion.mjs`.

## Skill gaps
- `scaffold-page.mjs` concatenates `patterns.css` after the type-scale tokens, and `patterns.css` resets `--line-module` to 1.5rem and `--size-body` to 1rem, which would undo an 18 or 20 px body. I wrote the page by hand and kept the intended tokens.
- Scaffold image placeholders print span labels; the brief requires unlabeled `#A0A0A0` fields. I used plain grey rectangles.
- The scaffolder emits Google Fonts links and a G-key overlay script; the bench is offline and forbids external scripts. Inter is not installed, so Nimbus Sans rendered. Light 300 may have fallen back toward regular.
- `emit-css-grid.mjs --body-size 18 --line-height 28` treats those numbers as rem and produces unusable modules. Scaffold `--body-px` / `--line-px` is the safe path; I passed rem values (1.25 / 1.6) instead.
- `margin-proportion.mjs` treated the 1440×2200 web frame as millimetres. I used the page-shell clamp margins.
- `content.schema.md` has no pull-quote block. I set the quote as italic display text in the picture rail.
- At 18 px, a 2-column span on the 72 rem type area was ~10.4 words/line, just outside the 7–10 band. I raised body to 20 px so `validate-column-count` passed.

## Self-check
- The pull quote still wraps to two lines; a one-line setting would be quieter.
- Caption weight may not be truly light on Nimbus Sans.
- The lower part of the 2200 px frame is still quite open below the footer.
- Picture tops could sit more tightly on the body cap-height.
