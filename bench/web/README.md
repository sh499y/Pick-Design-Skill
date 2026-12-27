# Web benchmark

Briefs for judging websites.

1. Build `page.html` from a brief in `tasks/`, once per variant.
2. Gate: `node scripts/audit-web.mjs --in page.html --shots out/` must report no errors.
3. Judge the 1440 and 390 px screenshots blind with `JUDGE.md`.
