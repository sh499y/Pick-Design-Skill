/** Shared helpers for the poster benchmark: tasks, runs, reviews and the summary report. */
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "../../../scripts/lib/cli.mjs";

export const BENCH = path.join(ROOT, "bench");
export const TASKS_DIR = path.join(BENCH, "tasks");
export const RUNS_DIR = path.join(BENCH, "runs");
export const REFS_DIR = path.join(BENCH, "references");
export const TOOLS = ["penpot", "figma"];
export const CRITERIA = ["character", "hierarchy", "grid", "typography", "pictures", "composition", "craft", "overall"];
export const DISTANCES = ["too-close", "right", "too-far"];
export const VERDICTS = ["keep", "iterate", "fail"];

function parseValue(raw) {
  const v = raw.replace(/\s+#.*$/, "").trim();
  if (v === "" || v === "~" || v === "null") return null;
  if (v.startsWith("[") && v.endsWith("]")) {
    return v.slice(1, -1).split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
  }
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  return v.replace(/^["']|["']$/g, "");
}

/** Flat `key: value` front matter (numbers, strings, [a, b] lists, # comments). */
export function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { data: {}, body: text };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (/^\s*(#|$)/.test(line)) continue;
    const kv = line.match(/^([A-Za-z][\w-]*)\s*:(.*)$/);
    if (kv) data[kv[1]] = parseValue(kv[2]);
  }
  return { data, body: text.slice(m[0].length) };
}

/** `## Heading` sections of a markdown body, without HTML comments. */
export function parseSections(body) {
  const out = {};
  let key = null;
  for (const line of body.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/)) {
    const h = line.match(/^##\s+(.+?)\s*$/);
    if (h) {
      key = h[1];
      out[key] = "";
    } else if (key) out[key] += line + "\n";
  }
  for (const k of Object.keys(out)) out[k] = out[k].trim();
  return out;
}

export function parseReview(text) {
  const { data, body } = parseFrontmatter(text);
  const scores = {};
  const problems = [];
  for (const c of CRITERIA) {
    const v = data[c];
    if (v === null || v === undefined) continue;
    if (typeof v !== "number" || v < 1 || v > 5) problems.push(`${c}: expected 1-5, got ${JSON.stringify(v)}`);
    else scores[c] = v;
  }
  const distance = data.distance ?? null;
  if (distance && !DISTANCES.includes(distance)) problems.push(`distance: expected ${DISTANCES.join(" | ")}`);
  const verdict = data.verdict ?? null;
  if (verdict && !VERDICTS.includes(verdict)) problems.push(`verdict: expected ${VERDICTS.join(" | ")}`);
  const tags = Array.isArray(data.tags) ? data.tags : data.tags ? [String(data.tags)] : [];
  const rated = Object.keys(scores).length > 0;
  return { rated, scores, distance, verdict, tags, sections: parseSections(body), problems };
}

export function listTasks() {
  return fs
    .readdirSync(TASKS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data } = parseFrontmatter(fs.readFileSync(path.join(TASKS_DIR, f), "utf8"));
      return { ...data, id: data.id ?? f.replace(/\.md$/, ""), file: path.join(TASKS_DIR, f) };
    })
    .sort((a, b) => a.id.localeCompare(b.id));
}

const readJson = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null);

export function loadRun(dir) {
  const meta = readJson(path.join(dir, "meta.json")) ?? {};
  const audit = readJson(path.join(dir, "audit.json"));
  const reviewPath = path.join(dir, "review.md");
  const review = fs.existsSync(reviewPath) ? parseReview(fs.readFileSync(reviewPath, "utf8")) : null;
  return {
    id: path.basename(dir),
    dir,
    meta,
    review,
    audit: audit ? { errors: audit.errors?.length ?? 0, warnings: audit.warnings?.length ?? 0 } : null,
  };
}

export function listRuns(dir = RUNS_DIR) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => loadRun(path.join(dir, d.name)))
    .sort((a, b) => a.id.localeCompare(b.id));
}

const round = (n) => Math.round(n * 100) / 100;

function means(runs) {
  const out = {};
  for (const c of CRITERIA) {
    const vals = runs.map((r) => r.review.scores[c]).filter((v) => v !== undefined);
    out[c] = vals.length ? round(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
  }
  return out;
}

function groupBy(runs, keyFn) {
  const groups = new Map();
  for (const r of runs) {
    const k = keyFn(r) ?? "unknown";
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  }
  return [...groups].map(([key, rs]) => ({ key, count: rs.length, means: means(rs) }));
}

export function summarize(runs) {
  const rated = runs.filter((r) => r.review?.rated);
  const tagCounts = new Map();
  for (const r of rated) for (const t of r.review.tags) tagCounts.set(t, [...(tagCounts.get(t) ?? []), r.id]);
  const overall = means(rated);
  return {
    total: runs.length,
    rated: rated.length,
    unrated: runs.filter((r) => !r.review?.rated).map((r) => r.id),
    problems: runs.flatMap((r) => (r.review?.problems ?? []).map((p) => `${r.id}: ${p}`)),
    overall,
    weakest: CRITERIA.filter((c) => overall[c] !== null).sort((a, b) => overall[a] - overall[b]),
    byTool: groupBy(rated, (r) => r.meta.tool),
    bySkills: groupBy(rated, (r) => r.meta.skills?.commit),
    byTask: groupBy(rated, (r) => r.meta.task),
    distance: Object.fromEntries(DISTANCES.map((d) => [d, rated.filter((r) => r.review.distance === d).map((r) => r.id)])),
    tags: [...tagCounts].map(([tag, ids]) => ({ tag, count: ids.length, runs: ids })).sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag)),
    runs: rated,
  };
}

const cell = (v) => (v === null || v === undefined ? "–" : String(v));

function meansTable(title, groups) {
  if (!groups.length) return "";
  const head = `| ${title} | n | ${CRITERIA.join(" | ")} |\n|---|---|${CRITERIA.map(() => "---").join("|")}|`;
  const rows = groups.map((g) => `| ${g.key} | ${g.count} | ${CRITERIA.map((c) => cell(g.means[c])).join(" | ")} |`);
  return [head, ...rows].join("\n");
}

export function renderReport(s) {
  const out = [`# Poster benchmark report`, "", `Runs: ${s.total}, rated: ${s.rated}.`];
  if (s.unrated.length) out.push("", `Not rated yet: ${s.unrated.join(", ")}.`);
  if (s.problems.length) out.push("", "## Review file problems", "", ...s.problems.map((p) => `- ${p}`));
  if (!s.rated) return out.join("\n") + "\n";

  out.push("", "## Runs", "", `| run | task | tool | skills | overall | character | distance | audit E/W | verdict |`, `|---|---|---|---|---|---|---|---|---|`);
  for (const r of s.runs) {
    const a = r.audit ? `${r.audit.errors}/${r.audit.warnings}` : "–";
    out.push(`| ${r.id} | ${cell(r.meta.task)} | ${cell(r.meta.tool)} | ${cell(r.meta.skills?.commit)} | ${cell(r.review.scores.overall)} | ${cell(r.review.scores.character)} | ${cell(r.review.distance)} | ${a} | ${cell(r.review.verdict)} |`);
  }
  out.push("", "## Mean scores", "", meansTable("all", [{ key: "all", count: s.rated, means: s.overall }]));
  out.push("", `Weakest criteria first: ${s.weakest.join(", ")}.`);
  out.push("", meansTable("tool", s.byTool), "", meansTable("skills commit", s.bySkills), "", meansTable("task", s.byTask));
  out.push("", "## Distance from the original", "");
  for (const [d, ids] of Object.entries(s.distance)) out.push(`- ${d}: ${ids.length}${ids.length ? ` (${ids.join(", ")})` : ""}`);
  if (s.tags.length) {
    out.push("", "## Tags", "", "| tag | count | runs |", "|---|---|---|");
    for (const t of s.tags) out.push(`| ${t.tag} | ${t.count} | ${t.runs.join(", ")} |`);
  }
  out.push("", "## Comments");
  for (const r of s.runs) {
    const sec = r.review.sections;
    const parts = ["What works", "What doesn't work", "What to change in the skill"].filter((k) => sec[k]);
    if (!parts.length) continue;
    out.push("", `### ${r.id}`);
    for (const k of parts) out.push("", `**${k}**`, "", sec[k]);
  }
  return out.join("\n") + "\n";
}
