#!/usr/bin/env node
/**
 * Nested type sizes sharing a vertical module.
 * Usage: node type-module-scale.mjs --body-size 10 --body-leading 2
 */
import { parseArgs, num, printJson } from "./lib/cli.mjs";

function help() {
  console.log(`Usage: node type-module-scale.mjs --body-size <pt> --body-leading <pt> [--levels <n=5>] [--css]

Finds caption/title sizes whose line modules nest into the body module.
Book examples: 6pt×2 solid ↔ 10+2; 20+4 ↔ 2×(10+2).`);
}

function candidates(bodyModule, levels) {
  const out = [];
  // Divisors: n small lines per body module
  for (let n = 1; n <= 4; n++) {
    if (bodyModule % n !== 0) continue;
    const smallModule = bodyModule / n;
    // solid (leading 0) and small leadings
    for (const lead of [0, 1, 2]) {
      const size = smallModule - lead;
      if (size >= 5 && size <= bodyModule) {
        out.push({
          role: n === 1 ? "same-module" : "caption-like",
          size,
          leading: lead,
          lineModule: smallModule,
          linesPerBodyModule: n,
          note: `${n} × (${size}+${lead}) = ${bodyModule}`,
        });
      }
    }
  }
  // Multiples: title lines spanning k body modules
  for (let k = 2; k <= Math.min(4, levels); k++) {
    const titleModule = bodyModule * k;
    for (const lead of [2, 4, 6, 8]) {
      const size = titleModule - lead;
      if (size >= bodyModule && size <= titleModule * 1.5) {
        out.push({
          role: "title-like",
          size,
          leading: lead,
          lineModule: titleModule,
          bodyLinesPerTitleLine: k,
          note: `${size}+${lead} = ${titleModule} = ${k} × ${bodyModule}`,
        });
      }
    }
  }
  // Deduplicate by size+leading
  const seen = new Set();
  return out.filter((c) => {
    const key = `${c.role}:${c.size}:${c.leading}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function toCss(bodySize, bodyLeading, bodyModule, items) {
  const lines = [
    `:root {`,
    `  --body-size: ${bodySize}px;`,
    `  --body-leading-extra: ${bodyLeading}px;`,
    `  --line-module: ${bodyModule}px;`,
    `  --step-0: ${bodySize}px;`,
  ];
  items.slice(0, 8).forEach((c, i) => {
    lines.push(`  --step-${i + 1}: ${c.size}px; /* ${c.role}: ${c.note} */`);
  });
  lines.push(`}`);
  lines.push(`body { font-size: var(--step-0); line-height: calc(var(--line-module) / var(--step-0)); }`);
  return lines.join("\n");
}

const args = parseArgs(process.argv, { defaults: { levels: "5" } });
if (args.help || args.bodySize === undefined || args.bodyLeading === undefined) {
  help();
  process.exit(args.help ? 0 : 1);
}

const bodySize = num(args.bodySize, "body-size");
const bodyLeading = num(args.bodyLeading, "body-leading");
const levels = num(args.levels, "levels");
const bodyModule = bodySize + bodyLeading;
const items = candidates(bodyModule, levels);

const bookAnchors = [
  { match: "6/0 ×2", ok: items.some((i) => i.size === 6 && i.leading === 0 && i.linesPerBodyModule === 2) },
  { match: "20/4", ok: items.some((i) => i.size === 20 && i.leading === 4) },
];

const result = {
  body: { size: bodySize, leading: bodyLeading, lineModule: bodyModule },
  candidates: items,
  bookAnchors,
};

if (args.css) {
  console.log(toCss(bodySize, bodyLeading, bodyModule, items));
} else {
  printJson(result);
}
