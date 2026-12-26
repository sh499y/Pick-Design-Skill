#!/usr/bin/env node
/**
 * Build or merge a figures.json inventory from `sources/<id>/ocr/raw.md` (and cleaned captions).
 *
 *   node scripts/figures-inventory.mjs <book-id> [--write] [--only-referenced]
 *
 * Preserves existing hand-written descriptions/kinds/subjects when re-run.
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, parseArgs, die, printJson } from "./lib/cli.mjs";

const args = parseArgs(process.argv, { defaults: { write: false } });
const id = args._[0] || args.book;

if (args.help || !id) {
  console.log(`Usage: node scripts/figures-inventory.mjs <book-id> [--write]
Scans sources/<id>/ocr/raw.md (and knowledge/cleaned/<id>-en.md if present) for image blocks,
merges with existing knowledge/books/<id>/figures.json without overwriting descriptions.`);
  process.exit(args.help ? 0 : 1);
}

const rawPath = path.join(ROOT, "sources", id, "ocr", "raw.md");
const cleanPath = path.join(ROOT, "knowledge", "cleaned", `${id}-en.md`);
const figuresPath = path.join(ROOT, "knowledge", "books", id, "figures.json");

if (!fs.existsSync(rawPath)) die(`Missing raw OCR markdown: ${rawPath}`);

const existing = fs.existsSync(figuresPath)
  ? JSON.parse(fs.readFileSync(figuresPath, "utf8"))
  : [];
const byId = new Map(existing.map((f) => [f.id, f]));

const captionsByPage = new Map();
if (fs.existsSync(cleanPath)) {
  const cleanMd = fs.readFileSync(cleanPath, "utf8");
  const parts = cleanMd.split(/<!--\s*page\s+(\d+)\s*-->/i);
  for (let i = 1; i < parts.length; i += 2) {
    const p = Number(parts[i]);
    const body = parts[i + 1] || "";
    const caps = [];
    for (const block of body.split(/\n{2,}/)) {
      const t = block.trim();
      if (/^Caption:\s*/i.test(t)) caps.push(t.replace(/^Caption:\s*/i, "").trim());
    }
    if (caps.length) captionsByPage.set(p, caps);
  }
}

const rawMd = fs.readFileSync(rawPath, "utf8");
const parts = rawMd.split(/<!--\s*page\s+(\d+)\s*-->/i);
const discovered = [];

for (let i = 1; i < parts.length; i += 2) {
  const page = Number(parts[i]);
  const body = parts[i + 1] || "";
  const imgRe = /!\[([^\]]*)\]\(([^)]+)\)/g;
  let m;
  let idx = 0;
  while ((m = imgRe.exec(body)) !== null) {
    const file = m[2];
    const figId = `p${String(page).padStart(3, "0")}-${idx}`;
    idx++;
    const prev = byId.get(figId);
    const pageCaps = captionsByPage.get(page) || [];
    discovered.push({
      id: figId,
      page,
      file: path.basename(file),
      full_page_fallback: /_full\./.test(file),
      caption: prev?.caption || pageCaps[idx - 1] || pageCaps[0] || "",
      kind: prev?.kind || "exercise",
      subject: prev?.subject || "",
      description: prev?.description || "",
    });
    byId.delete(figId);
  }
}

// Preserve any manual figure entries (e.g. semantic ids like "fig-p055-print-cover")
for (const leftover of byId.values()) {
  discovered.push(leftover);
}

discovered.sort((a, b) => a.page - b.page || String(a.id).localeCompare(String(b.id)));

if (args.write) {
  fs.mkdirSync(path.dirname(figuresPath), { recursive: true });
  fs.writeFileSync(figuresPath, `${JSON.stringify(discovered, null, 2)}\n`, "utf8");
}

printJson({
  book: id,
  totalFigures: discovered.length,
  describedFigures: discovered.filter((f) => f.description && f.description.trim().length > 0).length,
  wrote: Boolean(args.write),
  figuresPath: path.relative(ROOT, figuresPath),
});
