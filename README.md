# Grid systems knowledge

Agent skills, knowledge packs and scripts extracted from Josef Müller-Brockmann, *Grid Systems in Graphic Design*, with typography rules from Emil Ruder, *Typography*. Agents use them to build websites in CSS or Tailwind, and Penpot designs, on the book's modular grids, line modules and typefaces.

One model drives every output. The web page (CSS), the Penpot file (tokens, guides, components) and the audit all read the same grid presets and type scale, so a design and its code share exactly the same grid.

## Contents

| Path | What it is |
|---|---|
| `grid_system/book.md`, `grid_system/images/` | OCR of the book with page scans (local only, not in git) |
| `knowledge/cleaned/book-en.md` | Cleaned English text (local only, not in git) |
| `knowledge/grid-presets.json` | The book's grids (8, 12, 16, 20, 32 fields, ibm-21, wide-narrow…), measured from the diagrams |
| `knowledge/formulas.json` | Pitch model, CSS mapping, image alignment |
| `knowledge/typefaces.json` | The book's typefaces, free Google Fonts substitutes, cap heights, pairing rules |
| `knowledge/packs/*.md` | Short topic packs: Müller-Brockmann grid topics, plus Ruder packs (`ruder-*.md`) |
| `knowledge/ruder-typography.json` | Ruder's numbers: 50–60 letter measure, 15 contrasts, 21 Univers founts, 24 picture positions on a 9-square |
| `knowledge/conflicts.md` | Where Ruder and Müller-Brockmann differ, and which rule to apply |
| `knowledge/books/ruder-typography/` | Book card, errata and figure descriptions (raw scans stay local) |
| `.claude/skills/*` | Claude Code agent skills (English) |
| `scripts/` | Node CLIs (no dependencies) and their libraries in `scripts/lib/` |
| `templates/` | HTML/CSS template for generated pages |
| `examples/` | Two generated pages with screenshots, plus `examples/web-studio/` (screen layout) |

## Skills

| Skill | Invocation | Purpose |
|---|---|---|
| `website-css-tailwind` | auto | The entry skill for websites: screen layout (`scaffold-web`), browser audit, semantic HTML, accessibility, Tailwind |
| `swiss-page-builder` | manual | Builds a complete web page: preset, typeface, responsive grid, type scale, title/caption patterns, grid overlay (G key) |
| `swiss-typefaces` | manual | Maps the book's faces to Google Fonts and enforces the no-same-style mixing rule |
| `swiss-penpot` | auto | Brings the grid into Penpot via MCP: tokens, boards with guides, components, content, audit |
| `swiss-grid-fundamentals` | manual | Fields, whole-line gutters, choosing a grid |
| `modular-css-grid-builder` | manual | Grid math and CSS from the presets |
| `type-scale-baseline-modules` | manual | Nested type scales on one line module |
| `typography-measure-leading` | manual | Measure, leading, type pairing |
| `page-margins-and-type-area` | manual | Type area and unequal margins |
| `media-in-grid` | manual | Pictures, captions and tint blocks in fields |
| `ruder-typography` | manual | Measure, counterform, contrast, grey, colour, rhythm, type and image |
| `swiss-picture` | auto | Draws a flat geometric picture for a grid field from the book colour, contrast, and counterform rules |

Install them for all projects (copies to `~/.claude/skills` with absolute paths):

```bash
npm run install-skills          # --dry-run, --uninstall
```

## Websites

```bash
node scripts/scaffold-web.mjs --content examples/web-studio/content.json --out /tmp/site
node scripts/audit-web.mjs --in /tmp/site/index.html --shots /tmp/shots
```

`scaffold-web` builds a screen-first page from `templates/web.css` ([schema](templates/web.schema.md)). `audit-web` renders it in headless Chrome at 1440, 800 and 390 px and reports overflow, wrong body size, clipped text, contrast, missing alt, separator lines, baselines off the line grid and long measure. Fonts: TeX Gyre Heros (`templates/fonts`, GUST Font License) by default; Safari ignores the metric overrides, so baselines can differ there by a few pixels.

## Quick start

```bash
npm test

# CSS grid for a book preset
node scripts/emit-css-grid.mjs --preset 20

# Font stack with Google Fonts substitutes
node scripts/font-stack.mjs --face helvetica --html

# Complete page
node scripts/scaffold-page.mjs --preset 20 --face helvetica \
  --content examples/landing-20/content.json --out /tmp/landing

# Penpot snippet / DTCG tokens / audit
node scripts/export-design.mjs --preset 20 --face helvetica --format penpot --step board
node scripts/export-design.mjs --preset 20 --format dtcg --out tokens.json
node scripts/audit-layout.mjs --preset 20 --input shapes.json
```

## How the knowledge flows

The book's diagrams become presets and formulas. `designSpec()` turns them into one model, and every output is generated from it.

```mermaid
flowchart LR
    B["book.md<br/>(Müller-Brockmann)"] --> G["grid-presets.json<br/>grid sizes from the diagrams"]
    B --> FO["formulas.json<br/>pitch model: row = (lines − gutter) × module − trim"]
    B --> TF["typefaces.json<br/>faces, substitutes, cap heights"]
    G & FO --> PM["presetModel()"]
    PM --> DS["designSpec()"]
    TF --> DS
    TS["typeScale()<br/>n caption lines = k body lines"] --> DS
    DS --> CSS["emit-css-grid / scaffold-page<br/>→ web page"]
    DS --> TOK["design-tokens.mjs<br/>→ DTCG / Penpot tokens"]
    DS --> PC["penpot-code.mjs<br/>→ JS snippets for execute_code"]
    DS --> AU["audit.mjs<br/>→ checking rules"]
```

## swiss-penpot

The skill lets an agent create and check Swiss-grid designs in [Penpot](https://penpot.app) through the Penpot MCP server. Each step is a JavaScript snippet that `scripts/export-design.mjs` generates and the MCP tool `execute_code` runs in the open file. Generated boards go on their own page ("Swiss grid (generated)"). Re-running a step replaces only its own board or token set.

What it produces:

- **Tokens.** A token set `swiss/<preset>-<target>` with the line module and its multiples, grid gaps and trim, column widths, margins, fonts, weights, the type scale (sizes, line heights, typography composites) and colours.
- **Board.** Column and row guides, a hidden square guide for the line module, and an inner "Type area (grid layout)" board with fixed tracks and token-bound gaps.
- **Components.** Titles 1–7 (scan p.40–41), subtitle, body, caption, folio and a picture field.
- **Content.** The same `content.json` as `scaffold-page`, placed into grid cells with spans, with captions one trim below pictures.
- **Audit.** It reads a board back and checks it against the book's rules.

Targets: `web` gives a 1440 px frame identical to the generated CSS. `a4` gives the book page with 9/12 Didot type, in points by default or in pixels with `--dpi 96` (794 × 1123 boards).

If the MCP tools are not loaded in the agent session, `scripts/penpot-mcp.mjs` talks to the server configured in `~/.claude.json` (or `$PENPOT_MCP_URL`):

```bash
node scripts/export-design.mjs --preset 20 --format penpot --step tokens | node scripts/penpot-mcp.mjs exec -
node scripts/penpot-mcp.mjs export <shapeId> /tmp/board.png
```

### Overall flow

```mermaid
flowchart TD
    U["User request<br/>e.g. 'make a 20-field grid in Penpot'"] --> S["Agent reads swiss-penpot SKILL.md"]
    S --> R["Read-only check<br/>high_level_overview: pages, boards"]
    R --> D{"Choose parameters"}
    D -->|preset| P["book grid: 8, 12, 20, 32, ibm-21, wide-narrow…<br/>(swiss-page-builder rules)"]
    D -->|target| T["web: 1440 px frame, same as CSS<br/>a4: book page, 9/12 Didot (--dpi 72/96)"]
    D -->|typeface| F["swiss-typefaces: Helvetica → Inter,<br/>Akzidenz → Work Sans…"]
    P & T & F --> M["designSpec()<br/>one model: columns, rows, line module, trim, type scale, colours"]
    M --> K1["1. tokens"] --> K2["2. board"] --> K3["3. components"] --> K4["4. content (optional)"]
    K4 --> V["5. Visual check<br/>export_shape → PNG, compare with the web page"]
    V --> A["6. Audit<br/>collect → audit-layout"]
    A -->|errors| FIX["Report to the user,<br/>fix only with approval"]
    A -->|ok| DONE["Done"]
```

### Steps in Penpot

```mermaid
sequenceDiagram
    participant A as Agent
    participant E as export-design.mjs
    participant P as Penpot (MCP)
    A->>E: --step tokens
    E-->>A: JS snippet
    A->>P: execute_code
    P-->>A: {created: 50, warnings: []}
    Note over P: set swiss/20-web:<br/>line.*, grid.*, font-size.*, type.*, color.*
    A->>E: --step board
    A->>P: execute_code
    Note over P: board "Swiss 20 · web":<br/>column/row guides, module square,<br/>inner grid-layout board, gaps = tokens
    A->>E: --step components
    A->>P: execute_code
    Note over P: Title/1–7, Subtitle, Body, Caption,<br/>Folio, Field/Picture
    A->>E: --step content --content content.json
    A->>P: execute_code
    Note over P: blocks in grid cells with spans,<br/>captions one trim below pictures
    A->>P: export_shape → PNG
    A->>E: --step collect
    A->>P: execute_code
    P-->>A: shapes.json (positions relative to the board)
```

### Audit logic

```mermaid
flowchart TD
    IN["shapes.json + designSpec"] --> E1{"Field/picture edges<br/>on column and row lines?"}
    E1 -->|no| ERR["ERROR"]
    E1 --> E2{"Text: left edge on a column start,<br/>top on the line module?"}
    E2 -->|no| ERR
    E2 --> E3{"Line height = multiple of the module?"}
    E3 -->|no| ERR
    E3 --> E4{"Two faces of the same style group?<br/>(scan p.39)"}
    E4 -->|yes| ERR
    E4 --> W1{"Size outside the scale? More than 2 families,<br/>4 weights, 4 picture sizes?<br/>Head margin ≥ foot?"}
    W1 -->|yes| WARN["WARNING"]
    W1 --> I1{"Shape outside the type area?"}
    I1 -->|yes| INFO["INFO (folio, marginal notes are fine)"]
    ERR & WARN & INFO --> REP["Report → agent asks before fixing"]
```

Rules the skill follows:

- Read first, write later. The agent says what it will change and uses a separate page.
- Steps are idempotent. A step replaces only its own board or token set, matched by name, and never deletes other shapes.
- Every step and the audit get the same flags (`--preset`, `--target`, `--face`, `--body-px`, `--dpi`). Otherwise the audit compares against a different grid.
- Fonts are Google Fonts substitutes only. The book's originals are commercial.

Verified Penpot API facts and the audit rule table are in `.claude/skills/swiss-penpot/reference.md`.

## Book source (local only)

The books are copyrighted, so their text and scans are git-ignored. The skills and scripts work without them, because they read `knowledge/*.json` and `knowledge/packs/`. To work with the Müller-Brockmann source, put your own OCR at `grid_system/book.md` and regenerate `knowledge/cleaned/book-en.md`. For Ruder, put the OCR under `sources/ruder-typography/` and run:

```bash
node scripts/ocr-clean-extract.mjs --book ruder-typography
```

How a further book is added: [`docs/adding-books.md`](docs/adding-books.md). Website briefs for judging changes are in [`bench/web/`](bench/web/README.md).

## Requirements

- Node 20+ (tested on 24). The scripts have no npm dependencies.
- For Penpot: Penpot 2.x with the MCP server enabled (*Your account → Integrations → MCP Server*) and the file connected (*File → MCP Server → Connect*).
