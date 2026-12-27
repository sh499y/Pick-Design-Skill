---
name: swiss-penpot
description: >-
  Brings the Swiss grid system (Müller-Brockmann, Grid Systems) into Penpot via
  the Penpot MCP server: design tokens (line module, spacing, type scale,
  fonts, colours), boards with the book's grid guides and a CSS-grid layout,
  title/caption components, content placement, and an audit of existing boards
  against the book's rules. Use when the user works in Penpot, wants grid
  tokens or guides in a design file, or asks to check a Penpot design.
---

# Swiss grid → Penpot

The design file and the code come from one model: `scripts/lib/design-spec.mjs` uses the same presets and type scale as `emit-css-grid` and `scaffold-page`.

## Prerequisites
- Penpot MCP connected in Claude Code. In Penpot: *Your account → Integrations → MCP Server*, add the server URL with `claude mcp add --transport http penpot <url>`, then in the file choose *File → MCP Server → Connect*.
- Penpot 2.14+ (tokens in the Plugin API).
- If the MCP tools are missing but the server is in `~/.claude.json`, pipe snippets through `node scripts/penpot-mcp.mjs exec -` (see [reference.md](reference.md), "Without native MCP tools"). Without any server, fall back to the files: `--format dtcg` for a manual token import, and `--format spec` for reference.

## Workflow
1. **Read-only check first.** Call `high_level_overview` to see the pages and boards. The API facts are in [reference.md](reference.md) under "Verified API facts".
2. **Decide the target and preset.** `--target web` gives a 1440 px frame identical to the generated CSS. `--target a4` gives the book page in pt with 9/12 type (`--dpi 96` for px-based A4 boards). Choose the preset with the `swiss-page-builder` rules.
3. **Tokens.** Either run the tokens snippet through `execute_code`, or import a file:
   ```bash
   node scripts/export-design.mjs --preset 20 --face helvetica --format penpot --step tokens
   node scripts/export-design.mjs --preset 20 --face helvetica --format dtcg --out tokens.json   # Tokens → Tools → Import
   ```
4. **Board with guides.** It contains the column and row guides, a square guide of the line module (hidden; toggle it in Guides) and an inner "Type area (grid layout)" board with fixed tracks:
   ```bash
   node scripts/export-design.mjs --preset 20 --format penpot --step board
   ```
5. **Components.** Creates titles 1–8 (scan p.40–41), subtitle, body, caption, folio and a picture field:
   ```bash
   node scripts/export-design.mjs --preset 20 --format penpot --step components
   ```
6. **Content (optional).** Uses the same content JSON as `scaffold-page`; blocks are placed into grid cells with spans:
   ```bash
   node scripts/export-design.mjs --preset 20 --format penpot --step content --content examples/landing-20/content.json
   ```
7. **Verify visually** with `export_shape` on the board, and compare it with the web screenshot from `scaffold-page`.
8. **Audit** an existing or edited board:
   ```bash
   node scripts/export-design.mjs --preset 20 --format penpot --step collect --board "Swiss 20 · web"
   # run it with execute_code, save the returned JSON as shapes.json, then:
   node scripts/audit-layout.mjs --preset 20 --input shapes.json
   ```
   Report the errors to the user, which are off-grid edges, text off the line module, off-module line heights and same-style font mixing. Also report the warnings, including Ruder's extra-bold/bold mix and lines longer than 60 characters. Fix only what the user approves.

Pass the same `--preset --target --face --display --body-px --line-px` flags to every step and to the audit.

## Rules
- Each snippet is one `execute_code` call. Run the steps in order (tokens → board → components → content). Read each report's `warnings` before going on.
- Re-running a step replaces its own board and token set, matched by name. Never delete other shapes.
- Describe what will change before writing to the user's file. Prefer a new page for generated boards.
- Fonts are Google Fonts families (Inter, Work Sans, EB Garamond…), which Penpot includes. Never use commercial originals.
