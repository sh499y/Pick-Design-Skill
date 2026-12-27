#!/usr/bin/env node
/**
 * Audit a rendered web page in headless Chrome (DevTools protocol over a pipe, no dependencies).
 *
 *   node scripts/audit-web.mjs --in site/index.html [--widths 1440,800,390] [--shots dir] [--json]
 *
 * Errors: horizontal overflow, body type not matching its tokens, clipped text, low contrast,
 * missing alt, not exactly one h1, separator lines. Warnings: baselines off the line grid, lines over 75 letters,
 * more than 6 type sizes. Exit code 1 when there are errors. file:// or http(s):// input.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";
import { ROOT, parseArgs, die } from "./lib/cli.mjs";
import { findBrowser } from "./lib/browser.mjs";

/** Runs inside the page. Must be self-contained: it is serialised with toString(). */
function probe() {
  const errors = [], warnings = [];
  const root = document.documentElement;
  const css = (e, p) => getComputedStyle(e).getPropertyValue(p).trim();
  const px = (v) => { const e = document.createElement("div"); e.style.cssText = `position:absolute;width:${v}`; document.body.append(e); const w = e.getBoundingClientRect().width; e.remove(); return w; };
  const name = (e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/)[0] : ""} "${e.textContent.trim().replace(/\s+/g, " ").slice(0, 32)}"`;
  const visible = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.bottom + scrollY > 0 && css(e, "visibility") !== "hidden"; };

  const over = root.scrollWidth - root.clientWidth;
  if (over > 1) errors.push(`horizontal overflow: ${over}px`);
  if (document.querySelectorAll("h1").length !== 1) errors.push(`expected one h1, found ${document.querySelectorAll("h1").length}`);
  for (const i of document.querySelectorAll("img:not([alt])")) errors.push(`image without alt: ${i.getAttribute("src")}`);

  for (const e of document.querySelectorAll("body *")) {
    if (e.closest(".grid-overlay") || !visible(e)) continue;
    const s = getComputedStyle(e);
    const side = (k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== "none" && !/, 0\)$/.test(s[`border${k}Color`]);
    const oneSided = (side("Top") || side("Bottom")) && !(side("Left") && side("Right"));
    const painted = /inset/.test(s.boxShadow) || (/gradient/.test(s.backgroundImage) && /[ ](1|2)px/.test(s.backgroundSize));
    if (e.tagName === "HR" || oneSided || painted) errors.push(`separator line on ${name(e)}`);
  }

  const sizeToken = css(root, "--size-body") || css(root, "--body");
  if (sizeToken) {
    const want = px(sizeToken), got = parseFloat(css(document.body, "font-size"));
    if (Math.abs(want - got) > 0.5) errors.push(`body is ${got}px but the token says ${want}px`);
  }

  const texts = [...document.querySelectorAll("body *")].filter((e) =>
    visible(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && !e.closest("script,style,.skip,[aria-hidden=true]"));

  const rgb = (c) => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : null; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const background = (e) => { for (; e; e = e.parentElement) { const c = rgb(css(e, "background-color")); if (c && (c[3] ?? 1) > 0.9) return c; } return [255, 255, 255]; };

  const sizes = new Set();
  for (const e of texts) {
    const size = parseFloat(css(e, "font-size"));
    sizes.add(Math.round(size));
    const fg = rgb(css(e, "color"));
    if (fg) {
      const [a, b] = [lum(fg), lum(background(e))].sort((x, y) => y - x);
      const ratio = (a + 0.05) / (b + 0.05);
      const need = size >= 24 || (size >= 18.66 && +css(e, "font-weight") >= 700) ? 3 : 4.5;
      if (ratio < need) errors.push(`contrast ${ratio.toFixed(2)} < ${need}: ${name(e)}`);
    }
    const r = e.getBoundingClientRect();
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      if (/hidden|clip/.test(css(p, "overflow-y")) && r.bottom > p.getBoundingClientRect().bottom + 2) { errors.push(`clipped text: ${name(e)}`); break; }
    }
    if (e.matches("p, li") && size < 24) {
      const range = document.createRange(); range.selectNodeContents(e);
      const lines = new Set([...range.getClientRects()].map((q) => Math.round(q.top))).size;
      const chars = e.textContent.trim().replace(/\s+/g, " ").length;
      if (lines > 2 && chars / (lines - 0.5) > 75) warnings.push(`measure about ${Math.round(chars / (lines - 0.5))} letters: ${name(e)}`);
    }
  }
  if (sizes.size > 6) warnings.push(`${sizes.size} type sizes (${[...sizes].sort((a, b) => a - b).join(", ")}px); aim for 6 or fewer`);

  // Baselines: every text baseline should fall on one line grid. Form controls are centred, so skipped.
  const lineToken = css(root, "--line-module") || css(root, "--line");
  if (lineToken) {
    const M = px(lineToken);
    const found = [];
    for (const e of texts) {
      if (e.closest("button,input,select,textarea,.button") || /flex|grid/.test(css(e, "display"))) continue;
      const mark = document.createElement("span");
      mark.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
      e.prepend(mark);
      const y = mark.getBoundingClientRect().top + scrollY;
      mark.remove();
      found.push({ e, r: ((y % M) + M) % M, body: e.matches("p,li") && css(e, "font-size") === css(document.body, "font-size") });
    }
    const dist = (a, b) => Math.min(Math.abs(a - b), M - Math.abs(a - b));
    const base = found.filter((f) => f.body);
    if (base.length) {
      const ref = base.map((f) => f.r).sort((a, b) => base.filter((x) => dist(x.r, b) <= 1).length - base.filter((x) => dist(x.r, a) <= 1).length)[0];
      const off = found.filter((f) => dist(f.r, ref) > 2.5);
      if (off.length) warnings.push(`baselines off the ${M}px grid: ${off.length}/${found.length}, e.g. ${off.slice(0, 4).map((f) => `${name(f.e)} (${(f.r - ref).toFixed(1)}px)`).join("; ")}`);
    }
  }
  return { errors: [...new Set(errors)], warnings: [...new Set(warnings)] };
}

async function connect(bin) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "audit-web-"));
  const chrome = spawn(bin, ["--headless", "--disable-gpu", "--hide-scrollbars", "--remote-debugging-pipe", `--user-data-dir=${dir}`, "about:blank"], { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] });
  let id = 0, buf = "";
  const waiting = new Map();
  chrome.stdio[4].on("data", (d) => {
    buf += d;
    for (let i; (i = buf.indexOf("\0")) >= 0; buf = buf.slice(i + 1)) {
      const m = JSON.parse(buf.slice(0, i));
      waiting.get(m.id)?.(m);
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const n = ++id;
    const timer = setTimeout(() => reject(new Error(`${method} timed out`)), 30000);
    waiting.set(n, (m) => { clearTimeout(timer); waiting.delete(n); m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result); });
    chrome.stdio[3].write(JSON.stringify({ id: n, method, params, sessionId }) + "\0");
  });
  const close = async () => {
    const exited = new Promise((r) => chrome.once("exit", r));
    chrome.kill();
    await exited;
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
  };
  return { send, close };
}

export async function auditWeb(input, { widths = [1440, 800, 390], shots } = {}) {
  const browser = findBrowser();
  if (!browser || browser.kind !== "chrome") throw new Error("audit-web needs Chrome or Chromium (set CHROME_BIN)");
  const url = /^(https?|file):/.test(input) ? input : pathToFileURL(path.resolve(input)).href;
  const { send, close } = await connect(browser.bin);
  try {
    const { targetInfos } = await send("Target.getTargets");
    const { sessionId } = await send("Target.attachToTarget", { targetId: targetInfos.find((t) => t.type === "page").targetId, flatten: true });
    const report = [];
    for (const width of widths) {
      await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: false }, sessionId);
      await send("Page.navigate", { url }, sessionId);
      const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId)).result.value;
      await new Promise((r) => setTimeout(r, 300));
      // Load lazy images and fonts before measuring.
      const height = await evaluate(`(async () => { document.querySelectorAll("img[loading=lazy]").forEach((i) => (i.loading = "eager"));
        await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); await document.fonts.ready; return document.documentElement.scrollHeight; })()`);
      report.push({ width, ...(await evaluate(`(${probe})()`)) });
      if (shots) {
        fs.mkdirSync(shots, { recursive: true });
        const s = await send("Page.captureScreenshot", { captureBeyondViewport: true, clip: { x: 0, y: 0, width, height, scale: 1 } }, sessionId);
        fs.writeFileSync(path.join(shots, `${width}.png`), Buffer.from(s.data, "base64"));
      }
    }
    return report;
  } finally {
    await close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.join(ROOT, "scripts", "audit-web.mjs")) {
  const args = parseArgs(process.argv, { defaults: { widths: "1440,800,390" } });
  if (args.help || !args.in) {
    console.log("Usage: node scripts/audit-web.mjs --in page.html [--widths 1440,800,390] [--shots dir] [--json]");
    process.exit(args.help ? 0 : 1);
  }
  try {
    const report = await auditWeb(String(args.in), { widths: String(args.widths).split(",").map(Number), shots: args.shots });
    if (args.json) console.log(JSON.stringify(report, null, 2));
    else for (const r of report) {
      console.log(`${r.width}px: ${r.errors.length} errors, ${r.warnings.length} warnings`);
      for (const e of r.errors) console.log(`  ERROR ${e}`);
      for (const w of r.warnings) console.log(`  warn  ${w}`);
    }
    process.exit(report.some((r) => r.errors.length) ? 1 : 0);
  } catch (e) {
    die(e.message);
  }
}
