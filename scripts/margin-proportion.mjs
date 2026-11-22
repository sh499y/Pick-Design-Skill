#!/usr/bin/env node
/**
 * Margin recipes for a type area.
 * Usage: node margin-proportion.mjs --width 210 --height 297 --mode asymmetric|golden|canon|equal [--page single|recto|verso]
 */
import { parseArgs, num, printJson, loadFormulas, die } from "./lib/cli.mjs";

function help() {
  console.log(`Usage: node margin-proportion.mjs --width <n> --height <n>
  [--mode asymmetric|golden|canon|equal] [--page single|recto|verso] [--unit mm|px|rem]
  [--type-area-ratio 0.75]

Modes
  asymmetric  head < foot, inner < outer; the frame is (1 - ratio) of each side (default)
  golden      head:foot and inner:outer split in the Golden Section (1 : 1.618)
  canon       classic 2:3:4:6-style canon: inner W/9, outer 2W/9, head H/9, foot 2H/9
              (ignores --type-area-ratio)
  equal       same margin on all sides; reported as a warning (book p.34-35: dull, indecisive)

--page sets where the binding side is: recto = left edge inner, verso = right edge inner,
single (screen) = left edge treated as inner.`);
}

const round = (n, unit) => (unit === "mm" ? Math.round(n * 10) / 10 : Math.round(n * 1000) / 1000);

const args = parseArgs(process.argv, {
  defaults: { mode: "asymmetric", unit: "mm", typeAreaRatio: "0.75", page: "single" },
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
const page = String(args.page);
const ratio = num(args.typeAreaRatio, "type-area-ratio");
const phi = formulas.margins.golden_section.phi;
if (!["single", "recto", "verso"].includes(page)) die("--page must be single, recto or verso");

const frameW = W * (1 - ratio);
const frameH = H * (1 - ratio);
let m;
const warnings = [];

if (mode === "equal") {
  const e = (Math.min(W, H) * (1 - ratio)) / 2;
  m = { top: e, bottom: e, inner: e, outer: e };
  warnings.push(formulas.margins.equal_margins_warning);
} else if (mode === "golden") {
  m = { top: frameH / (1 + phi), bottom: (frameH * phi) / (1 + phi), inner: frameW / (1 + phi), outer: (frameW * phi) / (1 + phi) };
} else if (mode === "canon") {
  m = { top: H / 9, bottom: (2 * H) / 9, inner: W / 9, outer: (2 * W) / 9 };
} else if (mode === "asymmetric") {
  m = { top: frameH * 0.38, bottom: frameH * 0.62, inner: frameW * 0.4, outer: frameW * 0.6 };
} else {
  die("--mode must be asymmetric, golden, canon or equal");
}

const innerLeft = page !== "verso";
const margins = {
  top: round(m.top, unit),
  right: round(innerLeft ? m.outer : m.inner, unit),
  bottom: round(m.bottom, unit),
  left: round(innerLeft ? m.inner : m.outer, unit),
};
const typeArea = {
  width: round(W - margins.left - margins.right, unit),
  height: round(H - margins.top - margins.bottom, unit),
};
if (margins.top >= margins.bottom && mode !== "equal") {
  warnings.push("Head is not smaller than foot: the type area will look as if it is falling out of the page.");
}

printJson({
  page: { width: W, height: H, unit, side: page },
  mode,
  margins,
  innerEdge: innerLeft ? "left" : "right",
  typeArea,
  warnings,
  css: `padding: ${margins.top}${unit} ${margins.right}${unit} ${margins.bottom}${unit} ${margins.left}${unit};`,
});
