/**
 * DTCG design tokens from a design spec. $type values use Penpot's token types
 * (spacing, dimension, fontSizes, fontFamilies, fontWeights, typography, color, number),
 * which Penpot imports natively (Tokens → Tools → Import).
 */
const s = (n) => String(Math.round(n * 100) / 100);

export function tokenSetName(spec) {
  return `swiss/${spec.preset}-${spec.target}`;
}

/** Flat token list: { name, type, value, description }. Names are dot paths. */
export function tokenList(spec) {
  const t = [];
  const add = (name, type, value, description) => t.push({ name, type, value, ...(description ? { description } : {}) });
  add("line.module", "spacing", s(spec.module), "Body line module: every vertical space is a multiple (book p.57, p.123)");
  for (let n = 2; n <= 8; n++) add(`line.x${n}`, "spacing", s(n * spec.module), `${n} lines`);
  add("grid.trim", "dimension", s(spec.trim), "Optical correction from line box to cap height / baseline");
  add("grid.column-gap", "spacing", s(spec.columnGap));
  add("grid.row-gap", "spacing", s(spec.rowGap), `${spec.gutterLines} empty line(s) + trim`);
  add("grid.field-height", "sizing", s(spec.rows[0]), `${spec.fieldLines} lines - trim`);
  spec.columns.forEach((c, i) => add(`grid.column-${i + 1}`, "sizing", s(c)));
  add("grid.margin-top", "spacing", s(spec.typeArea.y));
  add("grid.margin-left", "spacing", s(spec.typeArea.x));
  add("grid.margin-right", "spacing", s(spec.frame.width - spec.typeArea.x - spec.typeArea.width));
  add("grid.margin-bottom", "spacing", s(spec.frame.height - spec.typeArea.y - spec.typeArea.height));

  add("font.body", "fontFamilies", spec.fonts.body.family, `Substitute for ${spec.fonts.body.face}`);
  add("font.display", "fontFamilies", spec.fonts.display.family, `Substitute for ${spec.fonts.display.face}`);
  for (const [k, v] of Object.entries(spec.fonts.body.weights)) add(`font-weight.${k}`, "fontWeights", String(v));
  for (const step of spec.type) {
    add(`font-size.${step.name}`, "fontSizes", s(step.fontSize), step.note);
    add(`line-height.${step.name}`, "number", String(step.lineHeight), `${step.lineHeightPx} = line module multiple`);
    const weightKey = Object.entries(spec.fonts.body.weights).find(([, w]) => w === step.weight)?.[0] ?? "regular";
    add(`type.${step.name}`, "typography", {
      fontFamilies: step.role === "display" ? "{font.display}" : "{font.body}",
      fontSizes: `{font-size.${step.name}}`,
      fontWeight: `{font-weight.${weightKey}}`,
      lineHeight: `{line-height.${step.name}}`,
      letterSpacing: "0",
      textCase: "none",
      textDecoration: "none",
    });
  }
  for (const [k, v] of Object.entries(spec.colors)) add(`color.${k}`, "color", v);
  return t;
}

/** Penpot single-file DTCG import: first-level key = token set name. */
export function toDtcg(spec) {
  const root = {};
  for (const tok of tokenList(spec)) {
    const path = tok.name.split(".");
    let node = root;
    for (const p of path.slice(0, -1)) node = node[p] ??= {};
    node[path.at(-1)] = { $value: tok.value, $type: tok.type, ...(tok.description ? { $description: tok.description } : {}) };
  }
  return { [tokenSetName(spec)]: root, $metadata: { tokenSetOrder: [tokenSetName(spec)] } };
}
