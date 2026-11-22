#!/usr/bin/env node
/**
 * Validate words/line for a proposed column count.
 * Usage: node validate-column-count.mjs --width 720 --columns 2 --font-size 16
 */
import { parseArgs, num, printJson, loadFormulas } from "./lib/cli.mjs";

function help() {
  console.log(`Usage: node validate-column-count.mjs --width <px> --columns <n> --font-size <px>
  [--gutter <px=24>] [--avg-word-chars <n>] [--avg-char-width-em <n=0.5>]`);
}

const args = parseArgs(process.argv, {
  defaults: { gutter: "24", avgWordChars: null, avgCharWidthEm: "0.5" },
});
if (args.help || !args.width || !args.columns || !args.fontSize) {
  help();
  process.exit(args.help ? 0 : 1);
}

const formulas = loadFormulas();
const width = num(args.width, "width");
const columns = num(args.columns, "columns");
const fontSize = num(args.fontSize, "font-size");
const gutter = num(args.gutter, "gutter");
const avgWordChars =
  args.avgWordChars != null
    ? num(args.avgWordChars, "avg-word-chars")
    : formulas.measure.avg_word_length_chars_latin;
const avgCharEm = num(args.avgCharWidthEm, "avg-char-width-em");

const totalGutter = Math.max(0, columns - 1) * gutter;
const colWidth = (width - totalGutter) / columns;
const charWidthPx = fontSize * avgCharEm;
const charsPerLine = colWidth / charWidthPx;
const wordsPerLine = charsPerLine / (avgWordChars + 1); // +1 for space

const minW = formulas.measure.words_per_line_min;
const maxW = formulas.measure.words_per_line_max;
const pass = wordsPerLine >= minW && wordsPerLine <= maxW;

let suggestion = null;
if (!pass) {
  for (const c of [1, 2, 3, 4, 6, 8, 12]) {
    if (c === columns) continue;
    const tg = Math.max(0, c - 1) * gutter;
    const cw = (width - tg) / c;
    const wpl = cw / charWidthPx / (avgWordChars + 1);
    if (wpl >= minW && wpl <= maxW) {
      suggestion = { columns: c, wordsPerLine: Number(wpl.toFixed(2)) };
      break;
    }
  }
}

printJson({
  input: { width, columns, fontSize, gutter },
  columnWidthPx: Number(colWidth.toFixed(2)),
  estimatedWordsPerLine: Number(wordsPerLine.toFixed(2)),
  band: { min: minW, max: maxW },
  pass,
  suggestion,
  note: wordsPerLine < minW
    ? "Too few words/line — reduce columns or increase width / decrease size."
    : wordsPerLine > maxW
      ? "Too many words/line — add a column or narrow measure."
      : "Within 7–10 words/line band.",
});
process.exit(pass ? 0 : 2);
