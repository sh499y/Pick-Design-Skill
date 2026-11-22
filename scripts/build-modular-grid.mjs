#!/usr/bin/env node
/**
 * Build a custom modular grid model (same shape as book presets).
 * Usage: node build-modular-grid.mjs --width 210 --height 297 --columns 2 --fields 4 \
 *   --line-height 12pt [--gutter-lines 1] [--trim 3pt] [--draft-lines 57] [--out grid.json]
 */
import fs from "node:fs";
import { parseArgs, num, printJson, die } from "./lib/cli.mjs";
import { fieldGeometry, fitPitch, lengthIn, solveFieldLines } from "./lib/grid-model.mjs";

function help() {
  console.log(`Usage: node build-modular-grid.mjs --width <n> --height <n> --columns <n> --fields <n>
  --line-height <len> [--gutter-lines 1] [--trim <len>] [--column-gap <len>] [--unit mm|px|rem]
  [--margin-top <len> --margin-right <len> --margin-bottom <len> --margin-left <len>]
  [--draft-lines <n>] [--out grid.json]

Lengths accept a unit suffix (12pt, 4.5mm, 24px, 1.5rem); bare numbers use --unit.
--fields is the number of field rows per column.
--trim is the optical correction: row = lines * module - trim, gap = gutter * module + trim
  (book grids use 2-3pt; 0 gives pure whole-line fields).
--draft-lines solves an integer field depth from a sketched column depth (book p.51-52);
  otherwise the deepest pitch that fits the type area is used.`);
}

const args = parseArgs(process.argv, { defaults: { gutterLines: "1", unit: "mm", trim: "0" } });
if (args.help || !args.width || !args.height || !args.columns || !args.fields || !args.lineHeight) {
  help();
  process.exit(args.help ? 0 : 1);
}

const unit = String(args.unit);
const L = (v) => lengthIn(v, unit, unit);
const W = L(args.width);
const H = L(args.height);
const columns = num(args.columns, "columns");
const rows = num(args.fields, "fields");
const gutterLines = num(args.gutterLines, "gutter-lines");
const module = L(args.lineHeight);
const trim = lengthIn(args.trim, "pt", unit);

const margins = {
  top: args.marginTop != null ? L(args.marginTop) : H * 0.06,
  right: args.marginRight != null ? L(args.marginRight) : W * 0.097,
  bottom: args.marginBottom != null ? L(args.marginBottom) : H * 0.1,
  left: args.marginLeft != null ? L(args.marginLeft) : W * 0.065,
};
const available = { width: W - margins.left - margins.right, height: H - margins.top - margins.bottom };
if (available.width <= 0 || available.height <= 0) die("Margins leave no type area");

let pitchLines;
let solve = null;
if (args.draftLines != null) {
  solve = solveFieldLines(num(args.draftLines, "draft-lines"), rows, gutterLines);
  if (!solve.ok) die("Could not solve an integer field depth for --draft-lines");
  pitchLines = solve.linesPerField + gutterLines;
} else {
  pitchLines = fitPitch({ height: available.height, rows, module, gutterLines, trim });
}
if (pitchLines <= gutterLines) die("Line module too large: no whole field fits the type area");

const geo = fieldGeometry({ module, pitchLines, gutterLines, trim });
const columnGap = args.columnGap != null ? L(args.columnGap) : module;
const column = (available.width - columnGap * (columns - 1)) / columns;
const typeHeight = rows * geo.row + (rows - 1) * geo.rowGap;
if (typeHeight > available.height + 1e-9) {
  die(
    `Solved grid is ${typeHeight.toFixed(2)}${unit} deep but the type area is ${available.height.toFixed(2)}${unit}; reduce --draft-lines or the margins`
  );
}

const model = {
  version: 2,
  unit,
  preset: "custom",
  source: "custom",
  page: { width: W, height: H },
  margins,
  typeArea: { width: available.width, height: typeHeight },
  unusedHeight: available.height - typeHeight,
  columns,
  rows,
  fieldCount: columns * rows,
  lineModule: module,
  pitchLines,
  gutterLines,
  fieldLines: geo.fieldLines,
  trim,
  textLines: rows * geo.fieldLines + (rows - 1) * gutterLines,
  formula: `${rows} x ${geo.fieldLines} + ${rows - 1} x ${gutterLines} = ${rows * geo.fieldLines + (rows - 1) * gutterLines} text lines`,
  solve,
  tracks: {
    columns: Array.from({ length: columns }, () => column),
    rows: Array.from({ length: rows }, () => geo.row),
    columnGap,
    rowGap: geo.rowGap,
  },
};

if (args.out) {
  fs.writeFileSync(String(args.out), JSON.stringify(model, null, 2));
  console.error(`Wrote ${args.out}`);
}
printJson(model);
