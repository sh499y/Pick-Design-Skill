# Reference: Swiss grid in Penpot

Scripts: `scripts/export-design.mjs`, `scripts/audit-layout.mjs`. Libraries: `scripts/lib/design-spec.mjs`, `design-tokens.mjs`, `penpot-code.mjs`, `audit.mjs`.

## Mapping
| Book / code | Penpot |
|---|---|
| Type area margins + equal columns | Board guide `column`: `type: "left"`, `size` = column, `gutter`, `margin` = left margin, `itemLength` = count |
| Field rows | Board guide `row`, same params with `margin` = top margin |
| Line module (baseline rhythm) | Board guide `square`, `size` = module (starts at the board origin; web margins are whole lines, so it aligns with the type area) |
| Non-uniform columns (`wide-narrow`) | `addRulerGuide("vertical", x)` at every column edge |
| Taller first row (`ibm-21`) | Exact tracks only in the grid-layout board; the row guide shows the regular rows |
| CSS grid tracks, gaps | Inner board with `addGridLayout()`, `addColumn/addRow("fixed", px)`, `columnGap`, `rowGap` |
| `field-CxR` span | `grid.appendChild(shape, row, column)` + `layoutCell.rowSpan / columnSpan` |
| `--line-module`, `.space-N` | Tokens `line.module`, `line.x2…x8` (spacing) |
| Trim (cap height / baseline) | Token `grid.trim`; captions start `trim` below a picture |
| Type scale | `font-size.*` (fontSizes), `line-height.*` (number, a multiplier), `type.*` (typography composite) |
| Fonts / weights | `font.body`, `font.display` (fontFamilies), `font-weight.*` |
| Colours | `color.ink`, `paper`, `accent`, `tint`, `guide`, `baseline` |

Token set name: `swiss/<preset>-<target>`. The DTCG file uses Penpot's `$type` names, so it imports without conversion.

## Verified API facts (Penpot 2.x, live test)
- `execute_code` allows top-level `await`; it returns `{ result, log }`.
- `penpot.createPage()` followed by `await penpot.openPage(page)`; shapes are created on the current page.
- Colours must be uppercase hex.
- `grid.appendChild(shape, row, column)` uses **1-based** indices. Mutating `shape.layoutCell.rowSpan / columnSpan` applies.
- `addRulerGuide("vertical", x)`: `x` is relative to the board.
- Row guides accept `params.type: "left"` (top-aligned). Guides are not rendered by `export_shape`; check them in the editor.
- Every token type used here works (number, sizing, spacing, fontSizes, fontWeights, fontFamilies, typography with `{ref}` values). `catalog.isEditableTokens` can report `false` while `addSet` still works, so don't rely on it.
- `penpot.fonts.findByName("Inter")` returns *Inter Tight*. Match exactly: `penpot.fonts.all.find(f => f.name === family)`, then `font.applyToText(text, variant)` / `font.applyToRange(text.getRange(a, b), variant)`.
- Text props are strings (`fontSize: "16"`, `lineHeight: "1.5"` is a multiplier). `resize()` sets `growType` to `"fixed"`.
- `penpot.library.local.createComponent([shape])` returns a component whose `name` can be set.

If a later Penpot version behaves differently, fix `scripts/lib/penpot-code.mjs` and this list.

## Without native MCP tools
If the Penpot server is configured in `~/.cursor/mcp.json` but its tools are not loaded in the session, use the bundled client (it reads the URL from `$PENPOT_MCP_URL` or `mcp.json`; never print the user token):
```bash
node scripts/export-design.mjs --preset 20 --format penpot --step board | node scripts/penpot-mcp.mjs exec -
node scripts/penpot-mcp.mjs call high_level_overview
node scripts/penpot-mcp.mjs export <shapeId> /tmp/board.png   # then view the PNG
```

## Auditing existing boards
Boards drawn at 96 dpi (A4 = 794 × 1123) need `--target a4 --dpi 96` in both `collect` and `audit-layout`. Read the board's own `guides` first: if it uses its own margins or column widths, errors mean "differs from the book's grid", which is useful information but not a broken layout.

## Audit rules
| Check | Level | Book |
|---|---|---|
| Picture or box edges on column starts/ends and row starts/ends | error | fields, scan p.52–57 |
| Text left edge on a column start; text top on the line module | error | whole lines only, scan p.57, p.123 |
| Line height equals the scale's module multiple | error | type modules, scan p.52 |
| Two faces of the same style group | error | scan p.39 |
| Size outside the type scale | warning | |
| More than 2 families, more than 4 weights, more than 4 picture sizes | warning | scan p.39; "the fewer the sizes, the quieter" |
| Head margin ≥ foot, or all margins equal | warning | scan p.34–35 |
| Shapes in the margins | info | folio and marginal notes are allowed |

The default tolerance is max(1 px, 5 % of the module); override it with `--tolerance`.

The audit input format is neutral: `{ board: {width, height}, shapes: [{name, type, x, y, width, height, fontFamily, fontSize, fontWeight, lineHeight}] }`. A Figma export in the same shape works too.
