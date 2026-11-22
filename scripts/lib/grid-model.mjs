/**
 * Shared field model for all grid scripts.
 *
 * A field and the gutter below it always add up to a whole number of line modules
 * (the "pitch"). The field itself is shortened by an optical trim so that picture
 * edges meet the cap height of the first text line and the baseline of the last one:
 *
 *   row    = (pitchLines - gutterLines) * module - trim
 *   rowGap = gutterLines * module + trim
 *
 * Book diagrams (12 pt module): 8 fields 153/15 pt, 20 fields 118/14 pt, 32 fields 69/15 pt.
 */

export const PT_MM = 0.376;
export const PT_PER_CICERO = 12;

export function ptToMm(pt) {
  return pt * PT_MM;
}

export function mmToPx(mm) {
  return (mm * 96) / 25.4;
}

export function convertMm(mm, unit) {
  if (unit === "mm") return mm;
  if (unit === "px") return mmToPx(mm);
  if (unit === "rem") return mmToPx(mm) / 16;
  if (unit === "pt") return mm / PT_MM;
  throw new Error(`Unknown unit: ${unit}`);
}

export function convertPt(pt, unit) {
  return unit === "pt" ? pt : convertMm(ptToMm(pt), unit);
}

/** Parse "12pt", "4.5mm", "24px", "1.5rem" or a bare number in `fallbackUnit`. */
export function parseLength(value, fallbackUnit) {
  const m = String(value).trim().match(/^(-?\d*\.?\d+)\s*(pt|mm|px|rem)?$/);
  if (!m) throw new Error(`Invalid length: ${value}`);
  return { value: Number(m[1]), unit: m[2] || fallbackUnit };
}

export function lengthIn(value, fallbackUnit, targetUnit) {
  const { value: v, unit } = parseLength(value, fallbackUnit);
  if (unit === targetUnit) return v;
  const mm =
    unit === "mm" ? v : unit === "pt" ? ptToMm(v) : unit === "px" ? (v * 25.4) / 96 : (v * 16 * 25.4) / 96;
  return convertMm(mm, targetUnit);
}

export function ciceroToPt(measure) {
  return measure.cicero * PT_PER_CICERO + measure.points;
}

/** Integer solver: total = fields * L + (fields - 1) * gutter. */
export function solveFieldLines(total, fields, gutterLines) {
  const gutterCount = Math.max(0, fields - 1);
  const usable = total - gutterCount * gutterLines;
  const raw = usable / fields;
  const linesPerField = Math.floor(raw);
  const finalTotal = fields * linesPerField + gutterCount * gutterLines;
  return {
    ok: linesPerField >= 1,
    usable,
    raw,
    halfLine: !Number.isInteger(raw),
    linesPerField,
    gutterCount,
    finalTotal,
    remainderDropped: total - finalTotal,
  };
}

/** Row geometry from the pitch model (all values in the module's unit). */
export function fieldGeometry({ module, pitchLines, gutterLines = 1, trim = 0 }) {
  const fieldLines = pitchLines - gutterLines;
  if (fieldLines < 1) throw new Error("pitchLines must exceed gutterLines");
  return {
    fieldLines,
    row: fieldLines * module - trim,
    rowGap: gutterLines * module + trim,
    pitch: pitchLines * module,
  };
}

/** Largest pitch (in lines) whose `rows` fields fit into `height`. */
export function fitPitch({ height, rows, module, gutterLines = 1, trim = 0 }) {
  // rows * row + (rows - 1) * gap = rows * pitch - gap
  const gap = gutterLines * module + trim;
  const pitchLines = Math.floor((height + gap) / (rows * module));
  return pitchLines;
}

/** Optical trim for web text using `text-box: trim-both cap alphabetic`. */
export function webTrim({ lineHeight, fontSize, capHeight = 0.7 }) {
  return lineHeight - capHeight * fontSize;
}
