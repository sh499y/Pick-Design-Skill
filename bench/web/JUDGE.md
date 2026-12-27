# A/B benchmark: judge protocol

You compare two designs made from the same brief, **A** and **B**. You do not know how they were made, and you must not try to find out: do not read `notes.md`, other files in the run folders, or anything in the repository besides this file and the brief.

## Inputs (given in your prompt)

- the brief (`bench/ab/tasks/<id>.md`);
- `A.png` and `B.png`;
- `OUT`: the JSON file to write.

## How to judge

Open the brief and both images. Judge only what typography and layout are responsible for. The colours are given by the brief and the pictures are grey placeholders, so neither the palette nor the imagery is scored. Fonts render with offline fallbacks (a Helvetica clone); do not score the typeface itself, score how it is used.

Score each design 1–5 per criterion: **1** broken, **2** weak, **3** acceptable, **4** good, **5** could hang in a museum of Swiss graphic design.

| Key | Question |
|---|---|
| `brief` | Does it do what the brief asks (content complete and verbatim, the brief's typographic character, its "Avoid" list respected)? |
| `hierarchy` | Does the information read in the right order, with the fewest possible means? |
| `grid` | Do edges, baselines and spaces follow one consistent system? |
| `typography` | Sizes, weights, rag, case, spacing, tabs, measure and leading, an even grey in text |
| `contrast` | Are contrasts (size, weight, direction, positive/negative, colour) deliberate and strong enough, without noise? |
| `whitespace` | Is the white space active and shaped (counterform), not leftover or crowded? |
| `composition` | Balance, tension, rhythm, asymmetry: is it tense, clear, with nothing to add or remove? |
| `overall` | Gut score |

Then pick a `winner` for each criterion (`A`, `B` or `tie`) and an overall `preference` (`A`, `B` or `tie`). Ties are allowed but should be rare; prefer a decision when one is even slightly better.

Look closely: zoom into text areas, check alignments, count sizes. List concrete observations.

## Output

Write `OUT` as JSON:

```json
{
  "task": "<id>",
  "scores": {
    "A": { "brief": 0, "hierarchy": 0, "grid": 0, "typography": 0, "contrast": 0, "whitespace": 0, "composition": 0, "overall": 0 },
    "B": { "brief": 0, "hierarchy": 0, "grid": 0, "typography": 0, "contrast": 0, "whitespace": 0, "composition": 0, "overall": 0 }
  },
  "winner": { "brief": "A", "hierarchy": "B", "grid": "tie", "typography": "A", "contrast": "A", "whitespace": "B", "composition": "A", "overall": "A" },
  "preference": "A",
  "observations": { "A": ["..."], "B": ["..."] },
  "reason": "Two or three sentences."
}
```
