#!/usr/bin/env node
/**
 * Download the reference posters (swissincss.com, all rights reserved: kept local, git-ignored)
 * into bench/references/<task>/: page.html and, with Chrome, reference.png.
 *
 *   node bench/scripts/fetch-references.mjs              # all tasks
 *   node bench/scripts/fetch-references.mjs --task akari --chrome "/path/to/chrome"
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { parseArgs, die } from "../../scripts/lib/cli.mjs";
import { REFS_DIR, listTasks } from "./lib/bench.mjs";

const args = parseArgs(process.argv, {});
if (args.help) {
  console.log("Usage: node bench/scripts/fetch-references.mjs [--task <id>] [--chrome <binary>] [--no-screenshot]");
  process.exit(0);
}

const CHROMES = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
];
const chrome = args.chrome ? String(args.chrome) : CHROMES.find((c) => fs.existsSync(c));

const tasks = listTasks().filter((t) => !args.task || t.id === String(args.task));
if (!tasks.length) die(`Unknown task "${args.task}"`);

for (const t of tasks) {
  if (!t.reference) {
    console.error(`${t.id}: no reference URL, skipped`);
    continue;
  }
  const dir = path.join(REFS_DIR, t.id);
  fs.mkdirSync(dir, { recursive: true });
  const res = await fetch(t.reference);
  if (!res.ok) {
    console.error(`${t.id}: HTTP ${res.status} for ${t.reference}`);
    continue;
  }
  fs.writeFileSync(path.join(dir, "page.html"), await res.text());
  let shot = "no screenshot";
  if (chrome && !args.noScreenshot) {
    const png = path.join(dir, "reference.png");
    execFileSync(chrome, ["--headless=new", "--hide-scrollbars", "--window-size=1200,1100", "--virtual-time-budget=4000", `--screenshot=${png}`, t.reference], { stdio: "ignore" });
    shot = path.relative(process.cwd(), png);
  }
  console.log(`${t.id}: ${shot}`);
}
if (!chrome && !args.noScreenshot) console.error("Chrome not found: pass --chrome <binary> for screenshots.");
