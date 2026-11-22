# Pack: Measure, leading, and type pairing

Source pages ~25–32, 39–41 (scan markers).

## Column width (measure)
- Legibility equals design importance: type size, line length, and leading together.
- Normal reading distance (print): **30–35 cm** — size type for the primary reading distance.
- Empirical rule: ~**7 words per line** for longer text; book also cites ~**10 words** as an easy average. Treat **7–10** as the acceptance band.
- Too long → horizontal tracking fatigue. Too short → too many line changes.
- Column width must scale with type size (8 pt → narrow; 20–30 pt → wide).
- When title + body share one column width, size the measure for the **body**, not the title.
- Short texts / ads / titles may break these rules for emphasis.

## Tracking
- Insist on **normal** letter-spacing (photo-typesetting often set too tight).
- Web: `letter-spacing: normal`; avoid over-tight UI defaults on body copy.

## Leading
- Too tight → “doubling” (eye takes in neighbouring lines).
- Too open → lines feel isolated; hard to find the next line; layout looks dead.
- Good leading carries the eye line to line and stabilises reading rhythm.
- Multi-size pages: harmonize leadings to a **common vertical module**.
- Leading size also determines how many lines fit on a page (and thus field math).
- Long prose: relatively open leading **plus** paragraphing (empty line, indent, initial, small caps).
- Poetry / short notices: leading often aesthetic/psychological; poems usually wider leading.

## Body vs display
- Prefer **one type family** for unity.
- **Never mix same-style faces** (e.g. Helvetica + Univers; Garamond + Bodoni).
- Size steps must be **visibly distinct** (e.g. 6 vs 9 pt).
- Weight steps create grey-value contrast: regular / semi-bold / bold.
- Title placement patterns (space, weight, size, italic, rule) — see book examples 1–8 (p.40–41).

## Agent procedure
1. Pick body size for reading distance / viewport.
2. Compute measure for 7–10 words (`compute-measure.mjs`).
3. Suggest unitless line-height (`suggest-line-height.mjs`); avoid extremes.
4. Validate column count against container width (`validate-column-count.mjs`).
5. Keep one family; contrast via size/weight/placement.

## Modern web mapping
- Prefer `max-width` in `ch` (≈ words × avg chars/word) or `rem`.
- Unitless `line-height` (e.g. 1.4–1.6 for body prose).
- Respect `prefers-reduced-motion`; ensure contrast (WCAG) — book does not cover a11y.
