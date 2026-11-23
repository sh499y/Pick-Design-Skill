#!/usr/bin/env node
/**
 * Create a benchmark run folder with meta.json, notes.md and an empty review.md.
 *
 *   node bench/scripts/new-run.mjs --task konstruktive-grafik --tool penpot [--model <name>]
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { parseArgs, die, ROOT } from "../../scripts/lib/cli.mjs";
import { BENCH, RUNS_DIR, TOOLS, listTasks } from "./lib/bench.mjs";

const SKILL_PATHS = [".cursor/skills", "scripts", "knowledge", "templates"];
const args = parseArgs(process.argv, {});
const tasks = listTasks();

if (args.help || !args.task || !args.tool) {
  console.log(`Usage: node bench/scripts/new-run.mjs --task <id> --tool ${TOOLS.join("|")} [--model <name>] [--date YYYY-MM-DD]
Tasks: ${tasks.map((t) => t.id).join(", ")}`);
  process.exit(args.help ? 0 : 1);
}

const task = tasks.find((t) => t.id === String(args.task));
if (!task) die(`Unknown task "${args.task}". Tasks: ${tasks.map((t) => t.id).join(", ")}`);
const tool = String(args.tool);
if (!TOOLS.includes(tool)) die(`--tool must be ${TOOLS.join(" or ")}`);

const git = (...a) => {
  try {
    return execFileSync("git", a, { cwd: ROOT, encoding: "utf8" }).trim();
  } catch {
    return null;
  }
};

const date = args.date ? String(args.date) : new Date().toISOString().slice(0, 10);
const base = `${date}-${task.id}-${tool}`;
let id = base;
for (let n = 2; fs.existsSync(path.join(RUNS_DIR, id)); n++) id = `${base}-${n}`;
const dir = path.join(RUNS_DIR, id);
fs.mkdirSync(dir, { recursive: true });

const meta = {
  run: id,
  task: task.id,
  tool,
  model: args.model ? String(args.model) : null,
  date,
  branch: git("rev-parse", "--abbrev-ref", "HEAD"),
  skills: {
    commit: git("log", "-1", "--format=%h", "--", ...SKILL_PATHS),
    dirty: Boolean(git("status", "--porcelain", "--", ...SKILL_PATHS)),
  },
  target: "a4",
  dpi: 96,
  preset: null,
  face: null,
  display: null,
  board: null,
  file: null,
};
fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify(meta, null, 2) + "\n");

const fill = (t) => t.replaceAll("{{task}}", task.id).replaceAll("{{tool}}", tool).replaceAll("{{run}}", id);
for (const f of ["notes.md", "review.md"]) {
  fs.writeFileSync(path.join(dir, f), fill(fs.readFileSync(path.join(BENCH, "templates", f), "utf8")));
}

const rel = path.relative(ROOT, dir);
console.log(rel);
if (meta.skills.dirty) console.error("Warning: uncommitted changes in skills/scripts/knowledge; results won't map to a commit.");
console.error(`Brief: ${path.relative(ROOT, task.file)}. Protocol: bench/AGENT.md.`);
