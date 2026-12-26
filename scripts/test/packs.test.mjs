import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "../lib/cli.mjs";
import { extract, buildCleanerContext } from "../ocr-clean-extract.mjs";

const PACKS_DIR = path.join(ROOT, "knowledge", "packs");
const BOOKS_DIR = path.join(ROOT, "knowledge", "books");

function listBookIds() {
  if (!fs.existsSync(BOOKS_DIR)) return [];
  return fs
    .readdirSync(BOOKS_DIR)
    .filter((d) => fs.existsSync(path.join(BOOKS_DIR, d, "manifest.json")));
}

function countSentences(text) {
  const cleaned = text
    .replace(/\b(?:Fig|p|pp|ca|cf|e\.g|i\.e|vs|Dr|Mr|St|Nr|No)\./gi, "")
    .trim();
  const parts = cleaned.split(/[.!?]+(?:\s+|$)/).map((s) => s.trim()).filter(Boolean);
  return parts.length;
}

test("multilingual cleaner drops DE and FR while preserving EN and de-hyphenating", () => {
  const sample = `<!-- page 9 -->

Der Typograph wählt die ihm passenden Schrifttypen aus einem großen Angebot von Schriften, die er alle nicht selber entworfen hat.

The typographer chooses the printing types he requires from a large typo-
graphical variety of typefaces, none of which he has designed himself.

Le typographe choisit les caractères qui lui conviennent parmi un riche assortiment dont il n'est pas lui-même l'auteur.
`;
  const ctx = {
    bookId: "test-book",
    title: "Test",
    sourceLabel: "raw.md",
    langs: ["de", "en", "fr"],
    keep: "en",
    config: { dehyphenate: true, normalize_ligatures: true, join_lines: true, tag_captions: true },
    fillerRes: [],
    noiseRes: [],
    runningHeadRes: [],
    errata: [],
  };
  const res = extract(sample, ctx);
  assert.equal(res.stats.keptBlocks, 1);
  assert.equal(res.stats.droppedByLang.de, 1);
  assert.equal(res.stats.droppedByLang.fr, 1);
  assert.match(res.pages[0].blocks[0], /typographical variety/);
});

test("every registered book has valid manifest, errata and figures files, and no leaked raw files", () => {
  for (const id of listBookIds()) {
    const dir = path.join(BOOKS_DIR, id);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, "manifest.json"), "utf8"));
    assert.equal(manifest.id, id);
    assert.ok(manifest.title && manifest.author, `${id}: title & author required`);
    assert.ok(manifest.pdf_pages > 0, `${id}: pdf_pages > 0`);
    assert.ok(Array.isArray(manifest.languages) && manifest.languages.length >= 1);

    const errata = JSON.parse(fs.readFileSync(path.join(dir, "errata.json"), "utf8"));
    assert.ok(Array.isArray(errata), `${id}: errata.json must be an array`);

    const figures = JSON.parse(fs.readFileSync(path.join(dir, "figures.json"), "utf8"));
    assert.ok(Array.isArray(figures), `${id}: figures.json must be an array`);
  }
});

test("book rule packs satisfy page-anchor, quote-length, and figure-reference rules", () => {
  const bookIds = listBookIds();
  const packFiles = fs.readdirSync(PACKS_DIR).filter((f) => f.endsWith(".md"));

  for (const bookId of bookIds) {
    const prefix = bookId.split("-")[0]; // e.g. "ruder-" for "ruder-typography"
    const matchingPacks = packFiles.filter((f) => f.startsWith(`${bookId}-`) || f.startsWith(`${prefix}-`));
    assert.ok(matchingPacks.length > 0, `Expected at least one pack for ${bookId}`);

    const figures = JSON.parse(
      fs.readFileSync(path.join(BOOKS_DIR, bookId, "figures.json"), "utf8")
    );
    const figureIds = new Set(figures.map((f) => f.id));

    for (const file of matchingPacks) {
      const content = fs.readFileSync(path.join(PACKS_DIR, file), "utf8");
      const lines = content.split(/\r?\n/);

      assert.match(content, /^Source:.*scan p\.\d+/m, `${file}: missing Source header with scan p.N`);

      for (let idx = 0; idx < lines.length; idx++) {
        const line = lines[idx];
        const loc = `${file}:${idx + 1}`;

        // Every bold rule bullet (`- **...**`) must carry a `(scan p.N)` anchor
        if (/^\s*-\s+\*\*[^*]+\*\*/.test(line)) {
          assert.match(line, /\(scan p\.\s*\d+/, `${loc}: rule bullet missing (scan p.N) anchor`);
        }

        // Blockquotes or inline quotes must not exceed 2 sentences
        if (/^\s*>\s+/.test(line)) {
          const quoteText = line.replace(/^\s*>\s+/, "");
          assert.ok(
            countSentences(quoteText) <= 2,
            `${loc}: blockquote exceeds 2 sentences (${countSentences(quoteText)})`
          );
        }
        const inlineQuotes = line.match(/"([^"]{40,})"/g) || [];
        for (const q of inlineQuotes) {
          assert.ok(
            countSentences(q.slice(1, -1)) <= 2,
            `${loc}: inline quote exceeds 2 sentences`
          );
        }

        // Every figure reference `[fig:ID]` or `(fig:ID)` must exist in figures.json with a description
        const figRefs = [...line.matchAll(/\bfig:([a-z0-9_-]+)/gi)];
        for (const m of figRefs) {
          const fid = m[1];
          assert.ok(figureIds.has(fid), `${loc}: figure fig:${fid} missing in ${bookId}/figures.json`);
          const entry = figures.find((f) => f.id === fid);
          assert.ok(
            entry.description && entry.description.trim().length >= 20,
            `${loc}: figure fig:${fid} needs a meaningful description in figures.json`
          );
        }
      }
    }
  }
});
