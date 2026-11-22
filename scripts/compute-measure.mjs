#!/usr/bin/env node
/**
 * Compute max-width for a target words-per-line band.
 * Usage: node compute-measure.mjs --font-size 16 --words 10 [--avg-word-chars 5]
 */
import { parseArgs, num, printJson, loadFormulas } from "./lib/cli.mjs";

function help() {
  console.log(`Usage: node compute-measure.mjs --font-size <px> [--words <n>] [--avg-word-chars <n>] [--css]

Estimates measure (max-width) for ~7–10 words/line using ch/rem.`);
}

const args = parseArgs(process.argv, {
  defaults: { words: null, avgWordChars: null },
});
if (args.help || args.fontSize === undefined) {
  help();
  process.exit(args.help ? 0 : 1);
}

const formulas = loadFormulas();
const fontSize = num(args.fontSize, "font-size");
const words =
  args.words != null
    ? num(args.words, "words")
    : formulas.measure.words_per_line_preferred;
const avg =
  args.avgWordChars != null
    ? num(args.avgWordChars, "avg-word-chars")
    : formulas.measure.avg_word_length_chars_latin;

const chars = words * avg + (words - 1); // spaces between words
const maxWidthCh = chars;
const maxWidthRem = (chars * 0.5).toFixed(3); // rough: 1ch ≈ 0.5em for proportional — better report ch
const band = {
  minWords: formulas.measure.words_per_line_min,
  maxWords: formulas.measure.words_per_line_max,
};
const minCh = band.minWords * avg + (band.minWords - 1);
const maxCh = band.maxWords * avg + (band.maxWords - 1);

const result = {
  fontSizePx: fontSize,
  targetWordsPerLine: words,
  avgWordChars: avg,
  maxWidth: {
    ch: maxWidthCh,
    pxApprox: Number((maxWidthCh * fontSize * 0.5).toFixed(1)),
    remApprox: Number(((maxWidthCh * fontSize * 0.5) / 16).toFixed(3)),
  },
  acceptanceBandCh: { min: minCh, max: maxCh },
  css: `max-width: ${maxWidthCh}ch; /* ~${words} words/line @ avg ${avg}ch/word */`,
  note: "Prefer ch for measure. pxApprox uses 0.5em/ch heuristic — verify with real metrics.",
};

if (args.css) console.log(result.css);
else printJson(result);
