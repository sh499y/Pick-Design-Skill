/** Width / height of a field span in book points, used as --media-ratio when the grid collapses. */
export function spanRatio(model, c, r, startCol = 0) {
  const cols = model.pt.columns.slice(startCol, startCol + c);
  while (cols.length < c) cols.push(model.pt.columns[0]);
  const rows = model.pt.rows.slice(0, r);
  while (rows.length < r) rows.push(model.pt.rows.at(-1));
  const w = cols.reduce((a, b) => a + b, 0) + (c - 1) * model.pt.columnGap;
  const h = rows.reduce((a, b) => a + b, 0) + (r - 1) * model.pt.rowGap;
  return Math.round((w / h) * 1000) / 1000;
}
