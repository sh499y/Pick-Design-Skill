#!/usr/bin/env node
/**
 * Audit a design board (Penpot / Figma export) against the book's grid rules.
 *
 *   node scripts/audit-layout.mjs --preset 20 --input shapes.json
 *   node scripts/audit-layout.mjs --spec spec.json --input shapes.json --strict
 *
 * shapes.json: { board: { width, height }, shapes: [{ name, type, x, y, width, height,
 *   fontFamily?, fontSize?, fontWeight?, lineHeight? }] }, positions relative to the board.
 * Penpot: run `export-design.mjs --format penpot --step collect` through execute_code.
 */
import fs from "node:fs";
import { parseArgs, num, printJson, die } from "./lib/cli.mjs";
import { designSpec } from "./lib/design-spec.mjs";
import { auditLayout } from "./lib/audit.mjs";

const args = parseArgs(process.argv, { defaults: { target: "web" } });
if (args.help || !args.input || (!args.preset && !args.spec)) {
  console.log(`Usage: node scripts/audit-layout.mjs --input <shapes.json> (--preset <id> [--target web|a4] | --spec <spec.json>)
  [--face, --display, --body-px, --line-px, --viewport, --dpi as in export-design.mjs] [--tolerance <px>] [--strict]
Errors: off-grid edges, text off the line module, off-module line heights, same-style font mixing.
Warnings: sizes outside the type scale, too many families/weights/picture sizes, head >= foot, equal margins.
--strict exits 1 when there are errors.`);
  process.exit(args.help ? 0 : 1);
}

try {
  const spec = args.spec
    ? JSON.parse(fs.readFileSync(String(args.spec), "utf8"))
    : designSpec({
        preset: args.preset,
        target: args.target,
        face: args.face,
        display: args.display,
        bodyPx: args.bodyPx !== undefined ? num(args.bodyPx, "body-px") : undefined,
        linePx: args.linePx !== undefined ? num(args.linePx, "line-px") : undefined,
        viewport: args.viewport !== undefined ? num(args.viewport, "viewport") : undefined,
        dpi: args.dpi !== undefined ? num(args.dpi, "dpi") : undefined,
      });
  const data = JSON.parse(fs.readFileSync(String(args.input), "utf8"));
  const report = auditLayout(spec, data, { tolerance: args.tolerance !== undefined ? num(args.tolerance, "tolerance") : undefined });
  printJson(report);
  if (args.strict && !report.ok) process.exit(1);
} catch (e) {
  die(e.message);
}
