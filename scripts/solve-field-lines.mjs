#!/usr/bin/env node
/**
 * Integer field solver: total_lines = F*L + (F-1)*G
 * Usage: node solve-field-lines.mjs --total 57 --fields 4 --gutter 1
 */
import { parseArgs, num, printJson, die } from "./lib/cli.mjs";

function help() {
  console.log(`Usage: node solve-field-lines.mjs --total <n> --fields <n> [--gutter <n=1>]

Solves for integer lines_per_field given a draft column depth.
Prefer decreasing lines_per_field over fractional lines (book p.51–52).`);
}

function solve({ total, fields, gutter }) {
  if (fields < 1) die("--fields must be >= 1");
  if (gutter < 0 || !Number.isInteger(gutter)) die("--gutter must be integer >= 0");
  if (!Number.isInteger(total) || total < 1) die("--total must be integer >= 1");
  if (!Number.isInteger(fields)) die("--fields must be integer");

  const gutterCount = Math.max(0, fields - 1);
  const gutterLinesTotal = gutterCount * gutter;
  if (total <= gutterLinesTotal) {
    return {
      ok: false,
      error: "total_lines too small for gutters",
      total,
      fields,
      gutter,
      gutterCount,
      gutterLinesTotal,
    };
  }

  const usable = total - gutterLinesTotal;
  const raw = usable / fields;
  let linesPerField = Math.floor(raw);
  while (linesPerField >= 1 && (usable - linesPerField * fields) % 1 !== 0) {
    // floor already integer; ensure exact
    break;
  }
  // Prefer next smallest integer lines that fit: L = floor(usable/fields)
  linesPerField = Math.floor(usable / fields);
  if (linesPerField < 1) {
    return { ok: false, error: "lines_per_field would be < 1", usable, raw };
  }

  const finalTotal = fields * linesPerField + gutterLinesTotal;
  const remainderDropped = total - finalTotal;

  return {
    ok: true,
    formula: "total_lines = fields * lines_per_field + (fields - 1) * gutter_lines",
    input: { total, fields, gutter },
    usableAfterGutters: usable,
    linesPerFieldRaw: raw,
    halfLine: !Number.isInteger(raw),
    linesPerField,
    gutterCount,
    finalTotalLines: finalTotal,
    remainderDropped,
    check: `${fields} * ${linesPerField} + ${gutterCount} * ${gutter} = ${finalTotal}`,
  };
}

const args = parseArgs(process.argv, {
  defaults: { gutter: "1" },
});
if (args.help || args.total === undefined || args.fields === undefined) {
  help();
  if (!args.help) process.exit(1);
  process.exit(0);
}

const result = solve({
  total: num(args.total, "total"),
  fields: num(args.fields, "fields"),
  gutter: num(args.gutter, "gutter"),
});
printJson(result);
process.exit(result.ok ? 0 : 1);
