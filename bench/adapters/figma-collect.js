// use_figma snippet: read a poster frame into the neutral shapes.json format of
// scripts/audit-layout.mjs (same shape as the Penpot `--step collect` output).
// Set BOARD to the frame name, run it with use_figma, save the returned JSON as shapes.json.
const BOARD = "Bench · TASK_ID";

const board = $fig.query(`FRAME[name="${BOARD}"]`).toArray()[0] ?? figma.currentPage.selection.find((n) => n.type === "FRAME");
if (!board) throw new Error(`Frame not found: ${BOARD} (or select one)`);
const origin = board.absoluteBoundingBox;

const first = (node, value, getter) => (typeof value === "symbol" ? node[getter](0, 1) : value);
const lineHeightPx = (lh, size) => {
  if (!lh || lh.unit === "AUTO") return null;
  return lh.unit === "PIXELS" ? lh.value : (lh.value / 100) * size;
};

// An instance counts as one shape: its children are the component's internals.
const insideInstance = (n) => {
  for (let p = n.parent; p && p.id !== board.id; p = p.parent) if (p.type === "INSTANCE") return true;
  return false;
};

const shapes = $fig.query("*", board).toArray().filter((n) => !insideInstance(n)).map((n) => {
  const box = n.absoluteBoundingBox ?? { x: origin.x, y: origin.y, width: 0, height: 0 };
  const item = {
    name: n.name,
    type: n.type === "FRAME" ? "board" : n.type.toLowerCase(),
    x: box.x - origin.x,
    y: box.y - origin.y,
    width: box.width,
    height: box.height,
    rotation: "rotation" in n ? n.rotation : 0,
    fills: "fills" in n && Array.isArray(n.fills) ? n.fills.length : 0,
  };
  if (n.type === "TEXT" && n.characters.length) {
    const fontName = first(n, n.fontName, "getRangeFontName");
    const fontSize = first(n, n.fontSize, "getRangeFontSize");
    Object.assign(item, {
      fontFamily: fontName.family,
      fontStyle: fontName.style,
      fontSize,
      fontWeight: first(n, n.fontWeight, "getRangeFontWeight"),
      lineHeight: lineHeightPx(first(n, n.lineHeight, "getRangeLineHeight"), fontSize),
    });
  }
  return item;
});

return { board: { name: board.name, width: board.width, height: board.height }, shapes };
