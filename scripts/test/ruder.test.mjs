import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ROOT } from "../lib/cli.mjs";
import { auditLayout } from "../lib/audit.mjs";
import { designSpec } from "../lib/design-spec.mjs";

const ruder = JSON.parse(readFileSync(`${ROOT}/knowledge/ruder-typography.json`, "utf8"));

test("Ruder measure is 50-60 letters and hard-capped at 60", () => {
  assert.equal(ruder.measure.letters_per_line_min, 50);
  assert.equal(ruder.measure.letters_per_line_max, 60);
  assert.equal(ruder.measure.letters_per_line_hard_max, 60);
});

test("Ruder records 15 contrasts, 21 Univers founts, 24 picture positions", () => {
  assert.equal(ruder.contrasts.count, 15);
  assert.equal(ruder.contrasts.pairs.length, 15);
  assert.equal(ruder.grey.univers_founts, 21);
  assert.equal(ruder.nine_square_grid.squares, 9);
  assert.equal(ruder.nine_square_grid.picture_positions, 24);
  assert.equal(ruder.weight.forbid_extra_bold_with_bold, true);
  assert.equal(ruder.colour.avoid_equal_quantities, true);
});

test("audit warns on extra-bold mixed with bold", () => {
  const s = designSpec({ preset: "20" });
  const body = s.type.find((t) => t.role === "body");
  const data = {
    board: s.frame,
    shapes: [
      { name: "title", type: "text", x: s.columnEdges[0].start, y: s.rowEdges[0].start, width: 200, height: 40, fontFamily: "Inter", fontSize: body.fontSize, lineHeight: body.lineHeight, fontWeight: "800" },
      { name: "body", type: "text", x: s.columnEdges[0].start, y: s.rowEdges[1].start, width: 200, height: 40, fontFamily: "Inter", fontSize: body.fontSize, lineHeight: body.lineHeight, fontWeight: "700" },
    ],
  };
  const r = auditLayout(s, data);
  assert.ok(r.warnings.some((w) => /extra-bold/.test(w)));
});
