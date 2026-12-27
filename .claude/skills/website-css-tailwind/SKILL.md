---
name: website-css-tailwind
description: >-
  Builds websites in plain CSS or Tailwind CSS from Müller-Brockmann grid
  construction and Ruder typography, plus general web rules: semantic HTML,
  responsive layout, accessibility, forms and media. Use when asked to create
  a website, web page, landing page, article, portfolio, or UI with CSS,
  Tailwind CSS, HTML, or a responsive layout.
---

# Website: CSS / Tailwind

Entry skill for websites. Book numbers stay in the knowledge files; this skill applies them to a page. Conflicts: [`knowledge/conflicts.md`](../../../knowledge/conflicts.md). Mapping, Tailwind theme, and the web checklist: [reference.md](reference.md).

## Stack
1. **Default for any website** (landing, studio, portfolio, shop, blog index): the screen layout. Write `content.json` ([schema](../../../templates/web.schema.md)), then
   ```bash
   node scripts/scaffold-web.mjs --content content.json --out site/
   ```
   For other markup, start from [`templates/web.css`](../../../templates/web.css) and its classes; do not centre a narrow column.
2. User wants a fixed field grid (poster-like, catalogue, the book's presets) → `swiss-page-builder`.
3. Project uses Tailwind, or the user asked for it → Tailwind path in [reference.md](reference.md).

Always finish with the browser audit and fix every error:
```bash
node scripts/audit-web.mjs --in site/index.html --widths 1440,800,390,360 --shots /tmp/shots
```
Then look at the screenshots. The audit checks construction, not taste.

## What makes the page look designed
- One very large title, stepped to whole lines, tight tracking. Nothing else near its size.
- A wide 12-column grid; content starts on columns 1, 4 or 7. Asymmetry, not a centred column.
- One large picture or uneven pairs (7+5). Then one quiet index. At most one accent block.
- Few sizes (6 or fewer), one family, two weights, one accent.
- Separate with space, size and colour blocks. No separator lines.

## Phone
The phone page is its own composition, not the wide page in one column. `web.css` and the generator do this for every page:
- Title sized so the longest word fills the column; picture edge to edge right under it.
- Cards change size: full width, two halves, one set off to a side. Never a stack of equal cards.
- One-word menu button, full-screen menu with large links near the thumb. Solid blocks for actions.
- Touch targets of 44 px or more, safe-area insets, an arrow instead of hover to mark links.

Your part: look at every crop in the 390 px screenshot and set `phone.focus`, `phone.ratio` or `phone.src` ([schema](../../../templates/web.schema.md)) where the subject is cut. Translate `menu` and `close`.

Keep one source of layout truth: the book tokens (`--line-module`, `--cols`, type scale, faces). Tailwind utilities consume those tokens; they do not invent a second scale.

## Workflow for the fixed field grid
1. **Content first.** List text volume, pictures, captions, titles, navigation, forms. The grid follows the content (`swiss-grid-fundamentals`).
2. **Pick the grid** from the `modular-css-grid-builder` reference table (`node scripts/emit-css-grid.mjs --list`). Match the preset to this content; there is no universal grid. Page-type starts: blog → `32` or `wide-narrow`; portfolio → `8` or `16`; shop home → `12` or `16`. Confirm against the content.
3. **Pick the face** (`swiss-typefaces`): one family by default. Pair only across style groups.
4. **Set measure, leading, type scale** (`typography-measure-leading`, `type-scale-baseline-modules`):
   ```bash
   node scripts/font-stack.mjs --face helvetica --css
   node scripts/suggest-line-height.mjs --font-size 16 --text long --face sans --css
   node scripts/type-module-scale.mjs --body-size 16 --body-leading 8 --unit px --css
   node scripts/compute-measure.mjs --font-size 16 --words 10
   node scripts/emit-css-grid.mjs --preset 20 --cap-height 0.728 --max-width 52
   ```
   Measure and leading follow `typography-measure-leading` and `knowledge/conflicts.md`. After the column count is known, set `--max-width` so a reading column stays inside the measure band (`validate-column-count.mjs`). Do not keep the scaffold default `72` when two text columns would run past 60 letters. Keep `--max-width` above the grid's collapse threshold, or the reading column jumps to full width. Count letters on the rendered face: `ch` underestimates a narrow serif.
5. **Build the page.** HTML skeleton, landmarks, whole-field spans, whole-line spacing, pictures filling fields (`media-in-grid`). If a field needs a picture and none is supplied, draw it with `swiss-picture`. Captions sit in their own fields under or beside the picture. Keep the asymmetric type area of `templates/page-shell.css`.
6. **Apply the general web rules** in [reference.md](reference.md): document head, landmarks, headings, links, forms, media, contrast, focus, motion.
7. **Verify** at about 1440, 800 and 390 px. Toggle the grid overlay when the scaffold provides one (**G** or `?grid`). Recheck body measure after columns collapse.
8. **Review** the book checklist (`knowledge/packs/layout-patterns.md` §7), then `ruder-typography`.

## Construction
- Field width = one column; field height = an integer number of text lines. Vertical gutters are whole empty lines.
- Every block spans whole fields. Crop the picture, not the grid (`object-fit: cover`).
- Vertical space is `n × --line-module` or one field. Keep the same line module across breakpoints when possible.
- One family, at most three weights. Never mix extra-bold with bold. Body `letter-spacing: normal`.
- Titles keep the same size and position across pages. Captions keep the same relationship to their pictures.
- Prefer fewer picture sizes. Empty fields are active white, not leftover holes.
- The type area may fill the screen; inside it the composition is asymmetric.

## Tailwind
- Drive `@theme` / `tailwind.config` from the same CSS variables the scripts emit.
- Spacing, type and colour utilities map to `--line-module`, `--size-*`, `--font-*`, `--accent`. Details in [reference.md](reference.md).
- Keep the modular grid as CSS Grid (emitted preset CSS, or `grid-cols-*` bound to `--cols`). Use flex only inside a field.
- Continuous reading columns use `max-w-[60ch]`, not Tailwind `max-w-prose` (65ch).

## Do not
- Draw separator lines: no `<hr>`, hairlines, header or footer rules, list or section dividers. Separate with whole lines of space, size contrast or a colour block.
- Add arbitrary pixel margins between blocks.
- Mix two faces of the same style group.
- Let Tailwind Preflight or a default `container mx-auto` silently replace the type area and line module.
- Ship a page that was not checked at desktop, tablet and mobile widths.
