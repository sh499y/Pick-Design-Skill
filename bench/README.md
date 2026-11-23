# Swiss poster benchmark

A review loop for improving the skills. An agent designs one poster from a task brief in Penpot or Figma, you rate it in a file, and the ratings are aggregated and turned into skill changes.

The tasks are 12 posters from [Swiss in CSS](https://swissincss.com/) (Jon Yablonski's CSS recreations of International Typographic Style posters). The agent does **not** copy a poster 1:1. It gets the poster's content and a written description of its character, and designs its own poster with the skills. The review judges whether the character survives and whether the skills produced good grid, type and file work.

```mermaid
flowchart LR
    T["bench/tasks/id.md<br/>content + character"] --> A["Agent run<br/>bench/AGENT.md"]
    A --> R["bench/runs/run/<br/>poster.png, shapes.json,<br/>audit.json, notes.md"]
    R --> U["You fill review.md<br/>bench/rubric.md"]
    U --> S["report.mjs<br/>scores, tags, comments"]
    S --> P["Analysis and<br/>proposed skill changes"]
    P --> M["Change skills on main,<br/>merge main into benchmark"]
    M --> A
```

## Layout

| Path | What it is |
|---|---|
| `tasks/*.md` | One brief per poster: content (verbatim), character to keep, room to move, what to avoid, what the reviewer looks at |
| `rubric.md` | Criteria, scale, distance from the original, verdict, tags mapped to skill areas |
| `AGENT.md` | Protocol the agent follows for a run |
| `templates/` | `notes.md` (agent) and `review.md` (you), copied into each run |
| `adapters/figma-collect.js` | `use_figma` snippet that reads a Figma frame into the audit's `shapes.json` format |
| `scripts/` | `new-run.mjs`, `fetch-references.mjs`, `report.mjs` |
| `runs/` | One folder per run, committed |
| `references/` | Downloaded original pages and screenshots, git-ignored (the site is "All Rights Reserved") |
| `reports/` | Saved reports, optional |

## Tasks

| Task | Poster | Difficulty | Stresses |
|---|---|---|---|
| `konstruktive-grafik` | Hans Neuburg, 1958 | 1 | heavy outlines, bleed, text band |
| `musica-viva-1958` | Müller-Brockmann, 1958 | 1 | three-column foot, scale progression |
| `jazz-and-pop` | Markus Bruggisser, 1978 | 1 | ruled list in one size, framed object |
| `berlin-layout` | Anton Stankowski, 1971 | 1 | weight contrast, hairlines, stripes clipped by columns |
| `zurich-tonhalle-beethoven` | Müller-Brockmann, 1955 | 2 | arc progression, label/value table in the centre |
| `juni-festwochen-1959` | Müller-Brockmann, 1959 | 2 | 45° bar field, four-column foot |
| `tonhalle-quartett` | Müller-Brockmann, 1958 | 2 | circles sized by columns, opacity |
| `akari` | Kunstgewerbemuseum, 1975 | 2 | gradients, centre-axis split |
| `kunststipendium` | Pierre Keller, 1970 | 2 | 4 × 4 fields, systematic variation |
| `cbc-annual-report` | Burton Kramer, 1974 | 2 | one module cut by a grid, symmetric figure |
| `zurich-tonhalle-1955` | Müller-Brockmann, 1955 | 3 | 30° rotated grid, rule weights |
| `zurich-tonhalle-1958` | Müller-Brockmann, 1958 | 3 | 45° grid, two square sizes |

The content in the briefs is taken from the CSS versions, with obvious typos fixed (for example "dienslag", "geschinossen" and "cinque danses").

## Running

```bash
npm run bench:refs                    # once: download references + screenshots (needs Chrome)
npm run bench:new -- --task akari --tool penpot --model "<model>"
```

Then ask the agent in Cursor, for example: *"Run benchmark task `akari` in Penpot, run folder `bench/runs/…`"*. The project rule `.cursor/rules/swiss-poster-bench.mdc` points it to `AGENT.md`. The agent can also create the run folder itself.

## Reviewing

Open `bench/runs/<run>/poster.png` (and the design file linked in `meta.json`), read `notes.md`, then fill `review.md`: scores 1–5, `distance`, `verdict`, `tags` and the three comment sections. `rubric.md` explains each field. Write comments in any language.

## Analysing

```bash
npm run bench:report                  # Markdown to stdout
npm run bench:report -- --out bench/reports/2026-11-23.md
```

The report shows each run, the mean scores by tool, skills commit and task, the weakest criteria, the distance spread, tag counts, and all your comments.

Analysis (ask the agent: *"Analyse the benchmark reviews"*):

1. Run the report and read every rated run's `review.md`, `notes.md` ("Skill gaps") and `audit.json`.
2. Group the findings by skill area: the tag table in `rubric.md` maps tags to skills. Look for patterns that repeat across tasks or tools, not one-off taste.
3. Propose concrete changes (file, rule, script), each with the runs that support it. Apply them only after your approval.
4. Re-run the same tasks after the change. The report's "skills commit" table shows whether the scores moved.

## Branches

The benchmark lives on the `benchmark` branch, and skill changes go to `main`. After changing a skill on `main`, run `git merge main` on `benchmark` before the next runs. Each run's `meta.json` records the last commit that touched the skills, scripts, knowledge or templates, so scores stay comparable across versions. Avoid running with uncommitted skill changes (`new-run.mjs` warns).

## Tests

```bash
npm run bench:test
```
