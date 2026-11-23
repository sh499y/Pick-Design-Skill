# Running a benchmark task (agent protocol)

You get a task id (a file in `bench/tasks/`) and a tool (`penpot` or `figma`). You lay out **one poster**: the brief's text and picture fields, with the typographic character it describes, using the repo's skills the way a normal user request would. The user reviews it afterwards.

The run measures the skills, and the skills cover grids, typography and pictures in fields (Müller-Brockmann, *Grid Systems*), not illustration. So the poster contains only text, picture placeholders and the rules the brief names. Follow the skills and record every place where they fall short instead of quietly working around it.

## Steps

1. **Create the run folder.**
   ```bash
   node bench/scripts/new-run.mjs --task <id> --tool <penpot|figma> --model "<your model>"
   ```
   It prints `bench/runs/<run>/` with `meta.json`, `notes.md` and an empty `review.md`.
2. **Read the brief** `bench/tasks/<id>.md` and `bench/rubric.md` (so you know what is judged).
3. **No reference.** Do not open anything in `bench/references/`: it is for the reviewer only. Do not reconstruct the original poster or its artwork from memory either. The brief is the whole spec.
4. **Plan before drawing.** Write the "Decisions" section of `notes.md`: preset, typefaces, and how each "Typographic character" point and each picture field maps to the grid. Choose with the skills:
   - grid preset: `swiss-page-builder` and `modular-css-grid-builder` rules;
   - typefaces: `swiss-typefaces` (the originals are Akzidenz/Helvetica-like grotesques unless the brief says otherwise);
   - type scale and spacing: `type-scale-baseline-modules`.
5. **Build.**
   - **Format:** Weltformat poster, portrait 1:√2, built as an A4-ratio board of 794 × 1123 px: `--target a4 --dpi 96` for every `export-design.mjs` and `audit-layout.mjs` call. Picture fields may bleed past the board edges when the brief asks for it (clip the board).
   - **Colours:** the brief's "Colours" section is given input, not a design decision. Pass it as `--paper`, `--ink` and `--accent` to `export-design.mjs`.
   - **Picture fields:** each picture is a flat rectangle filled `#A0A0A0`, named `Bild 1`, `Bild 2`…, with no stroke, label, cross or image. Size and place them on whole fields as the brief describes. Do not draw figures, motifs, gradients, circles or decorations, and add rules only where the brief names them.
   - **Penpot:** follow `swiss-penpot` (tokens, board, components, then your own content on that board). Generated boards go on the page the skill uses. Pass the same flags to every step.
   - **Figma:** load `figma-use` and `figma-generate-design`. Take all grid numbers from `node scripts/export-design.mjs --preset <p> --target a4 --dpi 96 --format spec` (columns, rows, module, type scale, colours) and build layout grids, variables and text styles from them. Name the frame `Bench · <id>`.
   - **Content:** all of it, verbatim: case, accents, line breaks into the groups given. Add nothing except what the brief allows.
   - **Effort:** at most two rounds of "export, look, fix". Put what you would still fix in "Self-check".
6. **Collect and audit.**
   - Penpot: `node scripts/export-design.mjs --preset <p> --target a4 --dpi 96 --format penpot --step collect --board "<board name>"`, run it with `execute_code`, save the result as `shapes.json` in the run folder.
   - Figma: run `bench/adapters/figma-collect.js` (set `BOARD`) with `use_figma`, save the result as `shapes.json`.
   - Then:
     ```bash
     node scripts/audit-layout.mjs --preset <p> --target a4 --dpi 96 --face <face> --input bench/runs/<run>/shapes.json > bench/runs/<run>/audit.json
     ```
     The audit does not know about rotation or bleed. Explain expected errors under "Deviations from the grid" rather than "fixing" the poster to please it.
7. **Export the poster** as `bench/runs/<run>/poster.png`.
   - Penpot: `node scripts/penpot-mcp.mjs export <boardId> bench/runs/<run>/poster.png` (or `export_shape`).
   - Figma: return `await node.exportAsync({ format: "PNG" })` as base64 from `use_figma` and decode it to the file. If that is too large, put the file link in `meta.json` and ask the user to export it.
8. **Finish `meta.json`** (`preset`, `face`, `display`, `board`, `file`) and the rest of `notes.md`.
9. **Stop.** Do not fill `review.md`. Tell the user the run folder is ready for review.

## Rules

- Do not edit skills, scripts or knowledge during a run. A run measures the skills as committed (`meta.json` stores the commit). Gaps go into "Skill gaps".
- One run = one poster in one tool. For the other tool, make a new run.
- Write into the user's design file only on a new page (Penpot: the skill's page; Figma: a page named `Bench`). Never delete other content.
