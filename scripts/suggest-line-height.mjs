#!/usr/bin/env node
/**
 * Suggest a body line-height that lands on a whole-pixel line module.
 * Usage: node suggest-line-height.mjs --font-size 16 [--text long|short|poetry] [--face serif|sans] [--measure 60]
 */
import { parseArgs, num, printJson } from "./lib/cli.mjs";

function help() {
  console.log(`Usage: node suggest-line-height.mjs --font-size <px> [--text long|short|poetry] [--face serif|sans]
  [--measure <ch>] [--css]

Picks a line module in whole pixels inside the readable range, preferring multiples of 4,
so every grid field, gap and type size can be counted in lines.
Long prose and wide measures need more leading; poems usually more than prose (book p.28-32).`);
}

const RANGES = {
  long: { sans: [1.4, 1.6], serif: [1.35, 1.55] },
  short: { sans: [1.25, 1.45], serif: [1.2, 1.4] },
  poetry: { sans: [1.6, 1.9], serif: [1.55, 1.85] },
};

const args = parseArgs(process.argv, { defaults: { text: "long", face: "sans" } });
if (args.help || args.fontSize === undefined) {
  help();
  process.exit(args.help ? 0 : 1);
}

const fontSize = num(args.fontSize, "font-size");
const text = RANGES[String(args.text)] ? String(args.text) : "long";
const face = String(args.face) === "serif" ? "serif" : "sans";
let [min, max] = RANGES[text][face];
if (args.measure != null) {
  // Wider measures need more leading so the eye can find the next line.
  const shift = Math.max(-0.05, Math.min(0.1, (num(args.measure, "measure") - 60) * 0.004));
  min += shift;
  max += shift;
}

const candidates = [];
for (let px = Math.ceil(fontSize * min); px <= Math.floor(fontSize * max); px++) {
  candidates.push({ module: px, lineHeight: Math.round((px / fontSize) * 10000) / 10000, multipleOf4: px % 4 === 0, even: px % 2 === 0 });
}
const mid = fontSize * ((min + max) / 2);
const score = (c) => Math.abs(c.module - mid) - (c.multipleOf4 ? 1.5 : c.even ? 0.5 : 0);
const best = [...candidates].sort((a, b) => score(a) - score(b))[0];

const result = {
  fontSizePx: fontSize,
  textClass: text,
  faceClass: face,
  readableRange: { min: Math.round(min * 1000) / 1000, max: Math.round(max * 1000) / 1000 },
  suggested: best ?? null,
  candidates,
  guidance: {
    tooTight: "Below the range the eye takes in neighbouring lines (doubling).",
    tooOpen: "Above the range lines fall apart and the next line is hard to find.",
    multiSize: "Put captions and titles on this module with type-module-scale.mjs.",
  },
};

if (args.css && best) {
  console.log(`body { font-size: ${fontSize / 16}rem; line-height: ${best.lineHeight}; } /* module ${best.module}px */`);
} else {
  printJson(result);
}
