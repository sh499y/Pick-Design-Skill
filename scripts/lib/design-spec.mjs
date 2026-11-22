/**
 * Tool-neutral design spec in px for design tools (Penpot, Figma): frame, type area, tracks,
 * field rects, line module, type scale, fonts and colours. Built from the same preset model
 * as the CSS, so design file and code cannot drift apart.
 *
 * target "web": a desktop frame (default 1440 px) using the web mapping of emit-css-grid
 *               (body px / line px, page-shell margins).
 * target "a4":  the book's A4 page, 1 unit = 1/dpi in (72 = PostScript points, 96 = CSS px), book type 9/12 Didot.
 */
import { presetModel } from "./presets.mjs";
import { typeScale, tokenName } from "./type-scale.mjs";
import { buildFontStack } from "./typefaces.mjs";
import { PT_MM } from "./grid-model.mjs";

const r2 = (n) => Math.round(n * 100) / 100;

export const DEFAULT_COLORS = { ink: "#111111", paper: "#FFFFFF", accent: "#D0021B", tint: "#E9E7E2", guide: "#FF003C", baseline: "#0078FF" };

function edges(start, tracks, gap) {
  const out = [];
  let p = start;
  for (const t of tracks) {
    out.push({ start: r2(p), end: r2(p + t), size: r2(t) });
    p += t + gap;
  }
  return out;
}

export function designSpec(options = {}) {
  const o = { target: "web", face: "helvetica", viewport: 1440, bodyPx: 16, maxWidth: 72, ...Object.fromEntries(Object.entries(options).filter(([, v]) => v !== undefined)) };
  if (!["web", "a4"].includes(o.target)) throw new Error(`target must be web or a4, got ${o.target}`);
  const model = presetModel(String(o.preset), "mm");
  const fonts = buildFontStack({ face: o.face, display: o.display, alt: o.alt, displayAlt: o.displayAlt });
  const pt = model.pt;

  let module, trim, columns, rows, columnGap, rowGap, typeArea, frame, body, leading;
  let typeUnit = 1;
  if (o.target === "web") {
    body = Number(o.bodyPx);
    module = o.linePx ? Number(o.linePx) : Math.round((body * 1.5) / 4) * 4;
    leading = module - body;
    trim = module - fonts.body.capHeight * body;
    columnGap = (pt.columnGap / pt.module) * module;
    rowGap = model.gutterLines * module + trim;
    rows = pt.rows.map((h) => (Math.round((h + pt.rowGap) / pt.module) - model.gutterLines) * module - trim);
    const vw = Number(o.viewport);
    const left = Math.min(Math.max(16, 0.05 * vw), 80);
    const right = Math.min(Math.max(16, 0.09 * vw), 144);
    const width = Math.min(o.maxWidth * 16, vw - left - right);
    const frs = pt.columns.map((c) => c / Math.min(...pt.columns));
    const unit = (width - (pt.columns.length - 1) * columnGap) / frs.reduce((a, b) => a + b, 0);
    columns = frs.map((f) => f * unit);
    const height = rows.reduce((a, b) => a + b, 0) + (rows.length - 1) * rowGap;
    typeArea = { x: left, y: 2 * module, width, height };
    frame = { width: vw, height: typeArea.y + height + 4 * module };
  } else {
    const k = (o.dpi ?? 72) / 25.4;
    body = 9;
    leading = 3;
    typeUnit = PT_MM * k;
    module = model.lineModule * k;
    trim = model.trim * k;
    columns = model.tracks.columns.map((c) => c * k);
    rows = model.tracks.rows.map((r) => r * k);
    columnGap = model.tracks.columnGap * k;
    rowGap = model.tracks.rowGap * k;
    typeArea = { x: model.margins.left * k, y: model.margins.top * k, width: model.typeArea.width * k, height: model.typeArea.height * k };
    frame = { width: model.page.width * k, height: model.page.height * k };
  }

  const scale = typeScale(body, leading).scale.map((s) => ({
    name: tokenName(s),
    role: s.role,
    fontSize: r2(s.size * typeUnit),
    lineHeightPx: r2(s.lineModule * typeUnit),
    lineHeight: Math.round((s.lineModule / s.size) * 1000) / 1000,
    family: s.role === "display" ? fonts.display.family : fonts.body.family,
    weight: s.role === "display" ? fonts.display.weights.semibold : s.role === "caption" ? fonts.body.weights.light : fonts.body.weights.regular,
    note: s.note,
  }));

  const colEdges = edges(typeArea.x, columns, columnGap);
  const rowEdges = edges(typeArea.y, rows, rowGap);
  const fields = [];
  rowEdges.forEach((r, ri) => colEdges.forEach((c, ci) => fields.push({ column: ci + 1, row: ri + 1, x: c.start, y: r.start, width: c.size, height: r.size })));

  return {
    version: 1,
    source: "Müller-Brockmann, Grid Systems in Graphic Design",
    preset: model.preset,
    name: model.name,
    bookPages: model.bookPages,
    target: o.target,
    unit: o.target === "web" ? "px" : `1/${o.dpi ?? 72} in`,
    frame: { width: r2(frame.width), height: r2(frame.height) },
    typeArea: { x: r2(typeArea.x), y: r2(typeArea.y), width: r2(typeArea.width), height: r2(typeArea.height) },
    module: r2(module),
    trim: r2(trim),
    fieldLines: model.fieldLines,
    gutterLines: model.gutterLines,
    columns: columns.map(r2),
    rows: rows.map(r2),
    columnGap: r2(columnGap),
    rowGap: r2(rowGap),
    uniformColumns: new Set(pt.columns).size === 1,
    columnEdges: colEdges,
    rowEdges,
    fields,
    textColumns: model.textColumns,
    captionColumns: model.captionColumns,
    fonts: {
      body: { face: fonts.body.face, family: fonts.body.family, weights: fonts.body.weights, capHeight: fonts.body.capHeight },
      display: { face: fonts.display.face, family: fonts.display.family, weights: fonts.display.weights },
      googleCss: fonts.url,
    },
    type: scale,
    colors: { ...DEFAULT_COLORS, ...(o.colors ?? {}) },
  };
}

/** Span rect for [columns, rows] starting at 1-based column/row. */
export function spanRect(spec, column, row, c, r) {
  const a = spec.columnEdges[column - 1];
  const b = spec.columnEdges[column - 2 + c];
  const top = spec.rowEdges[row - 1];
  const bottom = spec.rowEdges[row - 2 + r];
  if (!a || !b || !top || !bottom) throw new Error(`Span ${c}x${r} at ${column},${row} leaves the grid`);
  return { x: a.start, y: top.start, width: r2(b.end - a.start), height: r2(bottom.end - top.start) };
}

/** Auto-places content blocks like CSS grid-auto-flow: row (sparse). Returns blocks with column/row. */
export function placeBlocks(spec, blocks) {
  const C = spec.columns.length;
  const taken = new Set();
  const free = (col, row, c, r) => {
    for (let y = row; y < row + r; y++) for (let x = col; x < col + c; x++) if (taken.has(`${x},${y}`)) return false;
    return col + c - 1 <= C;
  };
  let cursor = { col: 1, row: 1 };
  return blocks.map((b) => {
    const [c, r] = b.span ?? [1, 1];
    if (c > C) throw new Error(`Block span ${c} exceeds ${C} columns`);
    let { col, row } = cursor;
    while (!free(col, row, c, r)) {
      col++;
      if (col + c - 1 > C) {
        col = 1;
        row++;
      }
    }
    for (let y = row; y < row + r; y++) for (let x = col; x < col + c; x++) taken.add(`${x},${y}`);
    cursor = { col: col + c, row };
    if (cursor.col > C) cursor = { col: 1, row: row + 1 };
    return { ...b, column: col, row, columnSpan: c, rowSpan: r };
  });
}
