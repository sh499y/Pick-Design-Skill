#!/usr/bin/env node
/**
 * Build a JSON modular grid model from page geometry + field math.
 * Usage: node build-modular-grid.mjs --width 210 --height 297 --columns 2 --fields 4 \\
 *   --gutter-lines 1 --line-height 12 --unit mm [--margin-top 20 ...]
 */
import fs from "node:fs";
import { parseArgs, num, printJson, die } from "./lib/cli.mjs";

function help() {
  console.log(`Usage: node build-modular-grid.mjs --width <n> --height <n> --columns <n> --fields <n>
  --line-height <n> [--gutter-lines 1] [--gutter-x <n>] [--unit mm|px|rem]
  [--margin-top --margin-right --margin-bottom --margin-left]
  [--draft-lines <n>] [--out grid.json]

If --draft-lines is set, solves lines_per_field like solve-field-lines.mjs.`);
}

function solveLines(total, fields, gutter) {
  const gutterCount = fields - 1;
  const usable = total - gutterCount * gutter;
  const linesPerField = Math.floor(usable / fields);
  const finalTotal = fields * linesPerField + gutterCount * gutter;
  return { linesPerField, finalTotal, gutterCount };
}

const args = parseArgs(process.argv, {
  defaults: {
    gutterLines: "1",
    unit: "mm",
    marginTop: null,
    marginRight: null,
    marginBottom: null,
    marginLeft: null,
    gutterX: null,
  },
});
if (args.help || !args.width || !args.height || !args.columns || !args.fields || !args.lineHeight) {
  help();
  process.exit(args.help ? 0 : 1);
}

const W = num(args.width, "width");
const H = num(args.height, "height");
const columns = num(args.columns, "columns");
const fields = num(args.fields, "fields");
const gutterLines = num(args.gutterLines, "gutter-lines");
const lineHeight = num(args.lineHeight, "line-height");
const unit = String(args.unit);

// Default asymmetric-ish margins ~14% frame if not provided
const defaultM = {
  top: H * 0.08,
  bottom: H * 0.12,
  left: W * 0.08,
  right: W * 0.1,
};
const margins = {
  top: args.marginTop != null ? num(args.marginTop, "margin-top") : defaultM.top,
  right: args.marginRight != null ? num(args.marginRight, "margin-right") : defaultM.right,
  bottom: args.marginBottom != null ? num(args.marginBottom, "margin-bottom") : defaultM.bottom,
  left: args.marginLeft != null ? num(args.marginLeft, "margin-left") : defaultM.left,
};

const typeArea = {
  x: margins.left,
  y: margins.top,
  width: W - margins.left - margins.right,
  height: H - margins.top - margins.bottom,
};

let linesPerField;
let totalLines;
if (args.draftLines != null) {
  const draft = num(args.draftLines, "draft-lines");
  const s = solveLines(draft, fields, gutterLines);
  if (s.linesPerField < 1) die("Could not solve lines_per_field");
  linesPerField = s.linesPerField;
  totalLines = s.finalTotal;
} else {
  // Fit as many lines as possible into type area height
  const maxLines = Math.floor(typeArea.height / lineHeight);
  const s = solveLines(maxLines, fields, gutterLines);
  linesPerField = s.linesPerField;
  totalLines = s.finalTotal;
}

const rowTrack = linesPerField * lineHeight;
const rowGap = gutterLines * lineHeight;
const gutterX =
  args.gutterX != null
    ? num(args.gutterX, "gutter-x")
    : Math.max(lineHeight, typeArea.width * 0.04);
const colTrack = (typeArea.width - gutterX * (columns - 1)) / columns;

const model = {
  version: 1,
  unit,
  page: { width: W, height: H },
  margins,
  typeArea,
  columns,
  fields,
  lineHeight,
  gutterLines,
  gutterX,
  linesPerField,
  totalLines,
  tracks: {
    column: colTrack,
    row: rowTrack,
    columnGap: gutterX,
    rowGap,
  },
  formula: `${fields} × ${linesPerField} + ${fields - 1} × ${gutterLines} = ${totalLines} lines`,
  cssHints: {
    display: "grid",
    gridTemplateColumns: `repeat(${columns}, ${colTrack}${unit})`,
    gridTemplateRows: `repeat(${fields}, ${rowTrack}${unit})`,
    columnGap: `${gutterX}${unit}`,
    rowGap: `${rowGap}${unit}`,
  },
};

if (args.out) {
  fs.writeFileSync(args.out, JSON.stringify(model, null, 2));
  console.error(`Wrote ${args.out}`);
}
printJson(model);
