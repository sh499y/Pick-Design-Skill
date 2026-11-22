#!/usr/bin/env node
/**
 * Extract English prose from bilingual Müller-Brockmann OCR markdown.
 * Usage: node scripts/ocr-clean-extract.mjs [--in path] [--out path] [--json]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const DEFAULT_IN = path.join(ROOT, "grid_system", "book.md");
const DEFAULT_OUT = path.join(ROOT, "knowledge", "cleaned", "book-en.md");

const FILLER_RE =
  /Wer sich der F[uü]lle von Druck/i;
const FILLER_FRAGMENTS = [
  /Werfen wir einen (Blick|Rückblick)/i,
  /Anteil der reinen Typograph/i,
  /Druckerzeugnissen aller Art/i,
  /ausgesprochen sekundärer Bedeutung/i,
];

const DE_MARKERS = [
  /\bder\b/i,
  /\bdie\b/i,
  /\bdas\b/i,
  /\bund\b/i,
  /\bfür\b/i,
  /\bwird\b/i,
  /\bsind\b/i,
  /\bnicht\b/i,
  /\bmit\b/i,
  /\bauf\b/i,
  /\bein\b/i,
  /\beine\b/i,
  /\boder\b/i,
  /\bauch\b/i,
  /\bden\b/i,
  /\bdem\b/i,
  /\bzu\b/i,
  /\bim\b/i,
  /\bist\b/i,
  /\bvon\b/i,
  /\bnach\b/i,
  /\bbei\b/i,
  /\bsich\b/i,
  /\bwird\b/i,
  /\bkönnen\b/i,
  /\bmüssen\b/i,
  /\bwerden\b/i,
  /\bGestalter\b/,
  /\bRaster\b/,
  /\bSchrift\b/,
  /\bZeile\b/,
  /\bSpalte\b/,
  /\bDurchschuss\b/,
  /\bSatzspiegel\b/,
];

const EN_MARKERS = [
  /\bthe\b/i,
  /\band\b/i,
  /\bof\b/i,
  /\bto\b/i,
  /\ba\b/i,
  /\bin\b/i,
  /\bis\b/i,
  /\bfor\b/i,
  /\bwith\b/i,
  /\bthat\b/i,
  /\bas\b/i,
  /\bbe\b/i,
  /\bon\b/i,
  /\bare\b/i,
  /\bby\b/i,
  /\bfrom\b/i,
  /\bthis\b/i,
  /\bwhich\b/i,
  /\bgrid\b/i,
  /\btype\b/i,
  /\bcolumn\b/i,
  /\bleading\b/i,
  /\bmargin\b/i,
  /\bdesigner\b/i,
];

const UNTRUSTED_PATTERNS = [
  {
    id: "a3-dimensions",
    re: /A3\s*=\s*297\s*[×x]\s*840/i,
    note: "OCR lists A3 as 297×840; correct DIN A3 is 297×420 mm",
  },
  {
    id: "cicero-61-points",
    re: /1\s*cicer?o[^.]*61\s*points/i,
    note: "English OCR may say 1 cicero = 61 points; correct is 12 points",
  },
  {
    id: "a0-1180",
    re: /841\s*[×x]\s*1180/,
    note: "German OCR A0 841×1180; prefer 841×1189 mm",
  },
];

function parseArgs(argv) {
  const out = { in: DEFAULT_IN, out: DEFAULT_OUT, json: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--in") out.in = path.resolve(argv[++i]);
    else if (a === "--out") out.out = path.resolve(argv[++i]);
    else if (a === "--json") out.json = true;
    else if (a === "--help" || a === "-h") {
      console.log(`Usage: node ocr-clean-extract.mjs [--in book.md] [--out book-en.md] [--json]
Keeps English prose, drops German duplicates and looping OCR filler.
Preserves <!-- page N --> anchors. Flags untrusted numeric OCR.`);
      process.exit(0);
    }
  }
  return out;
}

function scoreLanguage(text) {
  let de = 0;
  let en = 0;
  for (const re of DE_MARKERS) if (re.test(text)) de++;
  for (const re of EN_MARKERS) if (re.test(text)) en++;
  // German-specific characters heavily weight DE
  const umlauts = (text.match(/[äöüÄÖÜß]/g) || []).length;
  de += Math.min(8, umlauts);
  return { de, en };
}

function isFiller(text) {
  if (FILLER_RE.test(text)) return true;
  return FILLER_FRAGMENTS.some((re) => re.test(text));
}

function isMostlyGerman(text) {
  const { de, en } = scoreLanguage(text);
  if (de === 0 && en === 0) return false;
  // Prefer English when scores are close but English markers dominate slightly
  if (de >= en + 2) return true;
  if (umlautHeavy(text) && de >= en) return true;
  return false;
}

function umlautHeavy(text) {
  const letters = (text.match(/[A-Za-zÄÖÜäöüß]/g) || []).length;
  const umlauts = (text.match(/[äöüÄÖÜß]/g) || []).length;
  return letters > 20 && umlauts / letters > 0.02;
}

function isNoiseBlock(text) {
  const t = text.trim();
  if (!t) return true;
  if (/^!\[/.test(t)) return true;
  if (/^<!--\s*OCR/.test(t)) return true;
  if (/^<\/?table/i.test(t)) return true;
  if (/^\*?[0-9]+\*?$/.test(t)) return true;
  if (/^#{1,3}\s+[a-z]{1,5}\s*$/i.test(t)) return true;
  // Alphabet specimen dumps
  if (/^#\s*(GARAMOND|CASLON|BASKERVILLE|BODONI|CLARENDON|BERTHOLD|TIMES|HELVETICA|UNIVERS)\b/i.test(t))
    return true;
  if (/^#\s*[a-z]{20,}/i.test(t) && /abcdefghijklmnopqrstuvwxyz/i.test(t)) return true;
  return false;
}

function splitBlocks(pageBody) {
  return pageBody
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
}

function cleanPage(pageNum, body) {
  const kept = [];
  const dropped = { german: 0, filler: 0, noise: 0 };
  const flags = [];

  for (const pattern of UNTRUSTED_PATTERNS) {
    if (pattern.re.test(body)) {
      flags.push({ page: pageNum, id: pattern.id, note: pattern.note });
    }
  }

  for (const block of splitBlocks(body)) {
    if (isNoiseBlock(block)) {
      // Keep image markdown references so agents can find figures
      if (/^!\[/.test(block.trim())) {
        kept.push(block.trim());
      } else {
        dropped.noise++;
      }
      continue;
    }
    if (isFiller(block)) {
      dropped.filler++;
      continue;
    }
    if (isMostlyGerman(block)) {
      dropped.german++;
      continue;
    }
    // Drop bilingual title lines that are mostly DE after EN (keep short EN titles)
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const enLines = lines.filter((l) => !isMostlyGerman(l) && !isFiller(l));
    if (enLines.length === 0) {
      dropped.german++;
      continue;
    }
    kept.push(enLines.join("\n"));
  }

  return { kept, dropped, flags };
}

function extract(markdown) {
  const pageRe = /<!--\s*page\s+(\d+)\s*-->/gi;
  const pages = [];
  let match;
  const indices = [];
  while ((match = pageRe.exec(markdown)) !== null) {
    indices.push({ page: Number(match[1]), index: match.index, end: match.index + match[0].length });
  }

  const allFlags = [];
  const stats = { pages: 0, keptBlocks: 0, german: 0, filler: 0, noise: 0 };

  for (let i = 0; i < indices.length; i++) {
    const start = indices[i].end;
    const end = i + 1 < indices.length ? indices[i + 1].index : markdown.length;
    const body = markdown.slice(start, end);
    const { kept, dropped, flags } = cleanPage(indices[i].page, body);
    stats.pages++;
    stats.keptBlocks += kept.length;
    stats.german += dropped.german;
    stats.filler += dropped.filler;
    stats.noise += dropped.noise;
    allFlags.push(...flags);
    pages.push({
      page: indices[i].page,
      blocks: kept,
    });
  }

  return { pages, stats, flags: allFlags };
}

function toMarkdown(result) {
  const lines = [
    "# Grid Systems — English extract (OCR-cleaned)",
    "",
    "_Generated from `grid_system/book.md`. German duplicates and looping filler removed._",
    "",
    `<!-- cleaner stats: pages=${result.stats.pages} keptBlocks=${result.stats.keptBlocks} droppedGerman=${result.stats.german} filler=${result.stats.filler} noise=${result.stats.noise} -->`,
    "",
  ];

  if (result.flags.length) {
    lines.push("## Untrusted OCR numbers");
    lines.push("");
    for (const f of result.flags) {
      lines.push(`- Page ${f.page}: **${f.id}** — ${f.note}`);
    }
    lines.push("");
  }

  for (const p of result.pages) {
    if (p.blocks.length === 0) continue;
    lines.push(`<!-- page ${p.page} -->`);
    lines.push("");
    for (const b of p.blocks) {
      lines.push(b);
      lines.push("");
    }
  }
  return lines.join("\n");
}

function main() {
  const args = parseArgs(process.argv);
  const raw = fs.readFileSync(args.in, "utf8");
  const result = extract(raw);
  const md = toMarkdown(result);
  fs.mkdirSync(path.dirname(args.out), { recursive: true });
  fs.writeFileSync(args.out, md, "utf8");

  if (args.json) {
    console.log(JSON.stringify({ out: args.out, stats: result.stats, flags: result.flags }, null, 2));
  } else {
    console.log(`Wrote ${args.out}`);
    console.log(JSON.stringify(result.stats));
    if (result.flags.length) {
      console.log(`Flags: ${result.flags.length}`);
      for (const f of result.flags) console.log(`  page ${f.page}: ${f.id}`);
    }
  }
}

main();
