/** CSS / SVG emitters for grid models (presets.mjs presetModel or build-modular-grid v2 JSON). */
import { webTrim } from "./grid-model.mjs";

export const WEB_DEFAULTS = { bodySize: 1, lineHeight: 1.5, capHeight: 0.7, minCol: 11, maxWidth: 72, selector: null };

const r3 = (n) => Math.round(n * 1000) / 1000;
const fmt = (n, unit) => `${unit === "mm" ? Math.round(n * 100) / 100 : r3(n)}${unit}`;

export function columnChain(model) {
  const uniform = new Set(model.pt.columns).size === 1;
  if (!uniform) return [model.columns, 1];
  const chain = [model.columns];
  let c = model.columns;
  while (c > 1) {
    c = c % 2 === 0 ? c / 2 : 1;
    chain.push(c);
  }
  return chain;
}

function fieldClasses(sel, columns, rows) {
  const out = [];
  for (let c = 1; c <= columns; c++) {
    for (let r = 1; r <= rows; r++) {
      out.push({ c, r, rule: `${sel} > .field-${c}x${r} { grid-column: span ${c}; grid-row: span ${r}; }` });
    }
  }
  return out;
}

function spanClasses(sel, columns, rows) {
  const out = [];
  for (let n = 2; n <= columns; n++) out.push({ c: n, rule: `${sel} > .span-c${n} { grid-column: span ${n}; }` });
  for (let n = 2; n <= rows; n++) out.push({ r: n, rule: `${sel} > .span-r${n} { grid-row: span ${n}; }` });
  return out;
}

function header(model, extra = []) {
  return [
    `/* Müller-Brockmann modular grid: ${model.preset}${model.name ? ` (${model.name})` : ""}`,
    model.bookPages ? ` * Book scan pages: ${model.bookPages.join(", ")}; source: ${model.source}` : null,
    model.pt
      ? ` * Book geometry: columns ${model.pt.columns.join("/")} pt, gutter ${model.pt.columnGap} pt; rows ${[...new Set(model.pt.rows)].join("/")} pt, gutter ${model.pt.rowGap} pt; module ${model.pt.module} pt`
      : null,
    ...extra,
    ` */`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function emitWeb(model, options = {}) {
  const opts = { ...WEB_DEFAULTS, ...options };
  const sel = opts.selector || `.grid-${model.preset}`;
  const lh = opts.bodySize * opts.lineHeight;
  const trim = webTrim({ lineHeight: lh, fontSize: opts.bodySize, capHeight: opts.capHeight });
  const modulePt = model.pt.module;
  const colGap = (model.pt.columnGap / modulePt) * lh;
  const rowGap = model.gutterLines * lh + trim;
  const rowTrack = model.fieldLines * lh - trim;
  const overrideRows = model.pt.rows
    .map((pt, i) => ({ i, lines: Math.round((pt + model.pt.rowGap) / modulePt) - model.gutterLines }))
    .filter((r) => r.lines !== model.fieldLines);

  const fr = model.pt.columns.map((pt) => `minmax(0, ${r3(pt / Math.min(...model.pt.columns))}fr)`);
  const uniform = new Set(model.pt.columns).size === 1;
  const template = uniform ? `repeat(var(--cols), minmax(0, 1fr))` : fr.join(" ");
  const firstRow = overrideRows.find((r) => r.i === 0);
  const templateRows = firstRow
    ? `grid-template-rows: calc(${firstRow.lines} * var(--line-module) - var(--trim));\n  `
    : "";

  const chain = columnChain(model);
  const maxWidth = opts.maxWidth;
  const fields = fieldClasses(sel, model.columns, model.rows);
  const spans = spanClasses(sel, model.columns, model.rows);

  const textSpan = model.textColumns ? model.columns / model.textColumns : null;
  const breakpoints = chain.slice(1).map((cols) => {
    const prev = chain[chain.indexOf(cols) - 1];
    const threshold = prev * opts.minCol + (prev - 1) * colGap;
    const tooWide = [
      ...fields.filter((f) => f.c > cols).map((f) => `${sel} > .field-${f.c}x${f.r}`),
      ...spans.filter((s) => s.c > cols).map((s) => `${sel} > .span-c${s.c}`),
      ...(textSpan && textSpan > cols ? [`${sel} > .text-col`] : []),
    ];
    const lines = [`@container grid (max-width: ${r3(threshold)}rem) {`];
    if (uniform) lines.push(`  ${sel} { --cols: ${cols}; }`);
    else lines.push(`  ${sel} { grid-template-columns: minmax(0, 1fr); }`);
    if (tooWide.length || !uniform) {
      const targets = uniform ? tooWide : [`${sel} > *`];
      lines.push(`  ${targets.join(",\n  ")} { grid-column: 1 / -1; }`);
    }
    if (cols === 1) {
      lines.push(`  ${sel} { grid-template-rows: none; grid-auto-rows: auto; }`);
      lines.push(`  ${sel} > .field-media { height: calc(round(nearest, 100cqw / var(--media-ratio, 1.5), var(--line-module)) - var(--trim)); }`);
      lines.push(`  ${sel} > .field-empty, ${sel}.grid-overlay > * { display: none; }`);
    }
    lines.push(`}`);
    return lines.join("\n");
  });

  return `${header(model, [
    ` * Web mapping: ${opts.bodySize}rem / ${opts.lineHeight} body, module ${r3(lh)}rem, trim ${r3(trim)}rem`,
    ` * Columns collapse ${chain.join(" -> ")} below ${opts.minCol}rem per column`,
  ])}
.grid-wrap {
  container: grid / inline-size;
  max-width: ${r3(maxWidth)}rem;
  margin-inline: auto;
}

${sel} {
  --cols: ${model.columns};
  --line-module: ${r3(lh)}rem;
  --trim: ${r3(trim)}rem;
  --row-track: calc(${model.fieldLines} * var(--line-module) - var(--trim));
  --col-gap: ${r3(colGap)}rem;
  --row-gap: calc(${model.gutterLines} * var(--line-module) + var(--trim));
  display: grid;
  grid-template-columns: ${template};
  ${templateRows}grid-auto-rows: minmax(var(--row-track), auto);
  column-gap: var(--col-gap);
  row-gap: var(--row-gap);
}

${sel} > * { min-width: 0; }

/* Text inside fields: half the trim moves up, so picture edges meet cap height and baseline.
 * A shift (not text-box trim) stays the same whatever element comes first in the field.
 * Zero specificity so caption / title classes can set their own line-height. */
:where(${sel} .field-text) {
  line-height: var(--line-module);
  position: relative;
  top: calc(var(--trim) / -2);
  /* Text taller than its field grows the row by whole lines, never by a fraction. */
  margin-block-end: calc(-1 * var(--trim));
}

/* Size containment: a picture never grows its field rows; the grid decides its size. */
${sel} .field-media { margin: 0; contain: size; }
${sel} .field-media > img { display: block; width: 100%; height: 100%; object-fit: cover; }
${model.textColumns ? `\n${sel} > .text-col { grid-column: span ${textSpan}; }\n${sel} > .caption-col { grid-column: span ${model.columns / model.captionColumns}; }\n` : ""}
${fields.map((f) => f.rule).join("\n")}
${spans.map((s) => s.rule).join("\n")}
${breakpoints.join("\n\n")}
`;
}

export function emitPrint(model) {
  const u = model.unit;
  const sel = `.grid-${model.preset}`;
  const cols = model.tracks.columns.map((c) => fmt(c, u)).join(" ");
  const rows = model.tracks.rows.map((r) => fmt(r, u)).join(" ");
  const fields = fieldClasses(sel, model.columns, model.rows);
  const spans = spanClasses(sel, model.columns, model.rows);
  return `${header(model)}
@page { size: A4; margin: 0; }

.page {
  width: ${fmt(model.page.width, u)};
  height: ${fmt(model.page.height, u)};
  box-sizing: border-box;
  padding: ${fmt(model.margins.top, u)} ${fmt(model.margins.right, u)} ${fmt(model.margins.bottom, u)} ${fmt(model.margins.left, u)};
}

${sel} {
  --line-module: ${fmt(model.lineModule, u)};
  display: grid;
  width: ${fmt(model.typeArea.width, u)};
  height: ${fmt(model.typeArea.height, u)};
  grid-template-columns: ${cols};
  grid-template-rows: ${rows};
  column-gap: ${fmt(model.tracks.columnGap, u)};
  row-gap: ${fmt(model.tracks.rowGap, u)};
}

${sel} > * { min-width: 0; min-height: 0; }

${fields.map((f) => f.rule).join("\n")}
${spans.map((s) => s.rule).join("\n")}
`;
}

export function emitSvg(model) {
  const { page, margins, tracks } = model;
  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${page.width}${model.unit}" height="${page.height}${model.unit}" viewBox="0 0 ${page.width} ${page.height}">`,
    `<rect width="100%" height="100%" fill="#f7f7f5"/>`,
  ];
  let y = margins.top;
  tracks.rows.forEach((rh) => {
    let x = margins.left;
    tracks.columns.forEach((cw) => {
      out.push(`<rect x="${r3(x)}" y="${r3(y)}" width="${r3(cw)}" height="${r3(rh)}" fill="none" stroke="#c33" stroke-width="0.3"/>`);
      x += cw + tracks.columnGap;
    });
    y += rh + tracks.rowGap;
  });
  out.push(`</svg>`);
  return out.join("\n");
}
