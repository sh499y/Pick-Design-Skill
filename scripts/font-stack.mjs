#!/usr/bin/env node
/**
 * Font stack from the book's typefaces with free Google Fonts substitutes.
 *
 *   node scripts/font-stack.mjs --list
 *   node scripts/font-stack.mjs --face helvetica
 *   node scripts/font-stack.mjs --face garamond --display akzidenz --css
 *   node scripts/font-stack.mjs --pair helvetica,univers      # rejected: same style
 *   node scripts/font-stack.mjs --face helvetica --alt arimo  # use an alternative family
 */
import { parseArgs, printJson, die } from "./lib/cli.mjs";
import { loadTypefaces, buildFontStack } from "./lib/typefaces.mjs";

const args = parseArgs(process.argv, { defaults: {} });

if (args.help) {
  console.log(`Usage: node scripts/font-stack.mjs [options]
  --list                 List book faces, style groups and Google substitutes
  --face <id>            Body face (garamond, caslon, baskerville, bodoni, clarendon,
                         akzidenz-grotesk|berthold, times, helvetica, univers)
  --display <id>         Optional display face (must be a different style group)
  --pair <body,display>  Shorthand for --face + --display
  --alt <n|family>       Use alternative Google family for the body face
  --display-alt <n|fam>  Same for the display face
  --css | --html | --url Print only that part (default: full JSON)`);
  process.exit(0);
}

if (args.list) {
  const { faces, licensing } = loadTypefaces();
  printJson({
    licensing,
    faces: Object.entries(faces).map(([id, f]) => ({
      id,
      name: f.name,
      style_group: f.style_group,
      classification: f.classification,
      google: f.substitute.family,
      alternatives: (f.alternatives ?? []).map((a) => a.family),
      best_for: f.best_for,
    })),
  });
  process.exit(0);
}

let face = args.face;
let display = args.display;
if (args.pair) [face, display] = String(args.pair).split(",").map((s) => s.trim());
if (!face) die("Missing --face (or --pair). Use --list to see faces.");

let res;
try {
  res = buildFontStack({ face, display, alt: args.alt, displayAlt: args.displayAlt });
} catch (e) {
  die(e.message);
}
for (const w of res.warnings) console.error(`warning: ${w}`);

if (args.css) console.log(res.css);
else if (args.html) console.log(res.html);
else if (args.url) console.log(res.url);
else printJson(res);
