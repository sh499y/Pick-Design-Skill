#!/usr/bin/env node
/**
 * Integer field solver: total_lines = fields * lines_per_field + (fields - 1) * gutter_lines
 * Usage: node solve-field-lines.mjs --total 57 --fields 4 [--gutter 1]
 */
import { parseArgs, num, printJson, die } from "./lib/cli.mjs";
import { solveFieldLines } from "./lib/grid-model.mjs";

function help() {
  console.log(`Usage: node solve-field-lines.mjs --total <lines> --fields <n> [--gutter <lines=1>]

Fits equal fields into a sketched column depth using whole lines only (book p.51-52):
lines per field are rounded down, never split into half lines.
Also lists nearby exact solutions (other field counts or gutters) that use every line.`);
}

const args = parseArgs(process.argv, { defaults: { gutter: "1" } });
if (args.help || args.total === undefined || args.fields === undefined) {
  help();
  process.exit(args.help ? 0 : 1);
}

const total = num(args.total, "total");
const fields = num(args.fields, "fields");
const gutter = num(args.gutter, "gutter");
for (const [name, v, min] of [["total", total, 1], ["fields", fields, 1], ["gutter", gutter, 0]]) {
  if (!Number.isInteger(v) || v < min) die(`--${name} must be an integer >= ${min}`);
}

const s = solveFieldLines(total, fields, gutter);
if (!s.ok) die("Column too short for this many fields and gutters");

const exact = [];
for (let f = Math.max(1, fields - 2); f <= fields + 2; f++) {
  for (const g of [1, 2]) {
    const alt = solveFieldLines(total, f, g);
    if (alt.ok && alt.remainderDropped === 0 && !(f === fields && g === gutter)) {
      exact.push({ fields: f, gutter: g, linesPerField: alt.linesPerField });
    }
  }
}

printJson({
  ok: true,
  formula: "total_lines = fields * lines_per_field + (fields - 1) * gutter_lines",
  input: { total, fields, gutter },
  usableAfterGutters: s.usable,
  linesPerFieldRaw: s.raw,
  halfLine: s.halfLine,
  linesPerField: s.linesPerField,
  gutterCount: s.gutterCount,
  finalTotalLines: s.finalTotal,
  remainderDropped: s.remainderDropped,
  check: `${fields} * ${s.linesPerField} + ${s.gutterCount} * ${gutter} = ${s.finalTotal}`,
  exactAlternatives: exact,
});
