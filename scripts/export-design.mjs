#!/usr/bin/env node
/**
 * Export the book's grid + type system for design tools.
 *
 *   node scripts/export-design.mjs --preset 20 --format spec            # tool-neutral px spec
 *   node scripts/export-design.mjs --preset 20 --format dtcg --out tokens.json
 *   node scripts/export-design.mjs --preset 32 --target a4 --format penpot --step board
 *   node scripts/export-design.mjs --preset 20 --format penpot --step content --content c.json
 */
import fs from "node:fs";
import { parseArgs, num, die } from "./lib/cli.mjs";
import { presetIds } from "./lib/presets.mjs";
import { designSpec } from "./lib/design-spec.mjs";
import { toDtcg } from "./lib/design-tokens.mjs";
import { tokensStep, boardStep, componentsStep, contentStep, collectStep, boardNameOf } from "./lib/penpot-code.mjs";

const STEPS = ["tokens", "board", "components", "content", "collect"];
const args = parseArgs(process.argv, { defaults: { format: "spec", target: "web" } });

if (args.help || !args.preset) {
  console.log(`Usage: node scripts/export-design.mjs --preset <id> [options]

  --preset <id>       ${presetIds().join(", ")}
  --target web|a4     web: desktop frame in px (mirrors scaffold-page CSS); a4: book page in pt [web]
  --format spec|dtcg|penpot   [spec]
  --step <name>       penpot only: ${STEPS.join(", ")}
  --content <file>    content JSON (same as scaffold-page) for --step content
  --face/--display/--alt      typefaces (font-stack.mjs ids) [helvetica]
  --body-px, --line-px, --viewport <px> [16, body x 1.5, 1440], --max-width <rem> [72]
  --dpi <n>           a4 only: units per inch [72 = pt; 96 = px, e.g. 794 x 1123 boards]
  --accent, --ink, --paper, --tint <hex>   colour tokens
  --board <name>      board to read for --step collect
  --out <file>        write instead of printing`);
  process.exit(args.help ? 0 : 1);
}

let output;
try {
  const colors = Object.fromEntries(["accent", "ink", "paper", "tint"].filter((k) => args[k]).map((k) => [k, String(args[k])]));
  const spec = designSpec({
    preset: args.preset,
    target: args.target,
    face: args.face,
    display: args.display,
    alt: args.alt,
    bodyPx: args.bodyPx !== undefined ? num(args.bodyPx, "body-px") : undefined,
    linePx: args.linePx !== undefined ? num(args.linePx, "line-px") : undefined,
    viewport: args.viewport !== undefined ? num(args.viewport, "viewport") : undefined,
    dpi: args.dpi !== undefined ? num(args.dpi, "dpi") : undefined,
    maxWidth: args.maxWidth !== undefined ? num(args.maxWidth, "max-width") : undefined,
    colors,
  });
  const format = String(args.format);
  if (format === "spec") output = JSON.stringify(spec, null, 2);
  else if (format === "dtcg") output = JSON.stringify(toDtcg(spec), null, 2);
  else if (format === "penpot") {
    const step = String(args.step ?? "");
    if (!STEPS.includes(step)) throw new Error(`--step must be one of ${STEPS.join(", ")}`);
    if (step === "content") {
      if (!args.content) throw new Error("--step content needs --content <file>");
      output = contentStep(spec, JSON.parse(fs.readFileSync(String(args.content), "utf8")));
    } else if (step === "collect") output = collectStep(args.board ? String(args.board) : boardNameOf(spec));
    else output = { tokens: tokensStep, board: boardStep, components: componentsStep }[step](spec);
  } else throw new Error("--format must be spec, dtcg or penpot");
} catch (e) {
  die(e.message);
}

if (args.out) {
  fs.writeFileSync(String(args.out), output + "\n");
  console.error(`Wrote ${args.out}`);
} else console.log(output);
