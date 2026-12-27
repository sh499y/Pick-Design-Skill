---
name: swiss-typefaces
description: >-
  Chooses and loads typefaces the Swiss way (Müller-Brockmann, Grid Systems):
  maps the book's faces (Garamond, Caslon, Baskerville, Bodoni, Clarendon,
  Akzidenz-Grotesk, Times, Helvetica, Univers) to free Google Fonts substitutes,
  enforces the no-same-style mixing rule, and emits the <link> URL, font-family
  stacks, role weights and cap-height for baseline trim. Use when picking fonts,
  font pairing, Google Fonts, "Helvetica-like" or "Swiss" type for a website.
disable-model-invocation: true
---

# Swiss typefaces → Google Fonts

## When to use
Choosing body/display faces, replacing a commercial face with a free one, or loading fonts for a grid page.

## Instructions
1. Read [reference.md](reference.md) for the face table, licensing and book rules.
2. Pick **one family** where possible (book: unity of typeface). Default for Swiss work: `helvetica` or `akzidenz-grotesk`.
3. Generate the stack:
   ```bash
   node scripts/font-stack.mjs --face helvetica            # JSON: url, html, css, capHeight
   node scripts/font-stack.mjs --face garamond --display akzidenz --css
   node scripts/font-stack.mjs --face helvetica --alt arimo --html
   node scripts/font-stack.mjs --list
   ```
4. The script **rejects** two faces of the same style group (serif-roman / slab / sans) — e.g. Helvetica+Univers, Garamond+Bodoni. Pair only across groups, or use one face.
5. Feed `body.capHeight` into the grid trim:
   ```bash
   node scripts/emit-css-grid.mjs --preset 20 --cap-height 0.728
   ```
6. Use role weights: light → captions/marginalia, regular → body, semi-bold → titles. Keep body `letter-spacing: normal`.
7. Never self-host Helvetica, Times New Roman, Univers or Akzidenz files: they are commercial. You may name system copies (`'Helvetica Neue', Helvetica, Arial`) as fallbacks only.

## Output
- `<link>` tags (preconnect + css2 URL with only the weights used)
- `--font-body`, `--font-display`, `--cap-height`, `--weight-*` custom properties
- warnings (e.g. Bodoni or a display cut used for body text)
