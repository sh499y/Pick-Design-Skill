#!/usr/bin/env node
/**
 * Install the grid skills as personal Cursor skills (~/.cursor/skills) so they work in every
 * project. Relative script and knowledge paths are rewritten to absolute paths into this repo.
 *
 *   node scripts/install-skills.mjs            # install / update
 *   node scripts/install-skills.mjs --dry-run
 *   node scripts/install-skills.mjs --uninstall
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ROOT, parseArgs, die } from "./lib/cli.mjs";

const MARKER = ".installed-from";
const args = parseArgs(process.argv, { defaults: { target: path.join(os.homedir(), ".cursor", "skills") } });

if (args.help) {
  console.log(`Usage: node scripts/install-skills.mjs [--target <dir>] [--dry-run] [--uninstall]
Default target: ~/.cursor/skills (personal skills, available in every project).
Skills keep pointing at ${ROOT} for scripts and knowledge: do not move this folder,
or re-run the installer after moving it.`);
  process.exit(0);
}

const source = path.join(ROOT, ".cursor", "skills");
const target = path.resolve(String(args.target));
if (target.includes(`${path.sep}skills-cursor`)) die("Refusing to write into skills-cursor (reserved for Cursor built-in skills).");
const skills = fs.readdirSync(source).filter((d) => fs.existsSync(path.join(source, d, "SKILL.md")));

function rewrite(text, root = ROOT) {
  return text
    .replace(/\bnode scripts\//g, `node ${root}/scripts/`)
    .replace(/\]\((?:\.\.\/)+(knowledge|templates|examples|scripts)\//g, `](${root}/$1/`)
    .replace(/`(knowledge|templates|examples)\//g, `\`${root}/$1/`);
}

function addOriginNote(text) {
  const end = text.indexOf("\n---", 3);
  if (!text.startsWith("---") || end < 0) return text;
  const at = end + 4;
  return `${text.slice(0, at)}\n\n> Installed from \`${ROOT}\`. Run the scripts from any directory; they resolve their data from there.${text.slice(at)}`;
}

const actions = [];
for (const name of skills) {
  const dest = path.join(target, name);
  if (args.uninstall) {
    const marker = path.join(dest, MARKER);
    if (fs.existsSync(marker) && fs.readFileSync(marker, "utf8").trim() === ROOT) {
      actions.push(`remove ${dest}`);
      if (!args.dryRun) fs.rmSync(dest, { recursive: true, force: true });
    }
    continue;
  }
  if (fs.existsSync(dest) && !fs.existsSync(path.join(dest, MARKER))) {
    console.error(`skip ${dest}: exists and was not installed by this script`);
    continue;
  }
  actions.push(`install ${name} -> ${dest}`);
  if (args.dryRun) continue;
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  for (const file of fs.readdirSync(path.join(source, name))) {
    const src = path.join(source, name, file);
    if (!fs.statSync(src).isFile()) continue;
    let text = fs.readFileSync(src, "utf8");
    if (file.endsWith(".md")) {
      text = rewrite(text);
      if (file === "SKILL.md") text = addOriginNote(text);
    }
    fs.writeFileSync(path.join(dest, file), text);
  }
  fs.writeFileSync(path.join(dest, MARKER), `${ROOT}\n`);
}

console.log(JSON.stringify({ target, dryRun: Boolean(args.dryRun), actions }, null, 2));
