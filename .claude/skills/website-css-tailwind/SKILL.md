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
1. User asked for HTML, or the page needs site chrome, forms, or cards the scaffold cannot express → write HTML + CSS ([reference.md](reference.md) HTML path).
2. Swiss static page whose content fits `content.json`, and no Tailwind → scaffold with `swiss-page-builder`.
3. Project already uses Tailwind, or the user asked for Tailwind → Tailwind path in [reference.md](reference.md).

Keep one source of layout truth: the book tokens (`--line-module`, `--cols`, type scale, faces). Tailwind utilities consume those tokens; they do not invent a second scale.

## Workflow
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
5. **Build the page.** HTML skeleton, landmarks, whole-field spans, whole-line spacing, pictures filling fields (`media-in-grid`). If a field needs a picture and none is supplied, draw it with `swiss-picture`. Captions sit in their own fields under or beside the picture. Website shell: equal side margins, type area centered on the viewport, head smaller than foot. The asymmetric left type area in `templates/page-shell.css` is for posters and print boards.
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
- Website type area is centered with equal side margins. Keep head smaller than foot. Poster and print boards keep the asymmetric shell from `page-margins-and-type-area`.

## Tailwind
- Drive `@theme` / `tailwind.config` from the same CSS variables the scripts emit.
- Spacing, type and colour utilities map to `--line-module`, `--size-*`, `--font-*`, `--accent`. Details in [reference.md](reference.md).
- Keep the modular grid as CSS Grid (emitted preset CSS, or `grid-cols-*` bound to `--cols`). Use flex only inside a field.
- Continuous reading columns use `max-w-[60ch]`, not Tailwind `max-w-prose` (65ch).

## Do not
- Add arbitrary pixel margins between blocks.
- Mix two faces of the same style group.
- Let Tailwind Preflight or a default `container mx-auto` silently replace the type area and line module.
- Ship a page that was not checked at desktop, tablet and mobile widths.
