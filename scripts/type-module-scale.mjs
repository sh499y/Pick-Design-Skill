#!/usr/bin/env node
/**
 * Type sizes whose line modules nest into the body module.
 * Usage: node type-module-scale.mjs --body-size 10 --body-leading 2 [--unit pt|px] [--css]
 */
import { parseArgs, num, printJson, die } from "./lib/cli.mjs";
import { typeScale, typeScaleCss } from "./lib/type-scale.mjs";

function help() {
  console.log(`Usage: node type-module-scale.mjs --body-size <n> --body-leading <n> [--unit pt|px] [--css]

Finds caption and display sizes that stay on the body line module (book p.52):
  captions: n caption lines = k body lines (e.g. 2 x 6/6 = 1 x 10/12, 3 x 7/8 = 2 x 9/12)
  display:  one display line = k body lines (e.g. 20/24 = 2 x 10/12)
Leading is kept between 0-25% of size for captions and 10-35% for display.
--css emits rem tokens (pt are converted at 96/72 px per pt, 16px root).`);
}

const args = parseArgs(process.argv, { defaults: { unit: "pt" } });
if (args.help || args.bodySize === undefined || args.bodyLeading === undefined) {
  help();
  process.exit(args.help ? 0 : 1);
}

const unit = String(args.unit);
if (!["pt", "px"].includes(unit)) die("--unit must be pt or px");
const bodySize = num(args.bodySize, "body-size");
const bodyLeading = num(args.bodyLeading, "body-leading");
const { M, captions, display, scale } = typeScale(bodySize, bodyLeading);

const bookAnchors = [
  { anchor: "10/2 body: 2 x 6/0 captions", ok: M === 12 && captions.some((c) => c.size === 6 && c.leading === 0) },
  { anchor: "10/2 body: 20/4 title", ok: M === 12 && display.some((c) => c.size === 20 && c.leading === 4) },
  { anchor: "9/3 body: 3 x 7/1 captions", ok: M === 12 && captions.some((c) => c.size === 7 && c.leading === 1) },
];

if (args.css) {
  console.log(typeScaleCss(scale, M, unit));
} else {
  printJson({
    unit,
    body: { size: bodySize, leading: bodyLeading, lineModule: M },
    recommended: scale,
    allCaptions: captions,
    allDisplay: display,
    bookAnchors: bookAnchors.filter(() => M === 12),
  });
}
