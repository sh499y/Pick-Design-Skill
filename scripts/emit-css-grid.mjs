#!/usr/bin/env node
/**
 * Emit CSS for a Müller-Brockmann modular grid.
 *
 *   node emit-css-grid.mjs --list
 *   node emit-css-grid.mjs --preset 20                 # responsive web CSS (default)
 *   node emit-css-grid.mjs --preset 32 --mode print    # fixed A4 in mm
 *   node emit-css-grid.mjs --from-json grid.json --mode print
 */
import fs from "node:fs";
import { parseArgs, num, die } from "./lib/cli.mjs";
import { loadCatalog, presetIds, presetModel } from "./lib/presets.mjs";
import { emitWeb, emitPrint, emitSvg } from "./lib/emit-grid.mjs";

function help() {
  console.log(`Usage:
  node emit-css-grid.mjs --list
  node emit-css-grid.mjs --preset <id> [--mode web|print] [options] [--svg] [--json]
  node emit-css-grid.mjs --from-json <file> --mode print [--svg]

Presets: ${presetIds().join(", ")}

Web options (defaults in brackets):
  --body-size <rem>     body font size [1]
  --line-height <n>     unitless body line-height [1.5]
  --cap-height <n>      cap height / font size of the body face [0.7]
  --min-col <rem>       narrowest column before the grid collapses [11]
  --max-width <rem>     widest type area [72]
  --selector <css>      grid selector [.grid-<preset>]

Print mode uses the book's A4 dimensions in mm.
--svg appends an SVG overlay after a line containing ---
--json prints the computed model instead of CSS.`);
}

function fromJson(file) {
  const m = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!m.tracks?.columns) die("JSON must come from build-modular-grid.mjs (version 2)");
  return m;
}

const args = parseArgs(process.argv, {
  defaults: {
    mode: "web",
    bodySize: "1",
    lineHeight: "1.5",
    capHeight: "0.7",
    minCol: "11",
    maxWidth: "72",
  },
});

if (args.help) {
  help();
  process.exit(0);
}
if (args.list) {
  const catalog = loadCatalog();
  const rows = Object.entries(catalog.presets).map(([id, p]) => ({
    id,
    grid: `${p.columns} x ${p.rows}`,
    source: p.source,
    name: p.name,
  }));
  console.log(JSON.stringify(rows, null, 2));
  process.exit(0);
}
if (!args.preset && !args.fromJson) {
  help();
  process.exit(1);
}

const mode = String(args.mode);
if (!["web", "print"].includes(mode)) die("--mode must be web or print");
if (args.fromJson && mode === "web") die("--from-json supports --mode print only; use a preset for web output");

let model;
try {
  model = args.fromJson ? fromJson(args.fromJson) : presetModel(String(args.preset), "mm");
} catch (e) {
  die(e.message);
}

if (args.json) {
  console.log(JSON.stringify(model, null, 2));
  process.exit(0);
}

const css =
  mode === "web"
    ? emitWeb(model, {
        bodySize: num(args.bodySize, "body-size"),
        lineHeight: num(args.lineHeight, "line-height"),
        capHeight: num(args.capHeight, "cap-height"),
        minCol: num(args.minCol, "min-col"),
        maxWidth: num(args.maxWidth, "max-width"),
        selector: args.selector ? String(args.selector) : null,
      })
    : emitPrint(model);

console.log(css);
if (args.svg) {
  console.log("---");
  console.log(emitSvg(model));
}
