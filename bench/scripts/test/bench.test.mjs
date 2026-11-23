import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseFrontmatter, parseReview, listTasks, listRuns, summarize, renderReport, BENCH, CRITERIA } from "../lib/bench.mjs";

const template = fs.readFileSync(path.join(BENCH, "templates", "review.md"), "utf8");

const review = (fields, body = "") =>
  `---\n${Object.entries(fields).map(([k, v]) => `${k}: ${v}`).join("\n")}\n---\n${body}`;

test("front matter: numbers, lists, comments, empty values", () => {
  const { data, body } = parseFrontmatter("---\n# comment\na: 3\nb: [x, y-z]\nc:\nd: keep  # note\n---\nrest\n");
  assert.deepEqual(data, { a: 3, b: ["x", "y-z"], c: null, d: "keep" });
  assert.equal(body, "rest\n");
});

test("the empty template parses as unrated", () => {
  const r = parseReview(template);
  assert.equal(r.rated, false);
  assert.deepEqual(r.tags, []);
  assert.deepEqual(r.problems, []);
  assert.deepEqual(Object.keys(r.sections), ["What works", "What doesn't work", "What to change in the skill"]);
});

test("review: scores, enums, sections and validation", () => {
  const r = parseReview(
    review({ character: 4, grid: 7, distance: "right", verdict: "maybe", tags: "[off-grid]" }, "## What works\nthe rhythm\n<!-- hidden -->\n## What doesn't work\n\n"),
  );
  assert.deepEqual(r.scores, { character: 4 });
  assert.equal(r.distance, "right");
  assert.deepEqual(r.tags, ["off-grid"]);
  assert.equal(r.sections["What works"], "the rhythm");
  assert.equal(r.problems.length, 2, "grid out of range and unknown verdict");
});

test("every task brief has the required front matter and sections", () => {
  const tasks = listTasks();
  assert.equal(tasks.length, 12);
  for (const t of tasks) {
    for (const k of ["id", "title", "designer", "year", "reference", "difficulty"]) assert.ok(t[k], `${t.id}: ${k}`);
    assert.equal(path.basename(t.file, ".md"), t.id);
    const text = fs.readFileSync(t.file, "utf8");
    for (const h of ["## Brief", "## Content", "## Colours", "## Picture fields", "## Typographic character", "## Room to move", "## Avoid", "## Reviewer looks at"]) {
      assert.ok(text.includes(h), `${t.id}: ${h}`);
    }
  }
});

test("summary groups rated runs and counts tags", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bench-"));
  const mk = (id, meta, fields, audit) => {
    fs.mkdirSync(path.join(dir, id));
    fs.writeFileSync(path.join(dir, id, "meta.json"), JSON.stringify(meta));
    fs.writeFileSync(path.join(dir, id, "review.md"), fields ? review(fields, "## What to change in the skill\nderive strokes from the module\n") : template);
    if (audit) fs.writeFileSync(path.join(dir, id, "audit.json"), JSON.stringify(audit));
  };
  mk("a", { task: "akari", tool: "penpot", skills: { commit: "abc" } }, { overall: 2, grid: 2, character: 4, tags: "[off-grid, static]" }, { errors: ["x", "y"], warnings: [] });
  mk("b", { task: "akari", tool: "figma", skills: { commit: "def" } }, { overall: 4, grid: 4, tags: "[off-grid]" });
  mk("c", { task: "akari", tool: "penpot", skills: { commit: "def" } }, null);

  const s = summarize(listRuns(dir));
  assert.equal(s.total, 3);
  assert.equal(s.rated, 2);
  assert.deepEqual(s.unrated, ["c"]);
  assert.equal(s.overall.overall, 3);
  assert.equal(s.weakest[0], "grid");
  assert.deepEqual(s.tags[0], { tag: "off-grid", count: 2, runs: ["a", "b"] });
  assert.deepEqual(s.byTool.map((g) => g.key).sort(), ["figma", "penpot"]);
  assert.equal(s.runs[0].audit.errors, 2);

  const md = renderReport(s);
  assert.ok(md.includes("| a | akari | penpot | abc | 2 | 4 | – | 2/0 | – |"));
  assert.ok(md.includes("derive strokes from the module"));
  assert.ok(CRITERIA.every((c) => md.includes(c)));
});
