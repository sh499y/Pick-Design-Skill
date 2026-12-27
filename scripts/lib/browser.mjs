/** Find a headless browser: $CHROME_BIN, the Playwright cache, then PATH. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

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
