# Adding a book to the skills

How a classic design book goes from a scanned PDF to knowledge packs, scripts and skills, and how we prove that it improved the results. The first book (Müller-Brockmann, *Grid Systems*) went through this by hand; this plan makes it repeatable.

Candidate books, in order of priority:

| Id | Book | Adds | Notes |
|---|---|---|---|
| `ruder-typography` | Emil Ruder, *Typographie / Typography: A Manual of Design* (1967) | rhythm, contrast, form and counterform, white space | Trilingual (DE/EN/FR) |
| `gerstner-programmes` | Karl Gerstner, *Designing Programmes* (1964) | design as rules and parameters, variants | Check the edition's languages |
| `hofmann-manual` | Armin Hofmann, *Graphic Design Manual* (1965) | point, line, contrast, letter and sign, image composition | Mostly figures |
| `mb-design-problems` | Josef Müller-Brockmann, *The Graphic Artist and His Design Problems* (1961) | posters, process, construction | Multilingual edition |
| `vignelli-canon` | Massimo Vignelli, *The Vignelli Canon* (2010) | compact modernist rules | Free PDF with a text layer |

## Principles

- **Raw material stays local.** PDFs, OCR output, cleaned full text and scans are copyrighted. They live in git-ignored folders. Git holds only our own work: rules, numbers, paraphrases, short quotes (one or two sentences) and figure descriptions.
- **Every rule points to a page.** A rule without a page anchor is not knowledge, it is an opinion.
- **Numbers are code.** Measurements, scales, grids and palettes go into JSON and are covered by tests, not only described in prose.
- **The benchmark decides.** A book is "added" when an evaluation round shows it improved the output without regressions (see `bench/web/`).

## Layout

```
sources/<book-id>/              # git-ignored, local only
  source.pdf
  ocr/raw.md                    # OCR output with <!-- page N --> markers
  ocr/images/                   # figures extracted by the OCR tool
  pages/                        # optional 300 dpi page renders for checking and vision OCR
  clean.config.json             # per-book cleaning rules (languages, filler, running heads)
knowledge/cleaned/<book-id>-en.md   # git-ignored, cleaned English text
knowledge/books/<book-id>/      # committed
  manifest.json                 # book card, page map, OCR tool, status
  errata.json                   # untrusted OCR values and their corrections
  figures.json                  # figure inventory with our own descriptions
knowledge/packs/<book-id>-<topic>.md   # committed rule packs
knowledge/<book-id>.json        # committed numbers (or merged into formulas.json with a source)
```

`.gitignore` gets `sources/` and `knowledge/cleaned/`. The existing `grid_system/` folder becomes `sources/mb-grid-systems/` once the tooling is generalised.

## Pipeline

Each stage has an output and a "done when" check. Record the progress in `manifest.json` (`status` per stage).

### 0. Book card

Create `knowledge/books/<id>/manifest.json`:

```json
{
  "id": "ruder-typography",
  "title": "Typographie / Typography: A Manual of Design",
  "author": "Emil Ruder",
  "year": 1967,
  "edition": "Niggli, 3rd edition 1977",
  "languages": ["de", "en", "fr"],
  "keep_language": "en",
  "pdf_pages": 275,
  "page_map": { "pdf_offset": 1, "exceptions": {} },
  "ocr": { "tool": "", "version": "", "date": "" },
  "status": {}
}
```

Done when: languages, edition and page count are known.

### 1. Source quality

- Check whether the PDF already has a text layer: `pdffonts source.pdf` (no fonts means images only), `pdftotext -f 10 -l 10 source.pdf -`.
- Check the scan resolution: `pdfimages -list source.pdf | head`. Below ~300 dpi the OCR of small type (captions, tables) will be unreliable.
- Render pages for checking: `pdftoppm -r 300 -png source.pdf sources/<id>/pages/p`.

Done when: we know whether OCR is needed and the scans are good enough. Otherwise, find a better scan first.

### 2. OCR

Pick the tool by book type:

| Book type | Tool |
|---|---|
| Text-heavy, simple layout | `ocrmypdf --language eng+deu+fra` (Tesseract), then `pdftotext -layout` per page |
| Mixed text, figures, tables (most design books) | A layout-aware converter (e.g. Marker, MinerU, Docling, Unlimited-OCR-2) that writes Markdown and extracts images |
| Figure-dominated pages, unusual layouts | Vision-model OCR per rendered page, with a fixed prompt that asks for text in reading order and a list of figures |

The output must have:
- a `<!-- page N -->` marker before every PDF page (the cleaner and the page anchors depend on it);
- image references for figures (`![](images/...)`), so captions can be linked to figures;
- all languages of the edition. Language filtering happens later, not in the OCR.

Write the tool and version into `manifest.json`.

Done when: every PDF page has a marker and 10 random pages read correctly next to the scan.

### 3. Page map

The packs cite "scan p.N" (the PDF page). Printed page numbers differ. Record the offset (`printed = pdf - offset`) and exceptions (plates, unnumbered pages) in `page_map`, so that a rule can be checked in either the PDF or a printed copy.

Done when: three spot checks (start, middle, end) match.

### 4. Cleaning

Run `node scripts/ocr-clean-extract.mjs --book <id>`, which reads `sources/<id>/clean.config.json` and `knowledge/books/<id>/errata.json`:

- language profiles for `de`, `en`, `fr` (marker words and accented letters), and `keep_language` from the manifest. For trilingual books, drop both other languages;
- de-hyphenation of line-end breaks (`typo-\ngraphy` → `typography`), ligature normalisation (`ﬁ`, `ﬂ`), and joining of broken lines inside a paragraph;
- removal of running heads and folios (patterns in `clean.config.json`);
- caption detection (short blocks next to an image reference), kept and tagged as `Caption:`;
- the stats comment and an untrusted-values section.

Output: `knowledge/cleaned/<id>-en.md` (local).

Done when: the stats look plausible (e.g. for a trilingual book, dropped blocks ≈ 2 × kept blocks), and no page with real content is empty.

### 5. OCR quality check

OCR errors in numbers are the dangerous ones: a wrong point size or millimetre value becomes a wrong rule.

- Compare 10 random pages with the scan. Fix systematic errors (e.g. `l` ↔ `1`, `O` ↔ `0`, missing `½`) by rules in `clean.config.json`.
- Check every number that will become knowledge (sizes, leading, mm, ratios, cicero/Didot) against the scan. Record wrong OCR values in `errata.json` (`{ page, pattern, correct, note }`).
- Check units: Didot vs PostScript points, cicero vs pica.

Done when: every number used later has been checked against the scan.

### 6. Figures

For visual books (Ruder, Hofmann, Gerstner, Müller-Brockmann's posters) the knowledge is in the figures as much as the text.

- Inventory: `knowledge/books/<id>/figures.json` (`node scripts/figures-inventory.mjs <id>`) with `{ id, page, caption, kind: "exercise" | "poster" | "diagram" | "specimen", subject, description }`.
- For every figure that teaches something, write our own description: what the composition is (grid, proportions, position of the title, contrast, palette, what breaks the grid).
- The images stay local. The description is our own work and goes into git.

Done when: every figure referenced by a rule has a description.

### 7. Knowledge extraction

Turn the cleaned text and the figure descriptions into four kinds of output:

1. **Rule packs** (`knowledge/packs/<id>-<topic>.md`), one topic per pack, about 100–200 lines. Use the existing packs as the model:
   ```markdown
   # Pack: <topic>

   Source: <book>, "<chapter>", scan p.N–M.

   ## <rule group>
   - **Rule (imperative).** Why, in one sentence. Numbers if any. (scan p.N)
   ```
2. **Numbers** (`knowledge/<id>.json` or a section in `formulas.json` with `source`): scales, ratios, grids, palettes, with the page for each value.
3. **Patterns and archetypes** (e.g. poster compositions): JSON with a name, when to use it, grid, placements, palette, the allowed grid breaks, and the figures or posters it comes from.
4. **Glossary terms** in `knowledge/glossary.md`, with the source book.

Conflicts between books (e.g. Ruder's and Müller-Brockmann's leading rules) go into `knowledge/conflicts.md`, with the decision and the context where each rule applies.

Done when: every chapter that matters for posters or web is covered, and every rule has a page anchor.

### 8. Knowledge check

- **Second reading.** A fresh agent takes each rule, opens the cited page in the cleaned text or the scan, and marks it `confirmed`, `wrong` or `overstated`. Fix or delete the ones that are not confirmed.
- **Tests.** Numeric knowledge gets `node:test` cases.
- **Pack lint** (`scripts/test/packs.test.mjs`): every rule line in new book packs has `scan p.`, no quote is longer than two sentences, and every referenced figure exists in `figures.json`.

Done when: second reading, tests and lint all pass.

### 9. Skill integration

- Decide whether to extend an existing skill or create a new one. A new skill should give agents a new kind of task, not just more rules.
- Skills stay in English and short (well under 500 lines in `SKILL.md`). They point to packs and JSON instead of copying them.
- Anything deterministic becomes a script or a library function (a generator, a scale, an audit rule), not prose.
- Add the new rules to the audit (`scripts/lib/audit.mjs`) where they can be measured.
- `npm test`, then `npm run install-skills`.

Done when: the skill loads, its examples run, and the tests pass.

### 10. Benchmark

- Run an evaluation round before the change (baseline) and after it, with the same model and the same briefs (`bench/web/`).
- Accept the book when the scores improve without new failure patterns. Write the result into `manifest.json` (`impact`).

### 11. Commit

In git: `manifest.json`, `errata.json`, `figures.json`, packs, JSON, scripts, tests, skills, benchmark rounds (reports, notes, PNGs of our own designs).
Never in git: `sources/`, `knowledge/cleaned/`, page renders, figure images from the book.

Before committing, check: `git status --short | rg "sources/|cleaned/|\.pdf$"` must be empty.

## Tooling

| Tool | Purpose |
|---|---|
| `scripts/book-init.mjs <id>` | Creates the folders, `manifest.json`, `clean.config.json`, `errata.json`, `figures.json` and the `.gitignore` entries |
| `scripts/ocr-clean-extract.mjs --book <id>` | Generalised cleaner (languages DE/EN/FR, de-hyphenation, running heads, captions, errata) |
| `scripts/figures-inventory.mjs <id>` | Lists the image references per page from `ocr/raw.md` into a `figures.json` skeleton |
| `scripts/test/packs.test.mjs` | Pack lint: page anchors, quote length, figure references |
