/** Shared CLI helpers for grid knowledge scripts. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

export function loadFormulas() {
  const p = path.join(ROOT, "knowledge", "formulas.json");
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

export function parseArgs(argv, spec) {
  const out = { _: [] };
  for (const [k, v] of Object.entries(spec.defaults || {})) out[k] = v;
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") {
      out.help = true;
      continue;
    }
    if (a.startsWith("--")) {
      const key = a.slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) {
        out[key] = true;
      } else {
        out[key] = next;
        i++;
      }
    } else {
      out._.push(a);
    }
  }
  return out;
}

export function num(v, name) {
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`Invalid number for --${name}: ${v}`);
  return n;
}

export function printJson(obj) {
  console.log(JSON.stringify(obj, null, 2));
}

export function die(msg, code = 1) {
  console.error(msg);
  process.exit(code);
}
