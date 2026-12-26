# Round r1: Ruder typography

Same model, same six briefs. `A-variant` used the baseline skills (Müller-Brockmann only). `B-variant` used the skills after `ruder-typography` was added. Judges saw only the brief and two shuffled PNGs.

A first mixed round is kept in `../r1-mixed/`. Four of those baseline posters had been made by a different agent, so they were discarded and redesigned on the same model before this report.

## Result

The book is **not accepted** on this round. Adding Ruder did not improve the judged output.

| Task | Winner | Baseline overall | Ruder overall |
|---|---|---|---|
| konstruktive-grafik | baseline | 4 | 3 |
| akari | Ruder | 3 | 4 |
| jazz-and-pop | baseline | 4 | 4 |
| open-concert | baseline | 4 | 3 |
| open-lecture-series | baseline | 4 | 3 |
| open-article-page | baseline | 4 | 3 |

Preferences: baseline 5, Ruder 1, tie 0. Mean overall: baseline 3.83, Ruder 3.33.

| Criterion | Baseline | Ruder | Delta |
|---|---|---|---|
| brief | 4.00 | 3.83 | −0.17 |
| hierarchy | 4.00 | 3.50 | −0.50 |
| grid | 3.83 | 3.17 | −0.66 |
| typography | 3.67 | 3.17 | −0.50 |
| contrast | 3.83 | 3.67 | −0.16 |
| whitespace | 3.67 | 3.17 | −0.50 |
| composition | 3.83 | 3.17 | −0.66 |
| overall | 3.83 | 3.33 | −0.50 |

## What the judges saw

- **Konstruktive Grafik.** Baseline locked picture edges to the text columns and kept the hours readable. Ruder had a stronger title scale, but the picture fields missed the text grid and the Tuesday hours broke mid-range.
- **Akari.** The only Ruder win. Both titles ended on the axis. Ruder held the text tighter between two complete picture fields. Baseline had the heavier title, but a loose band and a cropped lower picture.
- **Jazz & Pop.** Both kept one size, a 32 px rule module and a shared hour tab. Ruder set the list more cleanly, but the square sat flush on the bottom edge. Baseline kept a paper margin under the picture.
- **Concert.** Baseline put date and venue above the picture, locked the programme to a column, and bled the picture right. Ruder used a strong two-line title, but the inset picture left an unused right margin and the middots wandered.
- **Lecture series.** Baseline built a ruled table with bold dates and a lower mass under an open white field. Ruder kept the title gesture, but the list and practical details collapsed into one even block.
- **Article.** Baseline set a longer, more readable body and a quieter quote. Ruder aimed at a 50–60 letter measure, but the judged column was shorter, the standfirst was loose, and a hole opened beside the first picture.

## Failure patterns on the Ruder side

- Poster briefs pulled agents off the book grid. Several B posters used a custom full-board mesh, then missed the brief’s shared edges.
- Ruder’s measure rule helped the article agent name a target, but the rendered column still read short, and `validate-column-count.mjs` still counts words.
- Open briefs lost hierarchy when Ruder’s “one grey” and “regular title” advice flattened the second and third reading steps.
- `swiss-page-builder` still scaffolds a scrolling web page. Every poster was written by hand.

## Where to look

- Posters: `A-variant/<task>/poster.png` and `B-variant/<task>/poster.png`
- Blind scores: `blind/<task>/result.json`
- Unblinded scores: `results.json`
