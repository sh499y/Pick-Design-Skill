#!/usr/bin/env node
/**
 * Extract single-language prose (default English) from multilingual OCR markdown.
 *
 * Usage:
 *   node scripts/ocr-clean-extract.mjs                           # legacy Grid Systems defaults
 *   node scripts/ocr-clean-extract.mjs --book ruder-typography   # book-driven pipeline
 *   node scripts/ocr-clean-extract.mjs [--in raw.md] [--out clean.md] [--json]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const DEFAULT_IN = path.join(ROOT, "grid_system", "book.md");
const DEFAULT_OUT = path.join(ROOT, "knowledge", "cleaned", "book-en.md");

const LEGACY_FILLER_FRAGMENTS = [
  /Wer sich der F[uü]lle von Druck/i,
  /Werfen wir einen (Blick|Rückblick)/i,
  /Anteil der reinen Typograph/i,
  /Druckerzeugnissen aller Art/i,
  /ausgesprochen sekundärer Bedeutung/i,
];

const LEGACY_ERRATA = [
  {
    id: "a3-dimensions",
    pattern: "A3\\s*=\\s*297\\s*[×x]\\s*840",
    flags: "i",
    note: "OCR lists A3 as 297×840; correct DIN A3 is 297×420 mm",
  },
  {
    id: "cicero-61-points",
    pattern: "1\\s*cicer?o[^.]*61\\s*points",
    flags: "i",
    note: "English OCR may say 1 cicero = 61 points; correct is 12 points",
  },
  {
    id: "a0-1180",
    pattern: "841\\s*[×x]\\s*1180",
    flags: "",
    note: "German OCR A0 841×1180; prefer 841×1189 mm",
  },
];

export const LANG_PROFILES = {
  de: {
    markers: [
      /\bder\b/i, /\bdie\b/i, /\bdas\b/i, /\bund\b/i, /\bfür\b/i, /\bwird\b/i,
      /\bsind\b/i, /\bnicht\b/i, /\bmit\b/i, /\bauf\b/i, /\bein\b/i, /\beine\b/i,
      /\beiner\b/i, /\beines\b/i, /\beinem\b/i, /\beinen\b/i, /\boder\b/i, /\bauch\b/i,
      /\bden\b/i, /\bdem\b/i, /\bdes\b/i, /\bzu\b/i, /\bim\b/i, /\bist\b/i,
      /\bvon\b/i, /\bnach\b/i, /\bbei\b/i, /\bsich\b/i, /\bkönnen\b/i, /\bmüssen\b/i,
      /\bwerden\b/i, /\bdurch\b/i, /\büber\b/i, /\bunter\b/i, /\baber\b/i, /\bwenn\b/i,
      /\bdaß\b/i, /\bdass\b/i, /\bwie\b/i, /\bals\b/i, /\bnur\b/i, /\bnoch\b/i,
      /\bGestalter\b/, /\bRaster\b/, /\bSchrift\b/, /\bZeile\b/, /\bSpalte\b/,
      /\bDurchschuss\b/, /\bSatzspiegel\b/, /\bTypographie\b/, /\bBuchdruck\b/,
      /\bSeite\b/, /\bBeispiel\b/, /\bOben\b/, /\bUnten\b/, /\bLinks\b/, /\bRechts\b/,
    ],
    accents: /[äöüÄÖÜß]/g,
    accentWeight: 2,
    accentCap: 10,
  },
  en: {
    markers: [
      /\bthe\b/i, /\band\b/i, /\bof\b/i, /\bto\b/i, /\ba\b/i, /\bin\b/i,
      /\bis\b/i, /\bfor\b/i, /\bwith\b/i, /\bthat\b/i, /\bas\b/i, /\bbe\b/i,
      /\bon\b/i, /\bare\b/i, /\bby\b/i, /\bfrom\b/i, /\bthis\b/i, /\bwhich\b/i,
      /\bor\b/i, /\bit\b/i, /\bits\b/i, /\bnot\b/i, /\bbut\b/i, /\bhave\b/i,
      /\bhas\b/i, /\bcan\b/i, /\bmust\b/i, /\bwill\b/i, /\binto\b/i, /\bthan\b/i,
      /\btheir\b/i, /\bthere\b/i, /\bwhen\b/i, /\bmore\b/i, /\bonly\b/i, /\balso\b/i,
      /\bgrid\b/i, /\btype\b/i, /\btypeface\b/i, /\btypography\b/i, /\btypographer\b/i,
      /\bcolumn\b/i, /\bleading\b/i, /\bmargin\b/i, /\bdesigner\b/i, /\bprinting\b/,
      /\bletter\b/i, /\bline\b/i, /\bspace\b/i, /\bwhite\b/i, /\bblack\b/i,
      /\bleft\b/i, /\bright\b/i, /\babove\b/i, /\bbelow\b/i, /\bopposite\b/i,
    ],
    accents: null,
    accentWeight: 0,
    accentCap: 0,
  },
  fr: {
    markers: [
      /\ble\b/i, /\bla\b/i, /\bles\b/i, /\bde\b/i, /\bdes\b/i, /\bdu\b/i,
      /\bet\b/i, /\best\b/i, /\bsont\b/i, /\bdans\b/i, /\bpour\b/i, /\bpar\b/i,
      /\bsur\b/i, /\bavec\b/i, /\bune\b/i, /\bun\b/i, /\bque\b/i, /\bqui\b/i,
      /\bne\b/i, /\bpas\b/i, /\bplus\b/i, /\bmais\b/i, /\bou\b/i, /\baux\b/i,
      /\bau\b/i, /\bce\b/i, /\bcette\b/i, /\bces\b/i, /\bson\b/i, /\bsa\b/i,
      /\bses\b/i, /\bleur\b/i, /\bcomme\b/i, /\bsans\b/i, /\bsous\b/i, /\bentre\b/i,
      /\bêtre\b/i, /\bpeut\b/i, /\bdoit\b/i, /\btout\b/i, /\btoute\b/i, /\bmême\b/i,
      /\bd'un\b/i, /\bd'une\b/i, /\bl'on\b/i, /\bl'écriture\b/i, /\bl'imprimerie\b/i,
      /\bqu'il\b/i, /\bn'est\b/i, /\bs'il\b/i, /\bc'est\b/i,
      /\btypographie\b/i, /\btypographe\b/i, /\bcaractères\b/i, /\bligne\b/i,
      /\bpage\b/i, /\bgauche\b/i, /\bdroite\b/i, /\bci-dessus\b/i, /\bci-contre\b/i,
    ],
    accents: /[éèêëàâùûîïôœçÉÈÊËÀÂÙÛÎÏÔŒÇ]/g,
    accentWeight: 2,
    accentCap: 10,
  },
};

function parseArgs(argv) {
  const out = { book: null, in: null, out: null, json: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--book") out.book = argv[++i];
    else if (a === "--in") out.in = path.resolve(argv[++i]);
    else if (a === "--out") out.out = path.resolve(argv[++i]);
    else if (a === "--json") out.json = true;
    else if (a === "--help" || a === "-h") {
      console.log(`Usage: node scripts/ocr-clean-extract.mjs [--book <id>] [--in raw.md] [--out clean.md] [--json]
Keeps prose in the target language (default English), drops other languages and looping OCR filler.
Preserves <!-- page N --> anchors, tags figure captions, and flags untrusted numeric OCR.`);
      process.exit(0);
    }
  }
  return out;
}

const LIGATURES = [
  [/ﬁ/g, "fi"],
  [/ﬂ/g, "fl"],
  [/ﬀ/g, "ff"],
  [/ﬃ/g, "ffi"],
  [/ﬄ/g, "ffl"],
  [/ﬅ/g, "st"],
];

export function normalizeText(text, config = {}) {
  let t = text;
  if (config.normalize_ligatures !== false) {
    for (const [re, rep] of LIGATURES) t = t.replace(re, rep);
  }
  if (config.dehyphenate !== false) {
    // Join word-break hyphens across newlines when continuation starts lowercase
    t = t.replace(/([A-Za-zÀ-ÿ])-\n\s*([a-zà-ÿ])/g, "$1$2");
  }
  if (Array.isArray(config.replacements)) {
    for (const r of config.replacements) {
      const re = new RegExp(r.pattern, r.flags ?? "g");
      t = t.replace(re, r.replacement);
    }
  }
  return t;
}

export function scoreLanguages(text, langs = ["de", "en"]) {
  const scores = {};
  for (const lang of langs) {
    const prof = LANG_PROFILES[lang];
    if (!prof) {
      scores[lang] = 0;
      continue;
    }
    let s = 0;
    for (const re of prof.markers) if (re.test(text)) s++;
    if (prof.accents) {
      const hits = (text.match(prof.accents) || []).length;
      s += Math.min(prof.accentCap, hits * prof.accentWeight);
    }
    scores[lang] = s;
  }
  return scores;
}

function accentRatio(text, re) {
  if (!re) return 0;
  const letters = (text.match(/[A-Za-zÀ-ÿœŒß]/g) || []).length;
  if (letters <= 15) return 0;
  const hits = (text.match(re) || []).length;
  return hits / letters;
}

export function shouldDropForeign(text, langs = ["de", "en"], keep = "en") {
  const scores = scoreLanguages(text, langs);
  const keepScore = scores[keep] ?? 0;
  const others = langs.filter((l) => l !== keep);
  let bestOther = null;
  let bestScore = 0;
  for (const l of others) {
    if ((scores[l] ?? 0) > bestScore) {
      bestScore = scores[l];
      bestOther = l;
    }
  }
  if (keepScore === 0 && bestScore === 0) return null;
  if (bestScore >= keepScore + 2) return bestOther;
  if (bestOther && bestScore >= 2 && keepScore === 0) return bestOther;
  if (bestOther) {
    const prof = LANG_PROFILES[bestOther];
    if (accentRatio(text, prof?.accents) > 0.02 && bestScore >= keepScore) {
      return bestOther;
    }
  }
  return null;
}

function stripHtmlTables(body) {
  return body
    .replace(/<\/?(?:table|tbody|thead|tr)[^>]*>/gi, "\n")
    .replace(/<\/td>\s*<td[^>]*>/gi, " · ")
    .replace(/<\/?td[^>]*>/gi, " ");
}

function isLoopingOcr(text) {
  const t = text.trim();
  // Repeated concatenated token like "ovomaltineovomaltine" or "lucien/elong lucien/elong"
  if (/([a-z]{5,})\1\1/i.test(t)) return true;
  const words = t.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length >= 8) {
    const counts = new Map();
    for (const w of words) counts.set(w, (counts.get(w) ?? 0) + 1);
    const max = Math.max(...counts.values());
    if (max / words.length > 0.55) return true;
  }
  return false;
}

function isNoiseBlock(text, extraNoise = [], runningHeads = []) {
  const t = text.trim();
  if (!t) return true;
  if (/^!\[/.test(t)) return true;
  if (/^<!--\s*(?:OCR|pusta strona)/i.test(t)) return true;
  if (/^<\/?table/i.test(t)) return true;
  if (/^\*?[0-9]+\*?$/.test(t)) return true;
  if (/^#{1,3}\s+[a-z]{1,5}\s*$/i.test(t)) return true;
  if (/^#\s*(GARAMOND|CASLON|BASKERVILLE|BODONI|CLARENDON|BERTHOLD|TIMES|HELVETICA|UNIVERS)\b/i.test(t))
    return true;
  if (/abcdefghijklmnopqrstuvwxyz/i.test(t) && t.length < 400) return true;
  if (isLoopingOcr(t)) return true;
  for (const re of runningHeads) if (re.test(t)) return true;
  for (const re of extraNoise) if (re.test(t)) return true;
  return false;
}

const CAPTION_START_RE =
  /^(?:(?:Top|Bottom|Above|Below|Left|Right|Opposite(?:\s+page)?|Centre|Center|Middle|Upper|Lower|Fig\.|Figure)\b|(?:[1-9]|1[0-9])\s+[A-Z])/i;

function isLikelyCaption(text, nearImage) {
  const t = text.trim();
  if (t.length > 420 || t.length < 8) return false;
  if (CAPTION_START_RE.test(t)) return true;
  if (nearImage && t.length <= 220 && !/[.!?]\s+[A-Z]/.test(t)) return true;
  return false;
}

function joinBrokenLines(lines) {
  if (lines.length <= 1) return lines.join("\n");
  const out = [lines[0]];
  for (let i = 1; i < lines.length; i++) {
    const prev = out[out.length - 1];
    const cur = lines[i];
    if (
      /[a-z,;:]$/i.test(prev) &&
      /^[a-z]/.test(cur) &&
      !/^[-*#>]/.test(cur)
    ) {
      out[out.length - 1] = `${prev} ${cur}`;
    } else {
      out.push(cur);
    }
  }
  return out.join("\n");
}

function splitBlocks(pageBody) {
  return stripHtmlTables(pageBody)
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
}

export function buildCleanerContext({ bookId, inPath, outPath } = {}) {
  if (!bookId) {
    return {
      bookId: null,
      title: "Grid Systems",
      sourceLabel: "grid_system/book.md",
      inPath: inPath || DEFAULT_IN,
      outPath: outPath || DEFAULT_OUT,
      langs: ["de", "en"],
      keep: "en",
      config: {
        dehyphenate: false,
        normalize_ligatures: true,
        join_lines: false,
        tag_captions: false,
      },
      fillerRes: LEGACY_FILLER_FRAGMENTS,
      noiseRes: [],
      runningHeadRes: [],
      errata: LEGACY_ERRATA.map((e) => ({
        id: e.id,
        page: null,
        re: new RegExp(e.pattern, e.flags || ""),
        note: e.note,
      })),
    };
  }

  const manifestPath = path.join(ROOT, "knowledge", "books", bookId, "manifest.json");
  const errataPath = path.join(ROOT, "knowledge", "books", bookId, "errata.json");
  const configPath = path.join(ROOT, "sources", bookId, "clean.config.json");

  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
    : { id: bookId, title: bookId, languages: ["de", "en"], keep_language: "en" };
  const config = fs.existsSync(configPath)
    ? JSON.parse(fs.readFileSync(configPath, "utf8"))
    : {};
  const rawErrata = fs.existsSync(errataPath)
    ? JSON.parse(fs.readFileSync(errataPath, "utf8"))
    : [];

  const langs = config.languages || manifest.languages || ["de", "en"];
  const keep = config.keep_language || manifest.keep_language || "en";

  return {
    bookId,
    title: manifest.title || bookId,
    sourceLabel: `sources/${bookId}/ocr/raw.md`,
    inPath: inPath || path.join(ROOT, "sources", bookId, "ocr", "raw.md"),
    outPath: outPath || path.join(ROOT, "knowledge", "cleaned", `${bookId}-${keep}.md`),
    langs,
    keep,
    config,
    fillerRes: (config.filler_patterns || []).map((p) => new RegExp(p, "i")),
    noiseRes: (config.noise_patterns || []).map((p) => new RegExp(p, "i")),
    runningHeadRes: (config.running_heads || []).map((p) => new RegExp(p, "i")),
    errata: rawErrata.map((e, idx) => ({
      id: e.id || `errata-${idx + 1}`,
      page: e.page ?? null,
      re: new RegExp(e.pattern, e.flags ?? "i"),
      note: e.correct ? `${e.note} (correct: ${e.correct})` : e.note,
    })),
  };
}

export function extract(markdown, ctx) {
  const pageRe = /<!--\s*page\s+(\d+)\s*-->/gi;
  const indices = [];
  let match;
  while ((match = pageRe.exec(markdown)) !== null) {
    indices.push({ page: Number(match[1]), index: match.index, end: match.index + match[0].length });
  }

  const allFlags = [];
  const droppedByLang = {};
  for (const l of ctx.langs) if (l !== ctx.keep) droppedByLang[l] = 0;

  const stats = {
    pages: 0,
    nonEmptyPages: 0,
    keptBlocks: 0,
    captions: 0,
    images: 0,
    droppedForeign: 0,
    droppedByLang,
    filler: 0,
    noise: 0,
  };

  const pages = [];
  const isFiller = (t) => ctx.fillerRes.some((re) => re.test(t));

  for (let i = 0; i < indices.length; i++) {
    const pageNum = indices[i].page;
    const start = indices[i].end;
    const end = i + 1 < indices.length ? indices[i + 1].index : markdown.length;
    const rawBody = markdown.slice(start, end);
    const body = normalizeText(rawBody, ctx.config);

    for (const e of ctx.errata) {
      if ((e.page === null || e.page === pageNum) && e.re.test(body)) {
        allFlags.push({ page: pageNum, id: e.id, note: e.note });
      }
    }

    const rawBlocks = splitBlocks(body);
    const hasPageImage = rawBlocks.some((b) => /^!\[/.test(b.trim()));
    const kept = [];
    let prevWasImage = false;

    for (const block of rawBlocks) {
      const trimmed = block.trim();
      if (/^!\[/.test(trimmed)) {
        // Keep figure images; skip full-page fallback dumps tag noise
        kept.push(trimmed);
        stats.images++;
        prevWasImage = true;
        continue;
      }
      if (isNoiseBlock(trimmed, ctx.noiseRes, ctx.runningHeadRes)) {
        stats.noise++;
        continue;
      }
      if (isFiller(trimmed)) {
        stats.filler++;
        continue;
      }
      const foreign = shouldDropForeign(trimmed, ctx.langs, ctx.keep);
      if (foreign) {
        stats.droppedForeign++;
        droppedByLang[foreign] = (droppedByLang[foreign] ?? 0) + 1;
        continue;
      }

      const lines = trimmed.split("\n").map((l) => l.trim()).filter(Boolean);
      const keptLines = lines.filter((l) => {
        if (isFiller(l)) return false;
        if (ctx.runningHeadRes.some((re) => re.test(l))) return false;
        return !shouldDropForeign(l, ctx.langs, ctx.keep);
      });
      if (keptLines.length === 0) {
        stats.droppedForeign++;
        continue;
      }

      let finalBlock = ctx.config.join_lines ? joinBrokenLines(keptLines) : keptLines.join("\n");
      if (ctx.config.tag_captions && !/^Caption:/i.test(finalBlock) && isLikelyCaption(finalBlock, prevWasImage || hasPageImage)) {
        if (CAPTION_START_RE.test(finalBlock) || prevWasImage) {
          finalBlock = `Caption: ${finalBlock}`;
          stats.captions++;
        }
      }
      kept.push(finalBlock);
      prevWasImage = false;
    }

    stats.pages++;
    if (kept.length > 0) stats.nonEmptyPages++;
    stats.keptBlocks += kept.length;
    pages.push({ page: pageNum, blocks: kept });
  }

  return { pages, stats, flags: allFlags };
}

export function toMarkdown(result, ctx) {
  const langSummary = Object.entries(result.stats.droppedByLang)
    .map(([k, v]) => `dropped_${k}=${v}`)
    .join(" ");
  const lines = [
    `# ${ctx.title} — ${ctx.keep.toUpperCase()} extract (OCR-cleaned)`,
    "",
    `_Generated from \`${ctx.sourceLabel}\`. Foreign-language duplicates and looping OCR filler removed._`,
    "",
    `<!-- cleaner stats: pages=${result.stats.pages} nonEmptyPages=${result.stats.nonEmptyPages} keptBlocks=${result.stats.keptBlocks} captions=${result.stats.captions} images=${result.stats.images} droppedForeign=${result.stats.droppedForeign} ${langSummary} filler=${result.stats.filler} noise=${result.stats.noise} -->`,
    "",
  ];

  if (result.flags.length) {
    lines.push("## Untrusted OCR numbers / errata flags");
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
  const ctx = buildCleanerContext({
    bookId: args.book,
    inPath: args.in,
    outPath: args.out,
  });
  if (!fs.existsSync(ctx.inPath)) {
    console.error(`Input OCR file not found: ${ctx.inPath}`);
    process.exit(1);
  }
  const raw = fs.readFileSync(ctx.inPath, "utf8");
  const result = extract(raw, ctx);
  const md = toMarkdown(result, ctx);
  fs.mkdirSync(path.dirname(ctx.outPath), { recursive: true });
  fs.writeFileSync(ctx.outPath, md, "utf8");

  if (args.json) {
    console.log(JSON.stringify({ out: ctx.outPath, stats: result.stats, flags: result.flags }, null, 2));
  } else {
    console.log(`Wrote ${ctx.outPath}`);
    console.log(JSON.stringify(result.stats));
    if (result.flags.length) {
      console.log(`Flags: ${result.flags.length}`);
      for (const f of result.flags) console.log(`  page ${f.page}: ${f.id}`);
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
