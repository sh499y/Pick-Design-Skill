---
name: swiss-page-builder
description: >-
  Builds a complete web page in the Swiss grid style (Müller-Brockmann, Grid
  Systems): picks a book grid preset and typeface, generates index.html +
  styles.css with responsive modular grid, Google Fonts, type scale on one line
  module, title/caption patterns and a G-key grid overlay. Use when asked to
  build a landing page, article, portfolio, poster-like or "Swiss/International
  style" website, or to lay out content on a grid.
disable-model-invocation: true
---

# Swiss page builder

Orchestrates the other grid skills into one working page.

## Workflow
1. **Content first.** List the content: amount of text, number and importance of pictures, captions, titles. The book's rule: the grid follows the content (scan p.48).
2. **Pick the grid** (`modular-css-grid-builder` reference table):
   - few large pictures, short text → `8` or `6`
   - landing or marketing page with many picture sizes → `20`
   - article, catalogue or editorial work → `32` (text 2 columns, captions 4) or `soutter-16`
   - text plus notes or captions → `wide-narrow`
   - long titles → `ibm-21`
   - 3-column magazine → `12`
3. **Pick the face** (`swiss-typefaces`): one family by default (`helvetica` → Inter, `akzidenz-grotesk` → Work Sans). If pairing, cross style groups (e.g. `garamond` + `akzidenz-grotesk`).
4. **Write content JSON.** Schema: `templates/content.schema.md`; examples: `examples/landing-20/content.json`, `examples/article-32/content.json`.
   - Every block spans whole fields.
   - Use `empty` fields for active white space.
   - Keep the number of picture sizes small: the fewer the sizes, the quieter the page.
5. **Scaffold:**
   ```bash
   node scripts/scaffold-page.mjs --preset 20 --face helvetica --content content.json --out site/
   node scripts/scaffold-page.mjs --preset 32 --face garamond --display akzidenz --body-px 18 \
     --content content.json --out site/ --force
   ```
   Options: `--body-px`, `--line-px` (line module), `--title-style 1-7`, `--alt <family>`, `--max-width`, `--min-col`.
6. **Verify visually.** Open `index.html`, then press **G** (or add `?grid`) to show the fields and the line module. Check at about 1440, 800 and 390 px. Headless check:
   ```bash
   firefox --headless -no-remote -profile /tmp/ffp --window-size=1440,1300 \
     --screenshot shot.png "file://$PWD/site/index.html?grid"
   ```
   Use a fresh `-profile` directory per run if screenshots stop updating.
7. **Review against the book's checklist** (`knowledge/packs/layout-patterns.md` §7):
   - titles are the same size in the same position;
   - captions keep the same relationship to their pictures;
   - spaces are whole lines;
   - one family with at most 3 weights;
   - ragged text has few hyphens.
8. **Then review with Ruder** (`ruder-typography`): 50–60 letter measure, line-versus-surface leading, shaped white, one clear contrast, even grey, and type/picture assimilation or contrast.

## Generated files
- `index.html`: semantic blocks (`header`, `section`, `figure`) in `.grid-wrap > .grid-<preset>`, Google Fonts links, and the overlay script.
- `styles.css`, in this order:
  1. font tokens;
  2. the type scale on the line module (`--size-*`, `--lh-*`, `--size-caption`);
  3. `templates/patterns.css`;
  4. `templates/page-shell.css`;
  5. the grid CSS from `emit-css-grid`.

To customise, edit the content JSON or override the custom properties. Rerun the scaffold rather than hand-editing the grid CSS.

## Rules
- Do not draw separator lines: no `<hr>`, hairlines, dividers or rules under titles. Separate with space, size or a colour block.
- Do not add arbitrary pixel margins between blocks. Use `.space-N` (whole lines) or empty fields.
- Do not mix two faces of the same style group. The script refuses.
- Do not centre the whole composition on an axis. The page shell is asymmetric on purpose.
- Pictures always fill whole fields (`object-fit: cover`). Crop the image, not the grid.
