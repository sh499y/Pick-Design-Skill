#!/usr/bin/env node
/**
 * Suggest unitless line-height and flag tight/open extremes.
 * Usage: node suggest-line-height.mjs --font-size 16 [--text long|short|poetry] [--face serif|sans]
 */
import { parseArgs, num, printJson } from "./lib/cli.mjs";

function help() {
  console.log(`Usage: node suggest-line-height.mjs --font-size <px> [--text long|short|poetry] [--face serif|sans]

Suggests unitless line-height from Swiss leading guidance (qualitative).`);
}

const args = parseArgs(process.argv, {
  defaults: { text: "long", face: "sans" },
});
if (args.help || args.fontSize === undefined) {
  help();
  process.exit(args.help ? 0 : 1);
}

const fontSize = num(args.fontSize, "font-size");
const text = String(args.text);
const face = String(args.face);

const tables = {
  long: { sans: [1.45, 1.6], serif: [1.5, 1.65] },
  short: { sans: [1.3, 1.45], serif: [1.35, 1.5] },
  poetry: { sans: [1.6, 1.9], serif: [1.65, 2.0] },
};

const range = (tables[text] || tables.long)[face] || tables.long.sans;
const suggested = Number(((range[0] + range[1]) / 2).toFixed(3));
const modulePx = Number((fontSize * suggested).toFixed(2));

const result = {
  fontSizePx: fontSize,
  textClass: text,
  faceClass: face,
  lineHeightUnitless: { min: range[0], suggested, max: range[1] },
  lineModulePx: modulePx,
  flags: {
    tooTightBelow: range[0],
    tooOpenAbove: range[1] + 0.25,
  },
  guidance: {
    tooTight: "Risk of doubling — adjacent lines enter the visual field together.",
    tooOpen: "Lines feel isolated; next-line acquisition slows; texture looks dead.",
    multiSize: "Harmonize all sizes to a shared line module (see type-module-scale.mjs).",
  },
  css: `font-size: ${fontSize}px; line-height: ${suggested}; /* module ≈ ${modulePx}px */`,
};

if (args.css) console.log(result.css);
else printJson(result);
