# Website CSS / Tailwind: reference

Knowledge stays in the packs and JSON. This file is the website mapping: how those rules land in HTML, CSS and Tailwind, plus the general web rules the books do not cover.

## Knowledge map
| Job | Home |
|---|---|
| Grid fields, gutters, quietness | [`knowledge/packs/fundamentals.md`](../../../knowledge/packs/fundamentals.md), [`modular-grid.md`](../../../knowledge/packs/modular-grid.md) |
| Presets and CSS grid math | [`modular-css-grid-builder` reference](../modular-css-grid-builder/reference.md), [`knowledge/grid-presets.json`](../../../knowledge/grid-presets.json) |
| Measure, leading, pairing | [`knowledge/packs/measure-leading.md`](../../../knowledge/packs/measure-leading.md), [`knowledge/conflicts.md`](../../../knowledge/conflicts.md) |
| Type scale on one module | [`knowledge/packs/type-modules.md`](../../../knowledge/packs/type-modules.md) |
| Margins and type area | [`knowledge/packs/type-area-margins.md`](../../../knowledge/packs/type-area-margins.md) |
| Pictures, captions, tints | [`knowledge/packs/media-in-grid.md`](../../../knowledge/packs/media-in-grid.md), `swiss-picture` |
| Titles, space, consistency | [`knowledge/packs/layout-patterns.md`](../../../knowledge/packs/layout-patterns.md), [`templates/patterns.css`](../../../templates/patterns.css) |
| Faces | [`swiss-typefaces` reference](../swiss-typefaces/reference.md), [`knowledge/typefaces.json`](../../../knowledge/typefaces.json) |
| Ruder measure, grey, colour, pictures | [`knowledge/ruder-typography.json`](../../../knowledge/ruder-typography.json), [`knowledge/packs/ruder-*.md`](../../../knowledge/packs/) |
| Scaffolded HTML/CSS page | `swiss-page-builder`, [`templates/content.schema.md`](../../../templates/content.schema.md) |

## HTML path
Use this path when the user asks for HTML, or when the page needs a skip link, site header, nav, forms, or product/work cards.

1. Emit tokens and grid. Pass `--max-width` from the measure check, not the scaffold default:
   ```bash
   node scripts/font-stack.mjs --face helvetica --html --css
   node scripts/type-module-scale.mjs --body-size 16 --body-leading 8 --unit px --css
   node scripts/validate-column-count.mjs --width 832 --columns 2 --font-size 16
   node scripts/emit-css-grid.mjs --preset 32 --cap-height 0.65 --max-width 52
   ```
2. Write `index.html` by hand. Do not stop at `templates/page.html`: that scaffold has no skip link, nav, footer, or meta description.
3. Concatenate one `styles.css` in this order: font tokens → type scale → [`templates/patterns.css`](../../../templates/patterns.css) → [`templates/page-shell.css`](../../../templates/page-shell.css) → emitted grid CSS → a short page sheet for nav, forms, cards, and the website frame.
4. Markup classes from `emit-css-grid`: `.field-CxR`, `.span-cN`, `.span-rN`, `.text-col`, `.caption-col`, `.field-text`, `.field-media`.
5. Put only the picture in `.field-media`. The emitted rule uses `contain: size` and `overflow: hidden`, so a `figcaption` inside that figure is clipped. On a fine grid (`32`), captions may be neighbouring `.field-text.caption` fields. On a coarse grid (`8`, `12`, `16`), a one-line caption in its own field inherits the full field depth and leaves a hole. Attach the caption to the picture card, or use a caption-gutter preset (`8-caption-1`).
6. `60ch` is only a guard. After the page renders, count letters on the real face. A narrow serif can exceed 60 letters inside a column that still looks moderate.

### HTML skeleton
```html
<!doctype html>
<html lang="pl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="…">
  <title>…</title>
  <!-- font-stack --html -->
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <div class="page">
    <header class="site-header">
      <p class="site-name"><a href="./">Site</a></p>
      <nav aria-label="Primary">…</nav>
    </header>
    <main id="main" class="grid-wrap">
      <div class="grid-<preset>" data-cols="…" data-rows="…">
        <!-- fields -->
      </div>
    </main>
    <footer class="site-footer">…</footer>
  </div>
</body>
</html>
```

Site header and footer sit in `.page`, outside the field grid, and share the same centered type-area width as `main`. Nav is a local flex row. Primary controls use `min-height: calc(2 * var(--line-module))`.

`templates/page-shell.css` left-aligns the type area with a wider right margin. That shell is for posters. After loading it, the page sheet overrides the website frame:

```css
.page { padding-inline: clamp(1rem, 5vw, 4rem); }
.page .grid-wrap,
.site-header,
.site-footer { margin-inline: auto; }
```

### Page types
| Page | Start preset | Reading columns | Pictures |
|---|---|---|---|
| Blog | `32` or `wide-narrow` | `.text-col` (2 of 4 on `32`) | one featured span, then quiet repeats |
| Portfolio | `8` or `16` | one column of body, or a 2-span if the rendered measure passes | few sizes; caption on the work card |
| Shop home | `12` or `16` | intro in a 2-span; check letters on the rendered face | equal product cards; name, price, and button inside the card |

A product or work card is the grid item. The picture fills the upper part of the card (`object-fit: cover`); the caption sits under it in the same field. Do not invent a second column system.

## CSS path
1. Emit tokens and grid:
   ```bash
   node scripts/font-stack.mjs --face helvetica --html --css
   node scripts/type-module-scale.mjs --body-size 16 --body-leading 8 --unit px --css
   node scripts/emit-css-grid.mjs --preset 20 --cap-height 0.728 --max-width 52
   ```
2. Page structure: follow the HTML skeleton above. Content sits in `.grid-wrap > .grid-<preset>`.
3. Load [`templates/patterns.css`](../../../templates/patterns.css) and [`templates/page-shell.css`](../../../templates/page-shell.css). Keep spacing on `--line-module`. Override the shell to the centered website frame above.
4. For a complete static Swiss page whose blocks fit `content.json`, `node scripts/scaffold-page.mjs` is enough. Add skip link, nav, footer, and meta description afterwards if the scaffold omitted them.

Stylesheet order: font tokens → type scale → patterns → page shell → grid CSS → page sheet.

## Tailwind path
Use the project's Tailwind major version. Tokens still come from the scripts above.

### Shared setup
1. Put the script CSS variables on `:root` (or on the grid root).
2. Load the chosen Google Fonts substitute. Do not self-host commercial book faces.
3. Keep the modular grid. Either import the emitted preset CSS, or write equivalent `grid-template-columns` / gaps bound to `--cols`, `--col-gap`, `--row-gap`, `--row-track`.
4. Disable or override Preflight rules that fight the type system: heading sizes, list margins, `img { max-width: 100% }` is fine; UA-like heading margins are not — spacing stays on the line module.

### Tailwind v4 (`@theme`)
```css
@import "tailwindcss";

@theme {
  --font-sans: var(--font-body);
  --font-display: var(--font-display);
  --spacing-line: var(--line-module);
  --text-body: var(--size-body);
  --text-body--line-height: var(--lh-body);
  --text-caption: var(--size-caption);
  --text-caption--line-height: var(--lh-caption);
  --color-ink: var(--ink, #111);
  --color-paper: var(--paper, #fff);
  --color-accent: var(--accent, #d0021b);
  --color-tint: var(--tint, #e9e7e2);
}
```
Then use `p-line`, `mt-line`, `gap-line`, `text-body`, `font-sans`, `text-ink`, `bg-paper`. Add `--text-display-*` from `--size-display-*` the same way.

### Tailwind v3 (`tailwind.config`)
```js
export default {
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)"],
        display: ["var(--font-display)"],
      },
      spacing: { line: "var(--line-module)" },
      fontSize: {
        body: ["var(--size-body)", "var(--lh-body)"],
        caption: ["var(--size-caption)", "var(--lh-caption)"],
      },
      colors: {
        ink: "var(--ink, #111)",
        paper: "var(--paper, #fff)",
        accent: "var(--accent, #d0021b)",
        tint: "var(--tint, #e9e7e2)",
      },
      maxWidth: { measure: "60ch" },
    },
  },
};
```

### Utility rules
| Need | Use | Avoid |
|---|---|---|
| Vertical rhythm | `mt-line`, `py-[calc(2*var(--line-module))]`, or `.space-N` | `mt-[13px]`, mixed `mt-3` / `mt-5` off the module |
| Reading measure | `max-w-measure` / `max-w-[60ch]` | `max-w-prose` (65ch) |
| Columns | preset grid, `grid-cols-[repeat(var(--cols),minmax(0,1fr))]` | a second 12-col marketing grid on the same page |
| Type | `text-body`, `text-caption`, display sizes from the scale | `text-lg` / `text-xl` unless they match `--size-*` |
| Colour | ink / paper / one accent | a rainbow of default palette stops |
| Page frame | centered type area, equal side padding | poster-style left type area with a wider right margin |

Flex is for a local row inside a field (nav, button group, caption + meta). The page itself stays on CSS Grid fields.

## General web rules
These are web practice, not book rules. Apply them on every page.

### Document
- `<!doctype html>`, `<html lang="…">`, charset utf-8, `viewport` width=device-width.
- Unique `<title>` and a meta description. One `h1`.
- Favicon when the project has one. `theme-color` only if the brief includes a browser chrome colour.

### Structure
- Landmarks: `header`, `nav`, `main`, `footer`. `article` / `section` for content groups. Skip link to `#main`.
- Heading levels do not skip. Visual size comes from the type scale, not from picking a heading tag for looks.
- Current nav item: `aria-current="page"`.
- Repeated chrome (nav, footer) stays in the same place on every page of a site.

### Links, buttons, forms
- Links look like links. Buttons do the action; links navigate.
- Visible `:focus-visible` ring. Tab order follows reading order.
- Every control has a `<label>`. Group related fields. Show errors in text, next to the field.
- Touch targets for primary controls about 44×44 CSS px.
- Do not rely on colour alone for state.

### Media
- Informative images: meaningful `alt`. Decorative images: `alt=""`.
- Set `width` and `height` (or `aspect-ratio`) to limit layout shift. `loading="lazy"` below the fold; the LCP image stays eager.
- Pictures fill whole fields. Provide a caption when the picture carries information the text does not. If no photograph is supplied, draw the picture with `swiss-picture`.

### Type and colour on screen
- Body contrast at least WCAG AA (4.5:1 for normal text, 3:1 for large text).
- Do not justify long screen columns unless hyphenation is on and the measure still holds.
- `font-display: swap` (Google Fonts CSS already does this when requested that way).
- Honour `prefers-reduced-motion: reduce`. Motion is optional; reading is not.

### Responsive
- Check ~1440, ~800 and ~390 px. No horizontal scroll. After columns collapse, recheck body measure on the rendered face. A `.text-col` that spanned two of four columns becomes the full type area on a two-column collapse; cap that text if the line then exceeds the measure band.
- Keep the line module when columns collapse. Field rows may grow (`minmax(track, auto)`); they do not clip text.
- Navigation remains reachable on a small screen (visible list or a labelled disclosure).

### Performance and resilience
- Load only the weights the page uses.
- Prefer system fallbacks already named by `font-stack`.
- Interactive pages work with keyboard. Essential content is in the HTML, not only in script.

## Review checklist
Book construction:
- blocks sit on whole fields; spaces are whole lines;
- one family, distinct size steps, at most three weights;
- titles and captions consistent;
- pictures few in size, aligned to cap height and baseline;
- continuous text within the measure band, ragged or carefully justified, few hyphens.

Ruder:
- lines readable as lines, block still one grey;
- leftover white is shaped;
- one main contrast;
- black first; accent unequal, never 50/50;
- type and pictures either assimilate or contrast, one choice.

Web:
- landmarks, headings, labels, alt, focus, contrast;
- 1440 / 800 / 390;
- type area centered on the viewport, equal side margins;
- Tailwind (if used) still reads the book tokens.
