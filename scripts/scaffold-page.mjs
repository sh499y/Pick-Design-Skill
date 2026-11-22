#!/usr/bin/env node
/**
 * Scaffold a Swiss grid web page: index.html + styles.css from a book preset, a book typeface
 * (Google Fonts substitute) and a content JSON.
 *
 *   node scripts/scaffold-page.mjs --preset 20 --face helvetica --out site/
 *   node scripts/scaffold-page.mjs --preset 32 --face garamond --display akzidenz \
 *     --content examples/article-32/content.json --out examples/article-32
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, parseArgs, num, die } from "./lib/cli.mjs";
import { presetIds, presetModel } from "./lib/presets.mjs";
import { emitWeb } from "./lib/emit-grid.mjs";
import { typeScale, typeScaleCss } from "./lib/type-scale.mjs";
import { buildFontStack } from "./lib/typefaces.mjs";
import { spanRatio } from "./lib/media-ratio.mjs";

const TEMPLATES = path.join(ROOT, "templates");

function help() {
  console.log(`Usage: node scripts/scaffold-page.mjs --preset <id> --out <dir> [options]

  --preset <id>        Grid preset: ${presetIds().join(", ")}
  --face <id>          Body face from the book [helvetica]; see font-stack.mjs --list
  --display <id>       Optional display face (different style group)
  --alt <n|family>     Alternative Google family for the body face
  --body-px <n>        Body size in px [16]
  --line-px <n>        Line module in px [body x 1.5, rounded to a multiple of 4]
  --title-style <1-8>  Default title placement from the book (scan p.40-41) [3]
  --content <file>     Content JSON (see templates/content.schema.md); demo content if omitted
  --max-width <rem>    Widest type area [72]
  --min-col <rem>      Narrowest column before collapsing [11]
  --force              Overwrite existing files in --out`);
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const paragraphs = (text) =>
  String(text)
    .split(/\n{2,}/)
    .map((p) => `<p>${esc(p.trim())}</p>`)
    .join("\n");

function demoContent(model) {
  const C = model.columns;
  const textSpan = model.textColumns ? C / model.textColumns : Math.min(2, C);
  const lorem =
    "The grid makes it possible to bring together all elements of design: type, photograph, drawing, colour. It is a means of creating order, and order lends credibility to the information.\n\nThe fewer the differences in the size of the illustrations, the quieter the impression created by the design.";
  const blocks = [
    { type: "title", text: model.name, span: [C, 1] },
    { type: "text", text: lorem, span: [textSpan, Math.min(2, model.rows)], class: "ragged" },
    { type: "image", alt: "", caption: "Picture on whole fields; edges meet cap height and baseline.", span: [Math.max(1, C - textSpan), Math.min(2, model.rows)] },
  ];
  for (let c = 0; c < C; c++) blocks.push({ type: "image", alt: "", span: [1, 1] });
  return { lang: "en", title: model.name, blocks };
}

function renderBlock(b, model, opts) {
  const [c, r] = b.span ?? [1, 1];
  if (c > model.columns || r > model.rows) throw new Error(`Block span ${c}x${r} exceeds the ${model.columns}x${model.rows} grid`);
  const cls = [`field-${c}x${r}`, b.class].filter(Boolean);
  const ind = "        ";
  switch (b.type) {
    case "title": {
      const style = b.style ?? opts.titleStyle;
      const tag = b.level ? `h${b.level}` : "h1";
      const sub = b.subtitle ? `\n${ind}  <p class="title-6">${esc(b.subtitle)}</p>` : "";
      return `${ind}<header class="${[...cls, "field-text"].join(" ")}">\n${ind}  <${tag} class="title-${style}">${esc(b.text)}</${tag}>${sub}\n${ind}</header>`;
    }
    case "text": {
      const body = b.html ?? paragraphs(b.text ?? "");
      const head = b.heading ? `<h2 class="${b.headingClass ?? "subtitle"}">${esc(b.heading)}</h2>\n` : "";
      return `${ind}<section class="${[...cls, "field-text"].join(" ")}">\n${head}${body}\n${ind}</section>`;
    }
    case "caption":
      return `${ind}<p class="${[...cls, "field-text", "caption"].join(" ")}">${esc(b.text)}</p>`;
    case "image": {
      const ratio = spanRatio(model, c, r);
      const media = b.src
        ? `<img src="${esc(b.src)}" alt="${esc(b.alt ?? "")}" loading="lazy">`
        : `<div class="placeholder" role="img" aria-label="${esc(b.alt || `Picture ${c}x${r} fields`)}">${c}×${r}</div>`;
      const cap = b.caption ? `\n${ind}  <figcaption class="caption">${esc(b.caption)}</figcaption>` : "";
      return `${ind}<figure class="${[...cls, "field-media"].join(" ")}" style="--media-ratio: ${ratio}">\n${ind}  ${media}${cap}\n${ind}</figure>`;
    }
    case "empty":
      return `${ind}<div class="${[...cls, "field-empty"].join(" ")}" aria-hidden="true"></div>`;
    case "html":
      return `${ind}<div class="${cls.join(" ")}">${b.html}</div>`;
    default:
      throw new Error(`Unknown block type "${b.type}" (title, text, caption, image, empty, html)`);
  }
}

export function scaffold(options) {
  const opts = {
    face: "helvetica",
    bodyPx: 16,
    titleStyle: 3,
    maxWidth: 72,
    minCol: 11,
    ...Object.fromEntries(Object.entries(options).filter(([, v]) => v !== undefined)),
  };
  const model = presetModel(String(opts.preset), "mm");
  const bodyPx = Number(opts.bodyPx);
  const linePx = opts.linePx ? Number(opts.linePx) : Math.round((bodyPx * 1.5) / 4) * 4;
  if (linePx <= bodyPx) throw new Error(`--line-px (${linePx}) must be larger than --body-px (${bodyPx})`);
  const fonts = buildFontStack({ face: opts.face, display: opts.display, alt: opts.alt, displayAlt: opts.displayAlt });
  const { M, scale } = typeScale(bodyPx, linePx - bodyPx);

  const content = opts.content ?? demoContent(model);
  const gridClass = `grid-${model.preset}`;
  const gridCss = emitWeb(model, {
    bodySize: bodyPx / 16,
    lineHeight: linePx / bodyPx,
    capHeight: fonts.body.capHeight,
    minCol: Number(opts.minCol),
    maxWidth: Number(opts.maxWidth),
  });
  const read = (f) => fs.readFileSync(path.join(TEMPLATES, f), "utf8");

  const css = [
    `/* Generated by scripts/scaffold-page.mjs: preset ${model.preset}, ${fonts.body.name} → ${fonts.body.family}` +
      (fonts.display.face !== fonts.body.face ? `, display ${fonts.display.name} → ${fonts.display.family}` : "") +
      `, ${bodyPx}/${linePx} px */`,
    fonts.css,
    typeScaleCss(scale, M, "px"),
    content.theme ? `:root { ${Object.entries(content.theme).map(([k, v]) => `--${k}: ${v};`).join(" ")} }` : "",
    read("patterns.css"),
    read("page-shell.css"),
    gridCss,
  ]
    .filter(Boolean)
    .join("\n\n");

  const blocks = content.blocks.map((b) => renderBlock(b, model, opts)).join("\n");
  const slots = {
    lang: esc(content.lang ?? "en"),
    title: esc(content.title ?? model.name),
    fontLinks: fonts.html.split("\n").join("\n  "),
    gridClass: `${gridClass}${model.captionLines ? " has-gutter-captions" : ""}`,
    columns: String(model.columns),
    rows: String(model.rows),
    blocks,
  };
  const html = read("page.html").replace(/\{\{(\w+)\}\}/g, (_, k) => slots[k] ?? "");

  return { html, css, model, fonts, warnings: fonts.warnings };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const args = parseArgs(process.argv, { defaults: {} });
  if (args.help) {
    help();
    process.exit(0);
  }
  if (!args.preset || !args.out) {
    help();
    process.exit(1);
  }
  let res;
  try {
    const content = args.content ? JSON.parse(fs.readFileSync(String(args.content), "utf8")) : undefined;
    res = scaffold({
      preset: args.preset,
      face: args.face,
      display: args.display,
      alt: args.alt,
      displayAlt: args.displayAlt,
      bodyPx: args.bodyPx !== undefined ? num(args.bodyPx, "body-px") : undefined,
      linePx: args.linePx !== undefined ? num(args.linePx, "line-px") : undefined,
      titleStyle: args.titleStyle !== undefined ? num(args.titleStyle, "title-style") : undefined,
      maxWidth: args.maxWidth !== undefined ? num(args.maxWidth, "max-width") : undefined,
      minCol: args.minCol !== undefined ? num(args.minCol, "min-col") : undefined,
      content,
    });
  } catch (e) {
    die(e.message);
  }
  const out = path.resolve(String(args.out));
  fs.mkdirSync(out, { recursive: true });
  for (const [file, data] of [["index.html", res.html], ["styles.css", res.css]]) {
    const p = path.join(out, file);
    if (fs.existsSync(p) && !args.force) die(`${p} exists; pass --force to overwrite`);
    fs.writeFileSync(p, data);
  }
  for (const w of res.warnings) console.error(`warning: ${w}`);
  console.log(JSON.stringify({ out, preset: res.model.preset, grid: `${res.model.columns}x${res.model.rows}`, body: res.fonts.body.family, display: res.fonts.display.family }, null, 2));
}
