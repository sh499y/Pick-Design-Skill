#!/usr/bin/env node
/**
 * Screenshot an HTML file with a headless Chromium (or Firefox) at a fixed size.
 *
 *   node bench/ab/scripts/shoot.mjs --in poster.html --out poster.png [--size 794x1123]
 *
 * Finds the browser in $CHROME_BIN, the Playwright cache (chrome-headless-shell),
 * or on PATH (google-chrome, chromium, chromium-browser, firefox).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

function args(argv) {
  const out = { size: "794x1123" };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--in") out.in = argv[++i];
    else if (a === "--out") out.out = argv[++i];
    else if (a === "--size") out.size = argv[++i];
    else if (a === "--help" || a === "-h") out.help = true;
  }
  return out;
}

function onPath(bin) {
  const r = spawnSync("sh", ["-c", `command -v ${bin}`], { encoding: "utf8" });
  return r.status === 0 ? r.stdout.trim() : null;
}

export function findBrowser() {
  if (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) return { kind: "chrome", bin: process.env.CHROME_BIN };
  const cache = path.join(os.homedir(), ".cache", "ms-playwright");
  if (fs.existsSync(cache)) {
    const dirs = fs.readdirSync(cache).filter((d) => /^chromium/.test(d)).sort().reverse();
    for (const d of dirs) {
      for (const rel of ["chrome-headless-shell-linux64/chrome-headless-shell", "chrome-linux/chrome", "chrome-linux64/chrome"]) {
        const p = path.join(cache, d, rel);
        if (fs.existsSync(p)) return { kind: "chrome", bin: p };
      }
    }
  }
  for (const b of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]) {
    const p = onPath(b);
    if (p) return { kind: "chrome", bin: p };
  }
  const ff = onPath("firefox");
  if (ff) return { kind: "firefox", bin: ff };
  return null;
}

export function shoot(input, output, size = "794x1123") {
  const [w, h] = size.split("x").map(Number);
  const browser = findBrowser();
  if (!browser) throw new Error("No headless browser found (set CHROME_BIN)");
  const url = pathToFileURL(path.resolve(input)).href;
  const out = path.resolve(output);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  let r;
  if (browser.kind === "chrome") {
    r = spawnSync(browser.bin, ["--headless", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", `--window-size=${w},${h}`, `--screenshot=${out}`, url], { encoding: "utf8", timeout: 60000 });
  } else {
    const profile = fs.mkdtempSync(path.join(os.tmpdir(), "ffp-"));
    r = spawnSync(browser.bin, ["--headless", "-no-remote", "-profile", profile, `--window-size=${w},${h}`, "--screenshot", out, url], { encoding: "utf8", timeout: 60000 });
  }
  if (!fs.existsSync(out)) throw new Error(`Screenshot failed: ${r.stderr?.slice(-500)}`);
  return { out, browser: browser.bin, size: `${w}x${h}` };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = args(process.argv);
  if (a.help || !a.in || !a.out) {
    console.log("Usage: node bench/ab/scripts/shoot.mjs --in page.html --out page.png [--size 794x1123]");
    process.exit(a.help ? 0 : 1);
  }
  console.log(JSON.stringify(shoot(a.in, a.out, a.size)));
}
