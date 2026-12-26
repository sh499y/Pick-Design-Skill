#!/usr/bin/env node
/**
 * Initialise folder layout and metadata skeletons for adding a book to the skills.
 *
 *   node scripts/book-init.mjs <book-id> [--title "..."] [--author "..."] [--year 1967]
 *     [--edition "..."] [--languages de,en,fr] [--keep en] [--pages 275] [--offset 1]
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, parseArgs, die, printJson } from "./lib/cli.mjs";

const args = parseArgs(process.argv, {
  defaults: {
    title: "",
    author: "",
    year: 0,
    edition: "",
    languages: "de,en",
    keep: "en",
    pages: 0,
    offset: 0,
  },
});

const id = args._[0] || args.book;
if (args.help || !id) {
  console.log(`Usage: node scripts/book-init.mjs <book-id> [options]
Options:
  --title <str>       Book title
  --author <str>      Author name
  --year <num>        First publication year
  --edition <str>     Edition string
  --languages <list>  Comma-separated ISO codes (default: de,en)
  --keep <lang>       Language to keep in cleaned text (default: en)
  --pages <num>       Total PDF pages
  --offset <num>      PDF page offset (printed = pdf - offset)`);
  process.exit(args.help ? 0 : 1);
}

if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
  die(`Invalid book id "${id}": use lowercase letters, numbers and hyphens.`);
}

const sourcesDir = path.join(ROOT, "sources", id);
const ocrDir = path.join(sourcesDir, "ocr");
const bookDir = path.join(ROOT, "knowledge", "books", id);
const cleanedDir = path.join(ROOT, "knowledge", "cleaned");

for (const d of [sourcesDir, ocrDir, bookDir, cleanedDir]) {
  fs.mkdirSync(d, { recursive: true });
}

const created = [];

function writeIfMissing(filePath, data) {
  if (fs.existsSync(filePath)) return false;
  fs.writeFileSync(filePath, typeof data === "string" ? data : `${JSON.stringify(data, null, 2)}\n`, "utf8");
  created.push(path.relative(ROOT, filePath));
  return true;
}

const langs = String(args.languages)
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

writeIfMissing(path.join(bookDir, "manifest.json"), {
  id,
  title: args.title || id,
  author: args.author || "",
  year: Number(args.year) || 0,
  edition: args.edition || "",
  languages: langs,
  keep_language: String(args.keep),
  pdf_pages: Number(args.pages) || 0,
  page_map: {
    pdf_offset: Number(args.offset) || 0,
    exceptions: {},
  },
  ocr: {
    tool: "",
    version: "",
    date: "",
  },
  status: {
    book_card: "pending",
    source_quality: "pending",
    ocr: "pending",
    page_map: "pending",
    cleaning: "pending",
    ocr_quality: "pending",
    figures: "pending",
    extraction: "pending",
    verification: "pending",
    skill_integration: "pending",
    benchmark: "pending",
  },
});

writeIfMissing(path.join(bookDir, "errata.json"), []);
writeIfMissing(path.join(bookDir, "figures.json"), []);

writeIfMissing(path.join(sourcesDir, "clean.config.json"), {
  book: id,
  languages: langs,
  keep_language: String(args.keep),
  dehyphenate: true,
  normalize_ligatures: true,
  join_lines: true,
  tag_captions: true,
  running_heads: [],
  filler_patterns: [],
  noise_patterns: [],
  replacements: [],
});

const gitignorePath = path.join(ROOT, ".gitignore");
if (fs.existsSync(gitignorePath)) {
  let gi = fs.readFileSync(gitignorePath, "utf8");
  let changed = false;
  for (const entry of ["sources/", "knowledge/cleaned/"]) {
    if (!gi.split(/\r?\n/).includes(entry)) {
      gi = `${gi.trimEnd()}\n${entry}\n`;
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(gitignorePath, gi, "utf8");
    created.push(".gitignore (updated)");
  }
}

printJson({
  id,
  sourcesDir: path.relative(ROOT, sourcesDir),
  bookDir: path.relative(ROOT, bookDir),
  created,
});
