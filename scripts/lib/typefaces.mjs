import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "./cli.mjs";

export const TYPEFACES_PATH = join(ROOT, "knowledge", "typefaces.json");

let cache;
export function loadTypefaces() {
  cache ??= JSON.parse(readFileSync(TYPEFACES_PATH, "utf8"));
  return cache;
}

export function resolveFace(key) {
  const { faces } = loadTypefaces();
  const k = String(key).trim().toLowerCase();
  if (faces[k]) return { id: k, ...faces[k] };
  for (const [id, f] of Object.entries(faces)) {
    if (f.name.toLowerCase() === k || (f.aliases ?? []).includes(k)) return { id, ...f };
  }
  return null;
}

/** Returns an error message when two faces violate the book's mixing rule, else null. */
export function pairingError(a, b) {
  if (!a || !b || a.id === b.id) return null;
  if (a.style_group === b.style_group) {
    return `${a.name} and ${b.name} are both "${a.style_group}": the book forbids mixing faces of the same style (no Helvetica with Univers, no Garamond with Bodoni). Use one family, or pair across groups (e.g. serif-roman body with sans display).`;
  }
  return null;
}

/** Picks the Google family for a face: substitute, or alternative by index / family name. */
export function pickFamily(face, alt) {
  if (alt === undefined || alt === null || alt === "" || alt === 0 || alt === "0") return { ...face.substitute };
  const list = face.alternatives ?? [];
  const byIndex = list[Number(alt) - 1];
  const byName = list.find((x) => x.family.toLowerCase() === String(alt).toLowerCase());
  const found = byName ?? byIndex;
  if (!found) throw new Error(`No alternative "${alt}" for ${face.name}. Options: ${list.map((x, i) => `${i + 1}=${x.family}`).join(", ")}`);
  return { ...found };
}

const nearest = (weights, target) => weights.reduce((best, w) => (Math.abs(w - target) < Math.abs(best - target) ? w : best), weights[0]);

/** Role weights per the book: light for captions/marginalia, regular body, semi-bold/bold display. */
export function roleWeights(weights) {
  const ws = [...weights].sort((x, y) => x - y);
  return { light: nearest(ws, 300), regular: nearest(ws, 400), semibold: nearest(ws, 600), bold: nearest(ws, 700) };
}

function familyParam(family, weights, italics) {
  const name = family.replace(/ /g, "+");
  const sort = (xs) => [...new Set(xs)].sort((a, b) => a - b);
  const ws = sort(weights);
  const its = sort(italics);
  if (ws.length === 1 && ws[0] === 400 && !its.length) return `family=${name}`;
  if (!its.length) return `family=${name}:wght@${ws.join(";")}`;
  const tuples = [...ws.map((w) => `0,${w}`), ...its.map((w) => `1,${w}`)];
  return `family=${name}:ital,wght@${tuples.join(";")}`;
}

/**
 * Builds a font stack for body (+ optional display) face.
 * Returns { body, display, url, html, css, warnings }.
 */
export function buildFontStack({ face, display, alt, displayAlt }) {
  const bodyFace = resolveFace(face);
  if (!bodyFace) throw new Error(`Unknown face "${face}". Known: ${Object.keys(loadTypefaces().faces).join(", ")}`);
  const dispFace = display ? resolveFace(display) : bodyFace;
  if (!dispFace) throw new Error(`Unknown display face "${display}".`);
  const err = pairingError(bodyFace, dispFace);
  if (err) throw new Error(err);

  const bodyFam = pickFamily(bodyFace, alt);
  const dispFam = display ? pickFamily(dispFace, displayAlt) : bodyFam;
  const warnings = [];
  for (const [role, f, fam] of [["body", bodyFace, bodyFam], ["display", dispFace, dispFam]]) {
    if (role === "body" && /display only|large titles only/i.test(fam.use ?? "")) warnings.push(`${fam.family} is meant for display, not body text.`);
    if (role === "body" && f.avoid?.some((a) => /body text/i.test(a))) warnings.push(`${f.name}: ${f.avoid.join("; ")}.`);
  }

  const bodyRoles = roleWeights(bodyFam.weights);
  const dispRoles = roleWeights(dispFam.weights);
  const families = new Map();
  const add = (fam, ws, italicWs) => {
    const prev = families.get(fam.family) ?? { weights: [], italics: [] };
    const its = italicWs.filter((w) => (fam.italics ?? []).includes(w));
    families.set(fam.family, { weights: [...prev.weights, ...ws], italics: [...prev.italics, ...its] });
  };
  add(bodyFam, [bodyRoles.light, bodyRoles.regular, bodyRoles.semibold, bodyRoles.bold], [bodyRoles.regular, bodyRoles.bold]);
  add(dispFam, [dispRoles.semibold, dispRoles.bold], [dispRoles.semibold]);
  const params = [...families].map(([fam, v]) => familyParam(fam, v.weights, v.italics));
  const url = `https://fonts.googleapis.com/css2?${params.join("&")}&display=swap`;

  const stack = (fam, f) => `"${fam.family}", ${f.fallback}`;
  const html = [
    `<link rel="preconnect" href="https://fonts.googleapis.com">`,
    `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`,
    `<link rel="stylesheet" href="${url}">`,
  ].join("\n");
  const css = `:root {
  --font-body: ${stack(bodyFam, bodyFace)};
  --font-display: ${stack(dispFam, dispFace)};
  --cap-height: ${bodyFam.capHeight};
  --x-height: ${bodyFam.xHeight};
  --display-cap-height: ${dispFam.capHeight};
  --weight-light: ${bodyRoles.light};
  --weight-regular: ${bodyRoles.regular};
  --weight-semibold: ${bodyRoles.semibold};
  --weight-bold: ${bodyRoles.bold};
  --weight-display: ${dispRoles.semibold};
}
body { font-family: var(--font-body); font-weight: var(--weight-regular); letter-spacing: normal; }
h1, h2, h3, .title { font-family: var(--font-display); font-weight: var(--weight-display); }
.caption, .marginal { font-weight: var(--weight-light); }
`;
  return {
    body: { face: bodyFace.id, name: bodyFace.name, family: bodyFam.family, capHeight: bodyFam.capHeight, xHeight: bodyFam.xHeight, weights: bodyRoles },
    display: { face: dispFace.id, name: dispFace.name, family: dispFam.family, capHeight: dispFam.capHeight, weights: dispRoles },
    url,
    html,
    css,
    warnings,
  };
}
