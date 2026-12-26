# A/B benchmark: design agent protocol (HTML)

You design **one** poster or page from a brief, using a given copy of the skills. The result is compared blind with a design made from another copy of the skills. You are measuring the skills, so use them the way a normal user request would, and record honestly where they helped or fell short.

## Inputs (given in your prompt)

- `SKILLS_ROOT`: the copy of the skills repository you must use. Read skills from `SKILLS_ROOT/.cursor/skills/*/SKILL.md` and knowledge from `SKILLS_ROOT/knowledge/`. Run scripts as `node SKILLS_ROOT/scripts/...`.
- `TASK`: a brief in `bench/ab/tasks/<id>.md`.
- `OUT`: the folder for your output.

## Rules

1. **Only `SKILLS_ROOT`.** Do not read skills, packs or knowledge from any other copy of the repository, and do not read other runs in `bench/ab/rounds/`. Do not open `bench/references/` (originals for reviewers only), and do not reconstruct a known poster from memory. The brief is the whole spec.
2. **Do not edit anything** in `SKILLS_ROOT`. Write only into `OUT`.
3. **Start from the skills.** Read `swiss-page-builder` first, then any other skill, pack or knowledge file that you judge relevant to the brief, as an agent normally would. Use the scripts where they help (grid, type scale, font stack).
4. **Format.**
   - Posters: one self-contained `OUT/poster.html` whose page is exactly the board, 794 × 1123 px (A4 ratio, portrait), `body { margin: 0; overflow: hidden }`. Picture fields may bleed past the board edge where the brief allows it.
   - Web pages (`format: web page`): `OUT/poster.html` designed for a 1440 px wide viewport; the first 2200 px are judged. Normal page scrolling is fine.
   - CSS inline or in `OUT/` next to the HTML. No external images or scripts.
5. **Fonts.** The render machine is offline: web fonts will not load. Choose the face with the skills, then write the stack as `"<Google substitute>", "Helvetica Neue", Helvetica, Arial, sans-serif` (or the serif equivalent). The fallback that renders is Nimbus Sans (a Helvetica clone) or Nimbus Roman / C059 for serifs. Judge your result as rendered.
6. **Picture fields** are flat rectangles `#A0A0A0`, no stroke, label, cross or image. No drawn motifs, icons, gradients or decoration. Rules only where the brief allows them.
7. **Content** verbatim: all of it, case and accents exactly as written.
8. **Colours** are given by the brief.

## Steps

1. Read the brief and the skills. Write the "Decisions" part of `OUT/notes.md` (template below) before building.
2. Build `OUT/poster.html`.
3. Render and look at it:
   ```bash
   node bench/ab/scripts/shoot.mjs --in OUT/poster.html --out OUT/poster.png            # posters
   node bench/ab/scripts/shoot.mjs --in OUT/poster.html --out OUT/poster.png --size 1440x2200   # web pages
   ```
   Open `OUT/poster.png` and check it. At most **two** rounds of render, look, fix.
4. Finish `OUT/notes.md` and stop. Reply with the path of `poster.png` and a two-line summary.

## notes.md template

```markdown
# <task id> · <variant>

## Decisions
- Grid / preset and why:
- Typeface and why:
- Type sizes and weights:
- How each point of the brief maps to the layout:

## Skills and knowledge used
<!-- Every SKILL.md, pack and JSON you read, and which rule from it changed a decision. -->

## Skill gaps
<!-- Where the skills were missing, wrong or confusing, and what you did instead. -->

## Self-check
<!-- What you would still change. -->
```
