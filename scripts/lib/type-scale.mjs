/** Nested type scale on one line module (book p.52). */

export function captionCandidates(M, bodySize) {
  const out = [];
  const seenModules = new Set();
  for (const k of [1, 2]) {
    for (const n of [2, 3, 4]) {
      if (n <= k) continue;
      const module = (k * M) / n;
      if (!Number.isInteger(module * 2) || seenModules.has(module)) continue;
      seenModules.add(module);
      for (let lead = 0; lead <= 3; lead += 0.5) {
        const size = module - lead;
        const ratio = size / bodySize;
        if (size < 5 || ratio < 0.55 || ratio > 0.9 || lead / size > 0.25) continue;
        out.push({ size, leading: lead, lineModule: module, captionLines: n, bodyLines: k,
          note: `${n} x (${size}+${lead}) = ${k} x ${M}` });
      }
    }
  }
  return out;
}

export function displayCandidates(M) {
  const out = [];
  for (const k of [2, 3, 4]) {
    const module = k * M;
    for (let lead = 1; lead <= module / 2; lead++) {
      const size = module - lead;
      const ratio = lead / size;
      if (ratio < 0.1 || ratio > 0.35) continue;
      out.push({ size, leading: lead, lineModule: module, bodyLines: k, note: `${size}+${lead} = ${k} x ${M}` });
    }
  }
  return out;
}

function pick(list, keyFn, target) {
  const groups = new Map();
  for (const c of list) {
    const key = keyFn(c);
    const best = groups.get(key);
    const score = (x) => Math.abs(x.leading / x.size - target) + (Number.isInteger(x.size) ? 0 : 0.1);
    if (!best || score(c) < score(best)) groups.set(key, c);
  }
  return [...groups.values()];
}

/** Recommended caption / body / display steps for a body size + leading (any unit). */
export function typeScale(bodySize, bodyLeading) {
  const M = bodySize + bodyLeading;
  const captions = captionCandidates(M, bodySize);
  const display = displayCandidates(M);
  const scale = [
    ...pick(captions, (c) => `${c.captionLines}/${c.bodyLines}`, 0.12).map((c) => ({ role: "caption", ...c })),
    { role: "body", size: bodySize, leading: bodyLeading, lineModule: M, bodyLines: 1, note: `${bodySize}+${bodyLeading} = ${M}` },
    ...pick(display, (c) => c.bodyLines, 0.2).map((c) => ({ role: "display", ...c })),
  ].sort((a, b) => a.size - b.size);
  return { M, captions, display, scale };
}

export const tokenName = (s) =>
  s.role === "body" ? "body" : `${s.role}-${s.role === "caption" ? `${s.captionLines}in${s.bodyLines}` : s.bodyLines}`;

/** :root custom properties in rem (pt converted at 96/72 px per pt, 16px root). */
export function typeScaleCss(scale, M, unit = "px") {
  const toRem = (v) => Math.round(((unit === "pt" ? (v * 96) / 72 : v) / 16) * 10000) / 10000;
  const lines = [`:root {`, `  --line-module: ${toRem(M)}rem;`];
  for (const s of scale) {
    const name = tokenName(s);
    lines.push(`  --size-${name}: ${toRem(s.size)}rem; --lh-${name}: ${toRem(s.lineModule)}rem; /* ${s.note} */`);
  }
  const captions = scale.filter((s) => s.role === "caption");
  const caption =
    captions.find((s) => s.captionLines === 3 && s.bodyLines === 2) ?? captions.sort((a, b) => b.size - a.size)[0];
  if (caption) {
    const name = tokenName(caption);
    lines.push(`  --size-caption: var(--size-${name}); --lh-caption: var(--lh-${name}); /* default caption */`);
  }
  lines.push(`}`);
  return lines.join("\n");
}
