# Content JSON for `scaffold-page.mjs`

```json
{
  "lang": "en",
  "title": "Document title",
  "theme": { "accent": "#d0021b", "paper": "#fff", "ink": "#111", "tint": "#e9e7e2" },
  "blocks": [
    { "type": "title", "text": "Headline", "subtitle": "Optional", "style": 4, "level": 1, "span": [3, 1] },
    { "type": "text", "heading": "Optional", "headingClass": "title-7", "text": "Para 1\n\nPara 2", "class": "ragged", "span": [2, 2] },
    { "type": "text", "html": "<p>Trusted HTML</p>", "span": [2, 1] },
    { "type": "image", "src": "img/a.jpg", "alt": "…", "caption": "Optional", "span": [2, 2] },
    { "type": "caption", "text": "Fig. 1 — …", "span": [1, 1] },
    { "type": "empty", "span": [1, 1] },
    { "type": "html", "html": "<nav>…</nav>", "span": [4, 1] }
  ]
}
```

- `span: [columns, rows]` is a whole number of fields. It must fit the preset (`emit-css-grid --list`). Classes become `field-CxR`.
- Blocks are auto-placed in order, left to right and top to bottom. Use `empty` fields for deliberate white space. On one column they disappear.
- `style` selects the book's title placement 1–8 (scan p.40–41); the default comes from `--title-style`.
- `class` adds pattern classes from `templates/patterns.css`: `ragged`, `ragged-no-hyphens`, `indent`, `with-marginalia`, `accent`, `space-1`…`space-4`.
- `headingClass` defaults to `subtitle` (whole empty line before and after). Use `title-2`, `title-6`, `title-7` or `title-8` for other placements.
- Images without `src` render as tinted placeholders labelled with their span.
- `theme` keys become custom properties on `:root`.
- `html` is inserted unescaped. Only use trusted markup.
