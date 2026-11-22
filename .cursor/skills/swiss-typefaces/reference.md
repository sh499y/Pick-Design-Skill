# Swiss typefaces: reference

Source data: [knowledge/typefaces.json](../../../knowledge/typefaces.json). Scan pages 14–24 (typeface alphabets) and 39 (display rules).

## Licensing
- **Originals are not free.** Garamond, Caslon, Baskerville, Bodoni, Clarendon, Times, Helvetica and Univers are sold by Monotype/Linotype; Akzidenz-Grotesk by Berthold.
- Times New Roman, Arial and Helvetica come with Windows/macOS: list them in `font-family` as fallbacks, never ship the files.
- All substitutes below are on Google Fonts under the OFL or Apache 2.0 licence, so they are free for commercial use and self-hosting.

## Face table

| Book face | Group | Google substitute | Alternatives | Cap height |
|---|---|---|---|---|
| Garamond (Claude Garamond, 16th c.) | serif-roman | EB Garamond | Cormorant Garamond (display only) | 0.65 |
| Caslon (William Caslon, c.1720) | serif-roman | Libre Caslon Text | Libre Caslon Display (titles) | 0.77 |
| Baskerville (John Baskerville, 1750s) | serif-roman | Libre Baskerville | Baskervville (historical) | 0.77 |
| Bodoni (Giambattista Bodoni, Parma) | serif-roman | Bodoni Moda | Libre Bodoni | 0.75 |
| Clarendon (Besley, 1845) | slab | Zilla Slab | Bitter (text) | 0.65 |
| Akzidenz-Grotesk (Berthold, 1898); OCR says "Berthold" | sans | Work Sans | Familjen Grotesk, Inter | 0.66 |
| Times New Roman (Morison/Lardent, 1932) | serif-roman | Tinos (metric-compatible) | Source Serif 4 | 0.655 |
| Helvetica (Miedinger/Hoffmann, Haas, 1957) | sans | Inter | Arimo (Arial metrics) | 0.728 |
| Univers (Frutiger, Deberny & Peignot, 1957) | sans | Inter | Source Sans 3, Schibsted Grotesk | 0.728 |

Cap and x-heights were measured from the Google font files (OS/2 table). The OCR dates for Garamond, Times and Univers are garbled; the table uses the correct ones.

## What the book says per face
- **Garamond**: pure old-style; roman and italic drawn as one system; clarity and harmony.
- **Caslon**: founded 18th-century English typography.
- **Baskerville**: breadth, generosity, precise geometric proportions and elegance.
- **Bodoni**: very thin hairlines against heavy stems; a pioneer of modern type. Use it for display; it breaks up in small screen text.
- **Clarendon**: made for powerful advertising; strong horizontals with low contrast.
- **Akzidenz-Grotesk**: near-equal stroke weights; revived in post-war Switzerland; a cool form for industrial advertising.
- **Times**: short, sharp serifs; legible on poor newsprint.
- **Helvetica**: based on Akzidenz, but with horizontal terminals on c, e, g, s, more open round forms and good legibility.
- **Univers**: a systematic weight family; stem–bowl joints thinned for reproduction.

## Rules (scan p.39, p.16, p.25)
1. If you want unity of typeface, set titles in the body family. Get contrast from size, weight, italic and position.
2. **Never mix two faces of the same style**: no Helvetica with Univers, no Garamond with Bodoni.
3. Size steps must be clearly distinguishable (9 pt vs 6 pt).
4. Medium, semi-bold and bold give light, medium and deep grey. Use at most these three.
5. Use light cuts in small sizes for marginalia and captions; use semi-bold, bold and italic for display.
6. Use normal letter spacing. Tight tracking hurts reading.
7. The book's own setting: titles in 12 pt Helvetica semi-bold, text 9/12 pt, captions 7/8 pt, on a 32-field A4 grid.

## Pairing that passes the rule
- `garamond` body + `akzidenz-grotesk` display (classic Swiss editorial)
- `times` body + `helvetica` display
- `caslon` body + `clarendon` display (poster/editorial)
- Single family: `helvetica` / `akzidenz-grotesk` / `univers` (most Swiss work)

## Web notes
- The display face only loads semi-bold and bold, and the body face loads light, regular, semi-bold and bold plus italics, so the payload stays small.
- Inter's x-height is larger than Helvetica's. At the same px size it looks bigger, so drop about 1 px from a Helvetica-based spec.
- `--cap-height` feeds `emit-css-grid --cap-height`: the optical trim aligns cap tops with field tops.
