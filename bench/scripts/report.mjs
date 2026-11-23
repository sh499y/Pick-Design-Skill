#!/usr/bin/env node
/**
 * Aggregate review.md files of all runs into one Markdown report (or JSON).
 *
 *   node bench/scripts/report.mjs                     # print Markdown
 *   node bench/scripts/report.mjs --out bench/reports/2026-11-23.md
 *   node bench/scripts/report.mjs --json
 */
import fs from "node:fs";
import path from "node:path";
import { parseArgs, printJson } from "../../scripts/lib/cli.mjs";
import { listRuns, summarize, renderReport, RUNS_DIR } from "./lib/bench.mjs";

const args = parseArgs(process.argv, {});
if (args.help) {
  console.log("Usage: node bench/scripts/report.mjs [--runs <dir>] [--out <file.md>] [--json]");
  process.exit(0);
}

const summary = summarize(listRuns(args.runs ? String(args.runs) : RUNS_DIR));
if (args.json) printJson(summary);
else if (args.out) {
  fs.mkdirSync(path.dirname(String(args.out)), { recursive: true });
  fs.writeFileSync(String(args.out), renderReport(summary));
  console.error(`Wrote ${args.out}`);
} else process.stdout.write(renderReport(summary));
