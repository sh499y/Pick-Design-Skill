/**
 * Audits shapes of a design board against the book's rules and a design spec.
 * Input shapes (positions relative to the board): { name, type, x, y, width, height,
 * fontFamily?, fontSize?, fontWeight?, lineHeight? } — from the Penpot "collect" step or any tool.
 */
import { loadTypefaces } from "./typefaces.mjs";

function familyIndex() {
  const idx = new Map();
  for (const [id, f] of Object.entries(loadTypefaces().faces)) {
    const names = [f.name, ...(f.aliases ?? []), f.substitute.family, ...(f.alternatives ?? []).map((a) => a.family)];
    for (const n of names) {
      const k = n.toLowerCase();
      if (!idx.has(k)) idx.set(k, { face: id, group: f.style_group });
    }
  }
  return idx;
}

const nearest = (v, list) => list.reduce((best, x) => (Math.abs(x - v) < Math.abs(best - v) ? x : best), list[0]);

export function auditLayout(spec, data, { tolerance } = {}) {
  const tol = tolerance ?? Math.max(1, spec.module * 0.05);
  const errors = [];
  const warnings = [];
  const info = [];
  const ta = spec.typeArea;
  const colStarts = spec.columnEdges.map((e) => e.start);
  const colEnds = spec.columnEdges.map((e) => e.end);
  const rowStarts = spec.rowEdges.map((e) => e.start);
  const rowEnds = spec.rowEdges.map((e) => e.end);
  const onModule = (y) => {
    const m = (((y - ta.y) % spec.module) + spec.module) % spec.module;
    return Math.min(m, spec.module - m) <= tol;
  };
  const off = (v, list) => Math.round((v - nearest(v, list)) * 100) / 100;
  const inside = (s) => s.x >= ta.x - tol && s.y >= ta.y - tol && s.x + s.width <= ta.x + ta.width + tol && s.y + s.height <= ta.y + ta.height + tol;

  const shapes = data.shapes.filter((s) => !/^type area/i.test(s.name ?? ""));
  const pictures = new Map();
  let checked = 0;

  for (const s of shapes) {
    const label = `${s.type} "${s.name}"`;
    if (s.type === "group") continue;
    if (!inside(s)) {
      info.push(`${label} lies outside the type area (margin element: folio, marginal note?)`);
      continue;
    }
    checked++;
    if (s.type === "text") {
      if (Math.abs(off(s.x, colStarts)) > tol) errors.push(`${label}: left edge ${off(s.x, colStarts)} off a column start`);
      if (!onModule(s.y)) errors.push(`${label}: top at ${s.y} is not on the ${spec.module} line module (whole lines only, scan p.57)`);
      if (s.fontSize) {
        const step = spec.type.find((t) => Math.abs(t.fontSize - s.fontSize) <= 0.5);
        if (!step) warnings.push(`${label}: size ${s.fontSize} is not in the type scale (${spec.type.map((t) => t.fontSize).join(", ")})`);
        else if (s.lineHeight) {
          const lh = s.lineHeight < 4 ? s.lineHeight * s.fontSize : s.lineHeight;
          if (Math.abs(lh - step.lineHeightPx) > 0.5) errors.push(`${label}: line height ${Math.round(lh * 100) / 100} breaks the module; use ${step.lineHeightPx} for ${step.name}`);
        }
      }
      continue;
    }
    const thin = s.height <= 2 || s.width <= 2;
    const dx = [off(s.x, colStarts), off(s.x + s.width, colEnds)];
    if (dx.some((d) => Math.abs(d) > tol)) errors.push(`${label}: horizontal edges off the column grid by ${dx.join(" / ")}`);
    if (thin) {
      if (!onModule(s.y)) warnings.push(`${label}: rule not on the line module`);
      continue;
    }
    const dy = [off(s.y, rowStarts), off(s.y + s.height, rowEnds)];
    if (dy.some((d) => Math.abs(d) > tol)) errors.push(`${label}: vertical edges off the field rows by ${dy.join(" / ")}`);
    else if (s.fills !== 0) {
      const c = colEnds.indexOf(nearest(s.x + s.width, colEnds)) - colStarts.indexOf(nearest(s.x, colStarts)) + 1;
      const r = rowEnds.indexOf(nearest(s.y + s.height, rowEnds)) - rowStarts.indexOf(nearest(s.y, rowStarts)) + 1;
      pictures.set(`${c}x${r}`, (pictures.get(`${c}x${r}`) ?? 0) + 1);
    }
  }

  const fonts = familyIndex();
  const families = [...new Set(shapes.filter((s) => s.fontFamily).map((s) => s.fontFamily))];
  const byGroup = new Map();
  for (const fam of families) {
    const hit = fonts.get(fam.toLowerCase());
    if (!hit) {
      warnings.push(`Font "${fam}" is not a book face or substitute; check its style group by hand`);
      continue;
    }
    byGroup.set(hit.group, [...(byGroup.get(hit.group) ?? []), fam]);
  }
  for (const [group, fams] of byGroup) {
    if (fams.length > 1) errors.push(`Mixed faces of the same style (${group}): ${fams.join(", ")}. The book forbids it (scan p.39)`);
  }
  if (families.length > 2) warnings.push(`${families.length} font families; the book prefers one family (scan p.39)`);
  const weights = new Set(shapes.filter((s) => s.fontWeight).map((s) => String(s.fontWeight)));
  if (weights.size > 4) warnings.push(`${weights.size} font weights; keep to light/regular/semi-bold/bold at most (scan p.39)`);
  const weightNums = [...weights].map((w) => Number(w)).filter((n) => Number.isFinite(n));
  if (weightNums.some((n) => n >= 800) && weightNums.some((n) => n >= 700 && n < 800)) {
    warnings.push("extra-bold mixed with bold: Ruder forbids extra-bold to bold (scan p.119)");
  }
  for (const s of shapes) {
    if (s.type !== "text" || !s.fontSize || !s.width) continue;
    const chars = s.width / (s.fontSize * 0.45);
    if (chars > 60 && s.width > 200) {
      warnings.push(`text "${s.name}" measure ≈ ${Math.round(chars)} characters; Ruder caps continuous lines at 60 (scan p.15)`);
    }
  }
  if (pictures.size > 4) warnings.push(`${pictures.size} different picture sizes (${[...pictures.keys()].join(", ")}): the fewer the sizes, the quieter the design`);

  const b = data.board;
  if (b) {
    const content = shapes.filter(inside);
    if (content.length) {
      const top = Math.min(...content.map((s) => s.y));
      const bottom = b.height - Math.max(...content.map((s) => s.y + s.height));
      const left = Math.min(...content.map((s) => s.x));
      const right = b.width - Math.max(...content.map((s) => s.x + s.width));
      if (top >= bottom - tol) warnings.push(`Head margin (${Math.round(top)}) is not smaller than the foot (${Math.round(bottom)}): the type area looks like it is falling`);
      if ([top, bottom, left, right].every((m) => Math.abs(m - top) <= tol)) warnings.push("All margins are equal: dull and indecisive (scan p.34-35)");
    }
  }

  return {
    ok: errors.length === 0,
    preset: spec.preset,
    target: spec.target,
    tolerance: Math.round(tol * 100) / 100,
    checkedShapes: checked,
    pictureSizes: Object.fromEntries(pictures),
    errors,
    warnings,
    info,
  };
}
