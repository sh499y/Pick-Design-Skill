/** Load book grid presets and turn them into geometry models. */
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./cli.mjs";
import { convertMm, convertPt, fieldGeometry, ptToMm } from "./grid-model.mjs";

export const PRESETS_PATH = path.join(ROOT, "knowledge", "grid-presets.json");

export function loadCatalog() {
  return JSON.parse(fs.readFileSync(PRESETS_PATH, "utf8"));
}

export function presetIds() {
  return Object.keys(loadCatalog().presets);
}

/** Geometry in points, independent of output unit. */
export function presetGeometryPt(id, catalog = loadCatalog()) {
  const preset = catalog.presets[id];
  if (!preset) {
    throw new Error(`Unknown preset "${id}". Known: ${Object.keys(catalog.presets).join(", ")}`);
  }
  const module = preset.module_pt ?? catalog.module_pt;
  const columnTracks =
    preset.column_tracks_pt ?? Array.from({ length: preset.columns }, () => preset.column_pt);
  const overrides = preset.row_pitch_overrides ?? {};
  const rowTracks = [];
  let rowGap = null;
  for (let r = 1; r <= preset.rows; r++) {
    const g = fieldGeometry({
      module,
      pitchLines: overrides[String(r)] ?? preset.pitch_lines,
      gutterLines: preset.gutter_lines,
      trim: preset.trim_pt,
    });
    rowTracks.push(g.row);
    rowGap = g.rowGap;
  }
  const columnGap = preset.column_gutter_pt;
  const width = columnTracks.reduce((a, b) => a + b, 0) + columnGap * (columnTracks.length - 1);
  const height = rowTracks.reduce((a, b) => a + b, 0) + rowGap * (rowTracks.length - 1);
  return {
    id,
    preset,
    module,
    columnTracks,
    rowTracks,
    columnGap,
    rowGap,
    typeArea: { width, height },
    fieldLines: preset.pitch_lines - preset.gutter_lines,
  };
}

/** Full model in a target unit, with asymmetric margins on A4. */
export function presetModel(id, unit = "mm") {
  const catalog = loadCatalog();
  const g = presetGeometryPt(id, catalog);
  const pageW = catalog.page.width_mm;
  const pageH = catalog.page.height_mm;
  const typeWmm = ptToMm(g.typeArea.width);
  const typeHmm = ptToMm(g.typeArea.height);
  if (typeWmm > pageW || typeHmm > pageH) {
    throw new Error(`Preset ${id} type area exceeds the page`);
  }
  // Leftover space split unequally: wider outer (right) margin, deeper foot.
  const restW = pageW - typeWmm;
  const restH = pageH - typeHmm;
  const marginsMm = {
    top: restH * 0.38,
    right: restW * 0.6,
    bottom: restH * 0.62,
    left: restW * 0.4,
  };
  const u = (pt) => convertPt(pt, unit);
  const m = (mm) => convertMm(mm, unit);
  return {
    version: 2,
    unit,
    preset: id,
    name: g.preset.name,
    source: g.preset.source,
    use: g.preset.use,
    bookPages: g.preset.book_pages,
    page: { width: m(pageW), height: m(pageH) },
    margins: {
      top: m(marginsMm.top),
      right: m(marginsMm.right),
      bottom: m(marginsMm.bottom),
      left: m(marginsMm.left),
    },
    typeArea: { width: u(g.typeArea.width), height: u(g.typeArea.height) },
    columns: g.columnTracks.length,
    rows: g.rowTracks.length,
    fieldCount: g.columnTracks.length * g.rowTracks.length,
    lineModule: u(g.module),
    pitchLines: g.preset.pitch_lines,
    gutterLines: g.preset.gutter_lines,
    fieldLines: g.fieldLines,
    trim: u(g.preset.trim_pt),
    captionLines: g.preset.caption_lines ?? 0,
    textColumns: g.preset.text_columns ?? null,
    captionColumns: g.preset.caption_columns ?? null,
    tracks: {
      columns: g.columnTracks.map(u),
      rows: g.rowTracks.map(u),
      columnGap: u(g.columnGap),
      rowGap: u(g.rowGap),
    },
    pt: {
      columns: g.columnTracks,
      rows: g.rowTracks,
      columnGap: g.columnGap,
      rowGap: g.rowGap,
      typeArea: g.typeArea,
      module: g.module,
    },
    spanExamples: g.preset.span_examples ?? [],
  };
}
