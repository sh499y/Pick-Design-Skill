import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { designSpec, placeBlocks, spanRect } from "../lib/design-spec.mjs";
import { toDtcg, tokenList } from "../lib/design-tokens.mjs";
import { tokensStep, boardStep, componentsStep, contentStep, collectStep } from "../lib/penpot-code.mjs";
import { auditLayout } from "../lib/audit.mjs";
import { ROOT } from "../lib/cli.mjs";

test("web spec mirrors the CSS mapping", () => {
  const s = designSpec({ preset: "20" });
  assert.equal(s.module, 24);
  assert.equal(s.trim, Math.round((24 - 0.728 * 16) * 100) / 100);
  assert.equal(s.rows[0], Math.round((10 * 24 - s.trim) * 100) / 100);
  assert.equal(s.fields.length, 20);
  const last = s.columnEdges.at(-1);
  assert.ok(Math.abs(last.end - (s.typeArea.x + s.typeArea.width)) < 0.05);
});

test("A4 spec keeps the book's points and type", () => {
  const s = designSpec({ preset: "8", target: "a4" });
  assert.equal(s.frame.width, 595.28);
  assert.ok(Math.abs(s.rows[0] - 153 * 0.376 * 72 / 25.4) < 0.02, "153 Didot pt row");
  assert.ok(s.type.some((t) => t.note === "3 x (7+1) = 2 x 12"), "7/8 captions on 9/12");
  assert.ok(s.type.some((t) => t.note === "20+4 = 2 x 12"));
});

test("A4 spec at 96 dpi scales the page and the scale together", () => {
  const pt = designSpec({ preset: "12", target: "a4" });
  const px = designSpec({ preset: "12", target: "a4", dpi: 96 });
  assert.ok(Math.abs(px.frame.width - 793.7) < 0.1);
  assert.ok(Math.abs(px.module - (pt.module * 96) / 72) < 0.01);
  assert.ok(Math.abs(px.columns[0] - (pt.columns[0] * 96) / 72) < 0.01);
});

test("DTCG tokens use Penpot types and reference typography parts", () => {
  const s = designSpec({ preset: "32", face: "garamond", display: "akzidenz" });
  const d = toDtcg(s);
  const set = d["swiss/32-web"];
  assert.equal(set.line.module.$type, "spacing");
  assert.equal(set.font.body.$value, "EB Garamond");
  assert.equal(set.type.body.$type, "typography");
  assert.equal(set.type.body.$value.fontSizes, "{font-size.body}");
  const types = new Set(tokenList(s).map((t) => t.type));
  for (const t of types) assert.ok(["spacing", "dimension", "sizing", "fontFamilies", "fontWeights", "fontSizes", "number", "typography", "color"].includes(t), t);
});

test("auto placement matches CSS sparse flow", () => {
  const s = designSpec({ preset: "20" });
  const placed = placeBlocks(s, [{ span: [3, 1] }, { span: [1, 2] }, { span: [2, 1] }, { span: [1, 1] }, { span: [2, 2] }]);
  assert.deepEqual(placed.map((b) => [b.column, b.row]), [[1, 1], [4, 1], [1, 2], [3, 2], [1, 3]]);
});

test("Penpot snippets are valid JavaScript", () => {
  const s = designSpec({ preset: "wide-narrow" });
  const content = JSON.parse(readFileSync(`${ROOT}/examples/landing-20/content.json`, "utf8"));
  const s20 = designSpec({ preset: "20" });
  for (const code of [tokensStep(s), boardStep(s), componentsStep(s), contentStep(s20, content), collectStep("x")]) {
    const AsyncFunction = (async () => {}).constructor;
    assert.doesNotThrow(() => new AsyncFunction(code));
  }
  assert.match(boardStep(s), /addRulerGuide\("vertical"/);
  assert.match(boardStep(designSpec({ preset: "8" })), /type: "column"/);
});

test("audit passes an on-grid layout and flags rule breaks", () => {
  const s = designSpec({ preset: "20" });
  const body = s.type.find((t) => t.role === "body");
  const pic = spanRect(s, 1, 2, 2, 2);
  const good = {
    board: s.frame,
    shapes: [
      { name: "pic", type: "rectangle", ...pic },
      { name: "text", type: "text", x: s.columnEdges[2].start, y: s.rowEdges[1].start + 2 * s.module, width: 500, height: 100, fontFamily: "Inter", fontSize: body.fontSize, lineHeight: body.lineHeight, fontWeight: "400" },
      { name: "caption", type: "text", x: pic.x, y: pic.y + pic.height + s.trim, width: 200, height: 16, fontFamily: "Inter", fontSize: 14, lineHeight: 16 / 14, fontWeight: "300" },
    ],
  };
  const ok = auditLayout(s, good);
  assert.deepEqual(ok.errors, []);
  assert.deepEqual(ok.pictureSizes, { "2x2": 1 });

  const bad = {
    board: s.frame,
    shapes: [
      { name: "pic", type: "rectangle", ...pic, y: pic.y + 7 },
      { name: "text", type: "text", x: s.columnEdges[2].start + 9, y: s.rowEdges[1].start + 11, width: 500, height: 100, fontFamily: "Inter", fontSize: 16, lineHeight: 1.3 },
      { name: "t2", type: "text", x: s.columnEdges[0].start, y: s.rowEdges[0].start, width: 500, height: 30, fontFamily: "Work Sans", fontSize: 16, lineHeight: 1.5 },
    ],
  };
  const r = auditLayout(s, bad);
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => /vertical edges off/.test(e)));
  assert.ok(r.errors.some((e) => /off a column start/.test(e)));
  assert.ok(r.errors.some((e) => /not on the 24 line module/.test(e)));
  assert.ok(r.errors.some((e) => /line height/.test(e)));
  assert.ok(r.errors.some((e) => /Mixed faces of the same style \(sans\)/.test(e)));
});
