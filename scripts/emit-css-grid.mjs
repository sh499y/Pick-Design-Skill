#!/usr/bin/env node
/**
 * Emit CSS (and optional SVG overlay) from grid JSON or book presets.
 *
 * Usage:
 *   node emit-css-grid.mjs --list
 *   node emit-css-grid.mjs --preset 8|8-caption-1|8-caption-3|16|18|20|32|6 [--unit rem|px|mm] [--svg] [--json]
 *   node emit-css-grid.mjs --from-json grid.json [--svg]
 */
import fs from "node:fs";
import path from "node:path";
import { parseArgs, num, die, ROOT } from "./lib/cli.mjs";

const PRESETS_PATH = path.join(ROOT, "knowledge", "grid-presets.json");

function help() {
  console.log(`Usage:
  node emit-css-grid.mjs --list
  node emit-css-grid.mjs --preset <id> [--unit rem|px|mm] [--svg] [--json]
  node emit-css-grid.mjs --from-json <file> [--svg]

Book presets (A4 modular grids from Müller-Brockmann):
  8, 8-caption-1, 8-caption-3, 16, 18, 20, 32, 6

Emits CSS Grid rules with span helpers matching book field combinations.
--svg appends an overlay after a --- separator.
--json prints the computed model instead of CSS.`);
}

function loadPresets() {
  return JSON.parse(fs.readFileSync(PRESETS_PATH, "utf8"));
}

function toPoints(measure, units) {
  return measure.cicero * units.points_per_cicero + measure.points;
}

function ptToUnit(pt, unit, units) {
  const mm = pt * units.point_mm;
  if (unit === "mm") return mm;
  if (unit === "px") return (mm * 96) / 25.4;
  return (mm * 96) / 25.4 / 16; // rem @ 16px root
}

function mmToUnit(mm, unit) {
  if (unit === "mm") return mm;
  if (unit === "px") return (mm * 96) / 25.4;
  return (mm * 96) / 25.4 / 16;
}

function fmt(n, unit) {
  const v = Number(n);
  if (unit === "mm") return `${Math.round(v * 100) / 100}mm`;
  if (unit === "px") return `${Math.round(v * 10) / 10}px`;
  return `${Math.round(v * 1000) / 1000}rem`;
}

function presetModel(presetId, unit) {
  const catalog = loadPresets();
  const preset = catalog.presets[String(presetId)];
  if (!preset) {
    die(
      `Unknown preset "${presetId}". Use --list. Known: ${Object.keys(catalog.presets).join(", ")}`
    );
  }
  const units = catalog.units;
  const pageWmm = catalog.page.width_mm;
  const pageHmm = catalog.page.height_mm;

  const colPt = toPoints(preset.column_width, units);
  const colGapPt = toPoints(preset.column_gutter, units);
  let rowPt = toPoints(preset.row_height, units);
  let rowGapPt = toPoints(preset.row_gutter, units);

  // Caption variants: deepen row gutter by N caption line modules
  const captionLines = preset.caption_lines || 0;
  const captionModulePt = preset.caption_module_pt || 12;
  if (captionLines > 0) {
    rowGapPt = Math.max(rowGapPt, captionLines * captionModulePt);
  }

  const typeWpt =
    preset.columns * colPt + Math.max(0, preset.columns - 1) * colGapPt;
  const typeHpt =
    preset.rows * rowPt + Math.max(0, preset.rows - 1) * rowGapPt;

  const typeWmm = typeWpt * units.point_mm;
  const typeHmm = typeHpt * units.point_mm;

  // Asymmetric margins: leftover space; prefer deeper foot, slightly wider outer (right on left-page assumption flipped for web → more bottom/right)
  const remainW = Math.max(0, pageWmm - typeWmm);
  const remainH = Math.max(0, pageHmm - typeHmm);
  const marginLeftMm = remainW * 0.4;
  const marginRightMm = remainW * 0.6;
  const marginTopMm = remainH * 0.38;
  const marginBottomMm = remainH * 0.62;

  const pageW = mmToUnit(pageWmm, unit);
  const pageH = mmToUnit(pageHmm, unit);
  const margins = {
    top: mmToUnit(marginTopMm, unit),
    right: mmToUnit(marginRightMm, unit),
    bottom: mmToUnit(marginBottomMm, unit),
    left: mmToUnit(marginLeftMm, unit),
  };
  const typeArea = {
    x: margins.left,
    y: margins.top,
    width: ptToUnit(typeWpt, unit, units),
    height: ptToUnit(typeHpt, unit, units),
  };

  const lineModulePt = preset.line_module_pt || 12;

  return {
    version: 1,
    unit,
    preset: preset.id,
    name: preset.name,
    use: preset.use,
    bookPages: preset.book_pages,
    derived: Boolean(preset.derived),
    page: { width: pageW, height: pageH, widthMm: pageWmm, heightMm: pageHmm },
    margins,
    typeArea,
    columns: preset.columns,
    fields: preset.rows,
    rows: preset.rows,
    fieldCount: preset.field_count,
    sizeFormats: preset.size_formats ?? preset.field_count,
    measuresPt: {
      column: colPt,
      columnGutter: colGapPt,
      row: rowPt,
      rowGutter: rowGapPt,
      typeAreaWidth: typeWpt,
      typeAreaHeight: typeHpt,
      lineModule: lineModulePt,
    },
    measuresMm: {
      column: colPt * units.point_mm,
      columnGutter: colGapPt * units.point_mm,
      row: rowPt * units.point_mm,
      rowGutter: rowGapPt * units.point_mm,
    },
    lineHeight: ptToUnit(lineModulePt, unit, units),
    gutterLines: preset.gutter_lines ?? null,
    linesPerField: preset.lines_per_field ?? null,
    captionLines,
    tracks: {
      column: ptToUnit(colPt, unit, units),
      row: ptToUnit(rowPt, unit, units),
      columnGap: ptToUnit(colGapPt, unit, units),
      rowGap: ptToUnit(rowGapPt, unit, units),
    },
    spanExamples: preset.span_examples || [],
    typography: preset.typography_book_self || null,
    note: preset.note || null,
  };
}

function spanHelpers(columns, rows) {
  const colSpans = [];
  const rowSpans = [];
  for (let n = 2; n <= columns; n++) {
    colSpans.push(`.span-c${n} { grid-column: span ${n}; }`);
  }
  for (let n = 2; n <= rows; n++) {
    rowSpans.push(`.span-r${n} { grid-row: span ${n}; }`);
  }
  // Named book-style size utilities for common combos
  const named = [];
  for (let c = 1; c <= columns; c++) {
    for (let r = 1; r <= rows; r++) {
      if (c === 1 && r === 1) continue;
      if (c * r === 1) continue;
      // Keep helpers for full set on small grids; for 32 limit to edges + squares-ish
      const isEdge = c === columns || r === rows || c === r || (c <= 2 && r <= 2);
      if (columns * rows > 20 && !isEdge && !(c <= 2 || r <= 2)) continue;
      named.push(`.field-${c}x${r} { grid-column: span ${c}; grid-row: span ${r}; }`);
    }
  }
  return { colSpans, rowSpans, named };
}

function emitCss(model) {
  const u = model.unit || "rem";
  const { columns, fields, tracks, margins, page } = model;
  const rows = model.rows || fields;
  const helpers = spanHelpers(columns, rows);
  const header = [
    `/* Müller-Brockmann modular grid`,
    ` * preset: ${model.preset}${model.name ? ` — ${model.name}` : ""}`,
    model.use ? ` * use: ${model.use}` : null,
    model.bookPages ? ` * book pages (scan): ${model.bookPages.join(", ")}` : null,
    model.measuresPt
      ? ` * tracks: col ${model.measuresPt.column}pt / gutter ${model.measuresPt.columnGutter}pt; row ${model.measuresPt.row}pt / gutter ${model.measuresPt.rowGutter}pt`
      : null,
    model.derived ? ` * note: derived proportions (not a dimensioned diagram)` : null,
    ` */`,
  ]
    .filter(Boolean)
    .join("\n");

  return `${header}
:root {
  --page-w: ${fmt(page.width, u)};
  --page-h: ${fmt(page.height, u)};
  --margin-top: ${fmt(margins.top, u)};
  --margin-right: ${fmt(margins.right, u)};
  --margin-bottom: ${fmt(margins.bottom, u)};
  --margin-left: ${fmt(margins.left, u)};
  --grid-columns: ${columns};
  --grid-rows: ${rows};
  --grid-fields: ${model.fieldCount ?? columns * rows};
  --col-track: ${fmt(tracks.column, u)};
  --row-track: ${fmt(tracks.row, u)};
  --col-gap: ${fmt(tracks.columnGap, u)};
  --row-gap: ${fmt(tracks.rowGap, u)};
  --line-module: ${fmt(model.lineHeight, u)};
  --type-area-w: ${fmt(model.typeArea.width, u)};
  --type-area-h: ${fmt(model.typeArea.height, u)};
}

.page {
  width: var(--page-w);
  min-height: var(--page-h);
  box-sizing: border-box;
  padding: var(--margin-top) var(--margin-right) var(--margin-bottom) var(--margin-left);
}

.modular-grid,
.grid-${model.preset} {
  display: grid;
  grid-template-columns: repeat(${columns}, var(--col-track));
  grid-template-rows: repeat(${rows}, var(--row-track));
  column-gap: var(--col-gap);
  row-gap: var(--row-gap);
  width: var(--type-area-w);
  max-width: 100%;
  box-sizing: content-box;
}

.modular-grid > *,
.grid-${model.preset} > * {
  min-width: 0;
  min-height: 0;
}

/* Column / row spans */
${helpers.colSpans.join("\n")}
${helpers.rowSpans.join("\n")}

/* Field size formats (book-style combinations) */
.field-1x1 { grid-column: span 1; grid-row: span 1; }
${helpers.named.join("\n")}
`;
}

function emitSvg(model) {
  const { page, margins, columns, tracks } = model;
  const rows = model.rows || model.fields;
  const x0 = margins.left;
  const y0 = margins.top;
  const lines = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${page.width}" height="${page.height}" viewBox="0 0 ${page.width} ${page.height}">`,
    `<title>Grid preset ${model.preset}</title>`,
    `<rect width="100%" height="100%" fill="#f7f7f5"/>`,
    `<rect x="${x0}" y="${y0}" width="${model.typeArea.width}" height="${model.typeArea.height}" fill="none" stroke="#bbb"/>`,
  ];
  for (let c = 0; c < columns; c++) {
    for (let r = 0; r < rows; r++) {
      const x = x0 + c * (tracks.column + tracks.columnGap);
      const y = y0 + r * (tracks.row + tracks.rowGap);
      lines.push(
        `<rect x="${x}" y="${y}" width="${tracks.column}" height="${tracks.row}" fill="none" stroke="#2a7" stroke-width="0.4"/>`
      );
    }
  }
  lines.push(
    `<text x="${x0}" y="${Math.max(12, y0 - 4)}" font-size="10" fill="#444">${model.preset}: ${columns}×${rows} = ${model.fieldCount} fields</text>`
  );
  lines.push(`</svg>`);
  return lines.join("\n");
}

function listPresets() {
  const catalog = loadPresets();
  const rows = Object.values(catalog.presets).map((p) => ({
    id: p.id,
    fields: p.field_count,
    columns: p.columns,
    rows: p.rows,
    name: p.name,
    derived: Boolean(p.derived),
  }));
  console.log(JSON.stringify({ page: catalog.page, presets: rows }, null, 2));
}

const args = parseArgs(process.argv, { defaults: { unit: "rem" } });
if (args.help) {
  help();
  process.exit(0);
}
if (args.list) {
  listPresets();
  process.exit(0);
}
if (!args.fromJson && !args.preset) {
  help();
  process.exit(1);
}

let model;
if (args.fromJson) {
  model = JSON.parse(fs.readFileSync(args.fromJson, "utf8"));
  if (!model.rows && model.fields) model.rows = model.fields;
  if (!model.fieldCount) model.fieldCount = model.columns * model.rows;
  if (!model.preset) model.preset = "custom";
} else {
  // allow string ids like 8-caption-1
  const id = String(args.preset);
  model = presetModel(id, String(args.unit));
}

if (args.json) {
  console.log(JSON.stringify(model, null, 2));
  process.exit(0);
}

const css = emitCss(model);
if (args.svg) {
  console.log(css);
  console.log("---");
  console.log(emitSvg(model));
} else {
  console.log(css);
}
