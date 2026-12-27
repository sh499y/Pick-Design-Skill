# Content for `scripts/scaffold-web.mjs`

A screen-first page: wide 12-column grid, rows sized by content. Full example: `examples/web-studio/content.json`.

| Key | Value |
|---|---|
| `lang`, `title`, `description`, `skip` | document head and skip link |
| `brand`, `nav[]` | `{label, href, current}` |
| `menu`, `close` | words on the phone menu button, default `Menu` / `Close`; set them in the page language |
| `hero` | `title` (required, keep it short: it is set very large), `lead`, `meta[]` as `[label, value]`, `action` + `href` |
| `sections[]` | see below, in page order |
| `footer[]` | `[label, [lines]]`; the first column is the wide one, then up to two narrow ones. A line that is only an email or phone number becomes a link; its group leads the phone footer |
| `theme` | CSS variables without `--`, e.g. `{"accent": "#0038a8"}` |

| Section `type` | Fields | Use it for |
|---|---|---|
| `media` | `src`, `alt`, `ratio`, `caption`, `phone` | one large picture. As the first section it becomes the hero picture |
| `cards` | `label`, `note`, `items[]` `{src, alt, title, meta, href, phone}`, `even` | work, products. Pairs of 7+5 columns; `even: true` gives three equal columns |
| `list` | `label`, `items[]` `{title, meta, year, href}` | index of projects, posts, services |
| `text` | `label`, `lead`, `body` | about, explanation |
| `statement` | `text`, `action`, `href` | the single accent block of the page |

Leave out `href` on an item that leads nowhere: it is then plain text, without the arrow that marks links on touch.

## Phone

Every page gets a phone layout below 48rem; no extra content is required. The title is sized so its longest word fills the column, the opening picture runs edge to edge under it, the nav becomes a full-screen menu, and cards alternate: full width, two halves, one set off to the side.

`phone` on a picture or card tunes the crop below 36rem (`{"focus": "62% 100%", "ratio": 1, "src": "img/hall-tall.svg"}`, all optional):

- `focus`: the point to keep, as CSS `object-position`. Set it whenever the subject is off centre.
- `ratio`: width / height. Defaults: 1 for `media` (or its own ratio if taller), 0.8 / 1 / 1.43 for cards by slot. Set it to the real ratio for diagrams and screenshots that must not be cropped.
- `src`: another file, when no crop of the wide one works.

Composition: one large title, one large picture or cards, one quiet index, at most one `statement`. Fewer sections read better.
