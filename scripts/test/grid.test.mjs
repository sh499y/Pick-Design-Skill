import { test } from "node:test";
import assert from "node:assert/strict";
import { loadCatalog, presetIds, presetGeometryPt, presetModel } from "../lib/presets.mjs";
import { solveFieldLines, fieldGeometry, ptToMm, webTrim } from "../lib/grid-model.mjs";
import { emitWeb, emitPrint } from "../lib/emit-grid.mjs";

const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test("book worked example: 57 draft lines, 4 fields, 1-line gutters -> 4 x 13 + 3 = 55", () => {
  const s = solveFieldLines(57, 4, 1);
  assert.equal(s.linesPerField, 13);
  assert.equal(s.finalTotal, 55);
  assert.equal(s.remainderDropped, 2);
});

test("pitch model reproduces the measured book diagrams", () => {
  const { presets } = loadCatalog();
  for (const [id, p] of Object.entries(presets)) {
    if (!p.measured) continue;
    const g = presetGeometryPt(id);
    assert.equal(g.rowTracks[0], p.measured.row_pt, `${id} row`);
    assert.equal(g.rowGap, p.measured.row_gutter_pt, `${id} gap`);
    if (p.measured.column_pt) assert.equal(g.columnTracks[0], p.measured.column_pt, `${id} column`);
  }
  const g8 = fieldGeometry({ module: 12, pitchLines: 14, gutterLines: 1, trim: 3 });
  assert.deepEqual([g8.row, g8.rowGap], [153, 15]);
});

test("8, 16 and 32 fields share the 468 x 657 pt type area", () => {
  for (const id of ["8", "16", "32"]) {
    const { typeArea } = presetGeometryPt(id);
    assert.deepEqual([typeArea.width, typeArea.height], [468, 657], id);
  }
});

test("every preset: rows repeat on whole-line pitches and the type area fits A4", () => {
  const { page, presets } = loadCatalog();
  for (const id of presetIds()) {
    const g = presetGeometryPt(id);
    for (const row of g.rowTracks) {
      const pitch = (row + g.rowGap) / g.module;
      assert.ok(Number.isInteger(pitch), `${id}: pitch ${pitch} lines`);
    }
    const m = presetModel(id, "mm");
    assert.ok(m.typeArea.width < page.width_mm && m.typeArea.height < page.height_mm, `${id} fits A4`);
    assert.ok(m.margins.top < m.margins.bottom, `${id}: head margin smaller than foot`);
    assert.equal(m.tracks.columns.length, presets[id].columns);
  }
});

test("19 cicero column of the 8-field grid is 85.73 mm", () => {
  close(Math.round(ptToMm(228) * 100) / 100, 85.73);
});

test("web trim = line-height - cap-height x font-size", () => {
  close(webTrim({ lineHeight: 1.5, fontSize: 1, capHeight: 0.7 }), 0.8);
});

test("web CSS is responsive and keeps the line module", () => {
  const css = emitWeb(presetModel("20", "mm"), { capHeight: 0.728 });
  assert.match(css, /container: grid \/ inline-size/);
  assert.match(css, /@container grid \(max-width: [\d.]+rem\)/);
  assert.match(css, /--row-track: calc\(10 \* var\(--line-module\) - var\(--trim\)\)/);
  assert.match(css, /grid-auto-rows: minmax\(var\(--row-track\), auto\)/);
  assert.match(css, /--cols: 2;/);
  assert.match(css, /--cols: 1;/);
});

test("non-uniform and taller-top-row presets", () => {
  const wn = emitWeb(presetModel("wide-narrow", "mm"));
  assert.match(wn, /grid-template-columns: minmax\(0, [\d.]+fr\) minmax\(0, [\d.]+fr\) minmax\(0, 1fr\)/);
  const ibm = emitWeb(presetModel("ibm-21", "mm"));
  assert.match(ibm, /grid-template-rows: calc\(10 \* var\(--line-module\) - var\(--trim\)\)/);
});

test("print CSS uses A4 and fixed mm tracks", () => {
  const css = emitPrint(presetModel("8", "mm"));
  assert.match(css, /@page \{ size: A4; margin: 0; \}/);
  assert.match(css, /grid-template-columns: 85\.73mm 85\.73mm/);
});
