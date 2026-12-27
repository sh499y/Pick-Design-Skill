# Layout patterns from practice

CSS: [templates/patterns.css](../../templates/patterns.css). Presets: [grid-presets.json](../grid-presets.json).

## 1. Vertical space is whole lines or one grid unit
- Space between title and text, text and captions, or sections of text is **one or more whole lines or one grid unit** (scan p.72). Never use half lines, because the lines of the next column would stop aligning (scan p.57, p.123).
- Pictures stacked in a column are separated by 1, 2, 3 or more empty lines, depending on caption size (scan p.55, p.57).
- CSS: `.space-1`–`.space-4` (n × `--line-module`), `.space-field` (row track + row gap).

## 2. Title placements (scan p.40–41)
| # | Book description | Class |
|---|---|---|
| 1 | Same size as text, set apart only by white space. Elegant, restrained, self-assured | `.title-1` |
| 2 | Bold, same size, one empty line before the text | `.title-2` |
| 3 | Larger face at the top, set apart like 1 | `.title-3` (display-2) |
| 4 | Still larger: strongest contrast | `.title-4` (display-3) |
| 5 | Above the column, same size, one empty line | `.title-5` |
| 6 | Italic, same size; common for subtitles | `.title-6` |
| 7 | Like 2, but directly over the text with no empty line | `.title-7` |
| 8 | Over a rule. **Not used here: no separator lines.** | none |

The title's position follows the overall design of the work. Keep titles the same size and in the same position on every page (scan p.123).

**Subtitles** are in the text size and stand out through a whole empty line before and after them (scan p.96): `.subtitle`.

## 3. Page number / folio (scan p.36–38)
- On the central axis it is static; in the outer margin it is dynamic.
- Above or below the type area, leave one or more empty lines. Beside it, leave the column gap and align it to a text line.
- Avoid placing it too deep below the type area (ex. 1) or high in the top margin (ex. 7), because it slips off the page.
- Classes: `.folio-below-outer` (2), `.folio-below-center` (3), `.folio-below-inner` (4), `.folio-beside-last` (5), `.folio-beside-first` (6), `.folio-top-center` (8, for reference works).

## 4. Text grid ≠ picture grid
The text columns and the picture fields share one type area but not the same division:

| Work | Text | Pictures / captions | Preset |
|---|---|---|---|
| *Grid Systems* 3rd ed. (scan p.95) | 4 text columns | 8-part picture grid; 3 lines above for titles, 8 below for captions | `.band` with `--band-lines: 3` / `8` |
| This book (scan p.79) | 2 text columns | 32 picture fields, 4 caption columns | `32` |
| Louis Soutter catalogue (scan p.104) | 2 columns | captions in 4 columns, 16 fields | `soutter-16` |
| Wide/narrow catalogue (scan p.110) | 2 wide columns | 1 narrow column for captions | `wide-narrow` |
| IBM Annual Report (scan p.113) | one 21-part grid for text and pictures | uppermost field row taller, for long titles | `ibm-21` |

Settle the picture grid with both the text columns and the pictures in mind: about 7 words per line, and a width that suits the illustrations (scan p.57). In CSS, `.text-col` and `.caption-col` spans come from `emit-css-grid --preset <id>`.

## 5. Ragged setting (scan p.57, p.72)
Lines can be justified, ragged, or centred. The book's grid examples are ragged, with equal word spaces and few word divisions. CSS: `.ragged` (auto hyphenation limited to long words, `text-wrap: pretty`) or `.ragged-no-hyphens`.

## 6. Marginal notes (scan p.48, p.123)
For marginalia, set a special narrow column beside the text column. Give the notes the same size and the same relationship to the text throughout, in a light weight and a small size. CSS: `.with-marginalia` grid with a `.marginal` placed after its paragraph. It collapses below the text in narrow containers.

## 7. Consistency checklist (scan p.123)
- Titles: same size, same position, one face throughout.
- Subtitles: same size, always the same distance from the text before and after them.
- Captions: same size, same relationship to the illustration.
- The same grid for text and pictures on all pages.
- Illustrations sized to grid fields, in one photographic and diagrammatic style.
- The same colours for the same kinds of content.
- The same leading for all texts of the same size.
- Text divided by 1, 2 or more whole empty lines, never half lines.
