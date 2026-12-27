#!/usr/bin/env node
/**
 * Scaffold a screen-first Swiss page (templates/web.css) from a content JSON.
 *
 *   node scripts/scaffold-web.mjs --content examples/web-studio/content.json --out examples/web-studio
 *
 * Schema: templates/web.schema.md. Fonts: TeX Gyre Heros (self-hosted, default) or any --face
 * from the typeface catalog (Google Fonts).
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, parseArgs, die } from "./lib/cli.mjs";
import { buildFontStack } from "./lib/typefaces.mjs";

const TEMPLATES = path.join(ROOT, "templates");
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const href = (s) => (/^\s*(javascript|data|vbscript):/i.test(String(s ?? "")) ? "#" : esc(s ?? "#"));
const paras = (t) => String(t ?? "").split(/\n{2,}/).map((p) => `<p>${esc(p.trim())}</p>`).join("\n");

// Metric overrides put the baseline at (line + cap) / 2, which the shift formula relies on.
const HEROS_CSS = [["regular", 400, "normal"], ["italic", 400, "italic"], ["bold", 700, "normal"]]
  .map(([file, weight, style]) => `@font-face { font-family: "Heros"; src: url("fonts/texgyreheros-${file}.otf") format("opentype");
  font-weight: ${weight}; font-style: ${style}; font-display: swap;
  ascent-override: 97%; descent-override: 24%; line-gap-override: 0%; }`)
  .join("\n") + `
:root { --font-body: "Heros", "Helvetica Neue", Helvetica, Arial, sans-serif; --font-display: var(--font-body);
  --cap: 0.73; --weight-regular: 400; --weight-bold: 700; --weight-display: 700; }`;

function fonts(face) {
  if (!face || face === "heros") return { links: "", css: HEROS_CSS, selfHosted: true };
  const f = buildFontStack({ face });
  return { links: f.html, css: `${f.css}\n:root { --cap: ${f.body.capHeight}; }`, selfHosted: false };
}

const linked = (it) => (it.href ? `<a href="${href(it.href)}">${esc(it.title)}</a>` : esc(it.title));

// Phone crop: --ratio-s and --focus apply below 36rem; phone.src swaps the file for a redrawn one.
const PHONE = "(max-width: 35.99rem)";
function picture(m, ratio, phoneRatio, eager) {
  const { src, focus, ratio: own } = m.phone ?? {};
  const vars = [`--ratio: ${Number(m.ratio ?? ratio)}`, `--ratio-s: ${Number(own ?? phoneRatio)}`];
  if (/^[\w\s.%-]+$/.test(focus ?? "")) vars.push(`--focus: ${focus}`);
  const img = `<img src="${esc(m.src)}" alt="${esc(m.alt)}" style="${vars.join("; ")}"${eager ? "" : ' loading="lazy"'}>`;
  return src ? `<picture><source media="${PHONE}" srcset="${esc(encodeURI(src))}">${img}</picture>` : img;
}

/** Rough width of bold grotesque text in em, tracking included. */
const WIDTHS = [[/[ijl.,:;'’!|I]/, 0.29], [/[tfr()[\]\s-]/, 0.37], [/[mwMW@%—]/, 0.9], [/\p{Lu}/u, 0.73], [/[acekosvxyz]/, 0.57]];
export const textWidth = (t) =>
  [...t.normalize("NFD").replace(/\p{M}/gu, "")].reduce((w, c) => w + (WIDTHS.find(([re]) => re.test(c))?.[1] ?? 0.615) - 0.035, 0);

/** Phone titles are sized so that their longest word fits the column: its width in em. */
export const longestWord = (t) => Number(Math.max(1, ...String(t ?? "").split(/\s+/).map(textWidth)).toFixed(2));
/** The page title also keeps to about four lines, unless that would push it under 48 px. */
export const titleFit = (t) => Math.max(longestWord(t), Number(Math.min(textWidth(String(t)) / 4, 7).toFixed(2)), 3);

const head = (label, note) => `<h2 class="c-1-6 label">${esc(label)}</h2>${note ? `\n<p class="c-7-6">${esc(note)}</p>` : ""}`;

// Pairs of 7 + 5 columns, mirrored on every second pair; ratios give both cards one height.
const CARD = [["c-7", 1.43], ["c-5", 1], ["c-5", 1], ["c-7", 1.43]];

/** Phone slots: one full-bleed picture, a pair of halves, one set off to a side; mirrored every second round. */
export function phoneSlot(i, count, even) {
  if (even) return count % 2 && i === 0 ? ["p-full", 1] : ["p-half", 0.8];
  const k = i % 4;
  if (k === 0) return ["p-full", 0.8];
  if (k === 3 || (k === 1 && i === count - 1)) return [Math.floor(i / 4) % 2 ? "p-left" : "p-right", 1.43];
  return ["p-half", 1];
}

const SECTIONS = {
  cards: (s) => `${head(s.label, s.note)}
<ul class="grid cards">
${s.items.map((it, i) => {
    const [span, ratio] = s.even ? ["c-4", 0.8] : i === s.items.length - 1 && i % 2 === 0 ? ["c-1-6", 1.4] : CARD[i % 4];
    const [slot, phoneRatio] = phoneSlot(i, s.items.length, s.even);
    return `<li class="${span} card ${slot}"><div class="media">${picture(it, ratio, phoneRatio)}</div>
<h3 class="h3">${linked(it)}</h3><p class="small">${esc(it.meta)}</p></li>`;
  }).join("\n")}
</ul>`,
  list: (s) => `<h2 class="c-1-3 label">${esc(s.label)}</h2>
<ol class="c-4-9 index tabular">
${s.items.map((it, i) => `<li><span>${String(i + 1).padStart(2, "0")}</span><h3 class="h3">${linked(it)}</h3><p class="note">${esc(it.meta)}</p>${it.year ? `<span class="year">${esc(it.year)}</span>` : ""}</li>`).join("\n")}
</ol>`,
  text: (s) => `<h2 class="c-1-3 label">${esc(s.label)}</h2>
<div class="c-4-9">${s.lead ? `\n<p class="lead">${esc(s.lead)}</p>` : ""}
<div class="grid">${s.body ? `<div class="c-1-6 prose">${paras(s.body)}</div>` : ""}</div>
</div>`,
};

const more = (label, url) => `<a class="more" href="${href(url)}">${esc(label)} <span aria-hidden="true">→</span></a>`;

const contact = (l) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(l) ? `mailto:${l}` : /^\+?[\d\s()-]+$/.test(l) && l.replace(/\D/g, "").length >= 9 ? `tel:${l.replace(/[^\d+]/g, "")}` : null);

function footerGroup([label, lines], i) {
  const body = lines.map((l) => (contact(l) ? `<p><a href="${esc(contact(l))}">${esc(l)}</a></p>` : `<p>${esc(l)}</p>`)).join("");
  return `<div class="${i === 0 ? "c-1-6" : "c-3"}${lines.some(contact) ? " contact" : ""}"><p class="small">${esc(label)}</p>${body}</div>`;
}

function section(s, eager) {
  if (s.type === "media")
    return `<figure class="section"><div class="wrap"><div class="media">${picture(s, 2.2, Math.min(s.ratio ?? 2.2, 1), eager === true)}${s.caption ? `<figcaption class="small">${esc(s.caption)}</figcaption>` : ""}</div></div></figure>`;
  if (s.type === "statement")
    return `<section class="statement"><div class="wrap"><p class="title" style="--fit: ${longestWord(s.text)}">${esc(s.text)}</p>${s.action ? `\n${more(s.action, s.href)}` : ""}</div></section>`;
  const render = SECTIONS[s.type];
  if (!render) throw new Error(`Unknown section type "${s.type}" (media, cards, list, text, statement)`);
  return `<section class="section"${s.id ? ` id="${esc(s.id)}"` : ""}><div class="wrap"><div class="grid">
${render(s)}
</div></div></section>`;
}

export function scaffoldWeb({ content, face }) {
  if (!content?.hero?.title) throw new Error("content.hero.title is required");
  const font = fonts(face);
  const h = content.hero;
  // A picture that opens the page belongs to the hero, so a phone can set it right under the title.
  const [first, ...others] = content.sections ?? [];
  const lead = first?.type === "media" ? first : null;
  const rest = lead ? others : content.sections ?? [];
  const nav = content.nav ?? [];
  const accents = content.theme ? `:root { ${Object.entries(content.theme).map(([k, v]) => `--${k}: ${v};`).join(" ")} }` : "";
  const css = [fs.readFileSync(path.join(TEMPLATES, "web.css"), "utf8"), font.css, accents].filter(Boolean).join("\n\n");
  const html = `<!doctype html>
<html lang="${esc(content.lang ?? "en")}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(content.title ?? content.brand)}</title>
<meta name="description" content="${esc(content.description ?? h.lead ?? h.title)}">
${font.links ? `${font.links}\n` : ""}<link rel="stylesheet" href="styles.css">
</head>
<body>
<a class="skip" href="#main">${esc(content.skip ?? "Skip to content")}</a>
<header class="masthead"><div class="wrap"><div class="grid">
<a class="brand" href="./">${esc(content.brand)}</a>
${nav.length ? `<button class="menu" type="button" popovertarget="menu">${esc(content.menu ?? "Menu")}</button>
<nav id="menu" popover aria-label="${esc(content.menu ?? "Menu")}"><button class="menu" type="button" popovertarget="menu" popovertargetaction="hide">${esc(content.close ?? "Close")}</button>
<ul style="--fit: ${Math.max(...nav.map((n) => longestWord(n.label)))}">${nav.map((n) => `<li><a href="${href(n.href)}"${n.current ? ' aria-current="page"' : ""}>${esc(n.label)}</a></li>`).join("")}</ul></nav>` : ""}
</div></div></header>
<main id="main">
<div class="hero${lead ? " pictured" : ""}"><div class="wrap">
<h1 class="display" style="--fit: ${titleFit(h.title)}">${esc(h.title)}</h1>
<div class="grid">
<dl class="c-1-3 meta">${(h.meta ?? []).map(([k, v]) => `<div><dt class="label">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
<div class="c-7-6 intro">${h.lead ? `<p class="lead">${esc(h.lead)}</p>` : ""}${h.action ? more(h.action, h.href) : ""}</div>
</div>
</div>${lead ? `\n${section(lead, true)}` : ""}</div>
${rest.map((s) => section(s)).join("\n")}
</main>
<footer class="colophon" id="kontakt"><div class="wrap"><div class="grid">
${(content.footer ?? []).map(footerGroup).join("\n")}
</div></div></footer>
<script>const menu = document.getElementById("menu"), shut = () => menu?.matches(":popover-open") && menu.hidePopover();
menu?.addEventListener("click", (e) => e.target.closest("a") && shut());
matchMedia("(min-width: 48rem)").addEventListener("change", shut);
addEventListener("keydown", (e) => { if (e.key === "g" && !/input|textarea/i.test(e.target.tagName)) document.documentElement.classList.toggle("show-grid"); });
if (location.search.includes("grid")) document.documentElement.classList.add("show-grid");</script>
</body>
</html>
`;
  return { html, css, selfHosted: font.selfHosted };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.join(ROOT, "scripts", "scaffold-web.mjs")) {
  const args = parseArgs(process.argv, { defaults: {} });
  if (args.help || !args.content || !args.out) {
    console.log("Usage: node scripts/scaffold-web.mjs --content content.json --out dir [--face heros|helvetica|…] [--force]");
    process.exit(args.help ? 0 : 1);
  }
  try {
    const res = scaffoldWeb({ content: JSON.parse(fs.readFileSync(String(args.content), "utf8")), face: args.face });
    const out = path.resolve(String(args.out));
    fs.mkdirSync(out, { recursive: true });
    for (const [file, data] of [["index.html", res.html], ["styles.css", res.css]]) {
      const p = path.join(out, file);
      if (fs.existsSync(p) && !args.force) die(`${p} exists; pass --force to overwrite`);
      fs.writeFileSync(p, data);
    }
    if (res.selfHosted) fs.cpSync(path.join(TEMPLATES, "fonts"), path.join(out, "fonts"), { recursive: true });
    console.log(out);
  } catch (e) {
    die(e.message);
  }
}
