#!/usr/bin/env node
/**
 * Margin recipes: asymmetric, golden, or equal (with warning).
 * Usage: node margin-proportion.mjs --width 210 --height 297 --mode asymmetric
 */
import { parseArgs, num, printJson, loadFormulas } from "./lib/cli.mjs";

function help() {
  console.log(`Usage: node margin-proportion.mjs --width <n> --height <n>
  --mode asymmetric|golden|equal [--unit mm] [--type-area-ratio 0.7]`);
}

function round(n, unit) {
  return unit === "mm" ? Math.round(n * 10) / 10 : Math.round(n);
}

const args = parseArgs(process.argv, {
  defaults: { mode: "asymmetric", unit: "mm", typeAreaRatio: "0.72" },
});
if (args.help || !args.width || !args.height) {
  help();
  process.exit(args.help ? 0 : 1);
}

const formulas = loadFormulas();
const W = num(args.width, "width");
const H = num(args.height, "height");
const mode = String(args.mode);
const unit = String(args.unit);
const ratio = num(args.typeAreaRatio, "type-area-ratio");
const phi = formulas.margins.golden_section.phi;

let margins;
const warnings = [];

if (mode === "equal") {
  const m = round(((1 - ratio) * Math.min(W, H)) / 2, unit);
  margins = { top: m, right: m, bottom: m, left: m };
  warnings.push(formulas.margins.equal_margins_warning);
} else if (mode === "golden") {
  // Classic-ish: outer/inner/head/foot related by phi; type area centered toward optical upper third
  const frame = 1 - ratio;
  const totalV = H * frame;
  const totalH = W * frame;
  const top = round(totalV / (1 + phi), unit);
  const bottom = round(totalV - top, unit);
  const inner = round(totalH / (1 + phi), unit);
  const outer = round(totalH - inner, unit);
  margins = { top, right: outer, bottom, left: inner, assumption: "left page: left=inner, right=outer" };
} else {
  // asymmetric default: tighter head, deeper foot, inner < outer (left page)
  const frame = 1 - ratio;
  const totalV = H * frame;
  const totalH = W * frame;
  const top = round(totalV * 0.35, unit);
  const bottom = round(totalV - top, unit);
  const inner = round(totalH * 0.4, unit);
  const outer = round(totalH - inner, unit);
  margins = { top, right: outer, bottom, left: inner, assumption: "left page: left=inner, right=outer" };
}

const typeArea = {
  width: round(W - margins.left - margins.right, unit),
  height: round(H - margins.top - margins.bottom, unit),
};

const equal =
  margins.top === margins.right &&
  margins.right === margins.bottom &&
  margins.bottom === margins.left;
if (equal && mode !== "equal") warnings.push("Computed margins are equal — increase asymmetry.");

printJson({
  page: { width: W, height: H, unit },
  mode,
  margins,
  typeArea,
  warnings,
  css: `padding: ${margins.top}${unit} ${margins.right}${unit} ${margins.bottom}${unit} ${margins.left}${unit};`,
});
