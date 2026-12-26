#!/usr/bin/env python3
"""Assemble styles.css for the HTML skill test pages."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
SCRIPTS = ROOT / "scripts"
TEMPLATES = ROOT / "templates"

SITES = {
    "blog": {
        "face": ["--face", "garamond", "--display", "akzidenz"],
        "preset": "32",
        "cap": "0.65",
        "max_width": "47.5",
        "min_col": "10",
        "theme": "--accent: #d0021b; --paper: #fbfaf7; --ink: #111; --tint: #e9e7e2; --type-area: 47.5rem;",
    },
    "portfolio": {
        "face": ["--face", "helvetica"],
        "preset": "8",
        "cap": "0.728",
        "max_width": "52",
        "min_col": "11",
        "theme": "--accent: #d0021b; --paper: #f7f6f2; --ink: #111; --tint: #e4e1d8; --type-area: 52rem;",
    },
    "shop": {
        "face": ["--face", "akzidenz-grotesk"],
        "preset": "12",
        "cap": "0.66",
        "max_width": "67.5",
        "min_col": "11",
        "theme": "--accent: #d0021b; --paper: #fff; --ink: #111; --tint: #eceae4; --type-area: 67.5rem;",
    },
}

PAGE_SHEET = """
/* Website frame: equal sides, type area on the centre axis. */
.page {
  padding-inline: clamp(1rem, 5vw, 4rem);
}
.page .grid-wrap,
.site-header,
.site-footer {
  margin-inline: auto;
}

/* Site chrome, forms, measure. Spacing stays on the line module. */
.skip {
  position: absolute;
  inset-inline-start: 1rem;
  inset-block-start: -4rem;
  background: var(--paper);
  color: var(--ink);
  padding: 0.5rem 0.75rem;
  z-index: 20;
}
.skip:focus { inset-block-start: 1rem; }

.site-header,
.site-footer {
  max-width: var(--type-area);
  margin-inline: auto;
}
.site-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: var(--line-module);
  margin-block-end: calc(2 * var(--line-module));
  padding-block-end: var(--line-module);
  background: linear-gradient(currentColor, currentColor) left bottom / 100% var(--rule, 1px) no-repeat;
}
.site-name { font-weight: var(--weight-semibold, 600); }
.site-name a { color: inherit; text-decoration: none; }
.site-nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--line-module);
  list-style: none;
  padding: 0;
  margin: 0;
}
.site-nav a { color: inherit; text-underline-offset: 0.15em; }
.site-nav a[aria-current="page"] { font-weight: var(--weight-semibold, 600); }
.site-footer {
  margin-block-start: calc(3 * var(--line-module));
  padding-block-start: var(--line-module);
  background: linear-gradient(currentColor, currentColor) left top / 100% var(--rule, 1px) no-repeat;
}

.measure { max-width: 60ch; }

:focus-visible {
  outline: 2px solid var(--accent, #d0021b);
  outline-offset: 2px;
}

button,
.button,
input,
select,
textarea {
  font: inherit;
  color: inherit;
  min-height: calc(2 * var(--line-module));
}
button,
.button {
  display: inline-flex;
  align-items: center;
  padding-inline: 0.75rem;
  border: 1px solid currentColor;
  background: var(--ink);
  color: var(--paper);
  cursor: pointer;
}
input,
select,
textarea {
  width: 100%;
  padding-inline: 0.5rem;
  border: 1px solid currentColor;
  background: var(--paper);
}
label { display: block; }
.stack > * + * { margin-block-start: var(--line-module); }
.price { font-weight: var(--weight-semibold, 600); }

@media (prefers-reduced-motion: reduce) {
  * { scroll-behavior: auto; }
}
"""


def run(args):
    return subprocess.check_output(["node", *args], cwd=ROOT, text=True)


def main():
    patterns = (TEMPLATES / "patterns.css").read_text()
    shell = (TEMPLATES / "page-shell.css").read_text()
    scale = run([str(SCRIPTS / "type-module-scale.mjs"), "--body-size", "16", "--body-leading", "8", "--unit", "px", "--css"])
    for name, spec in SITES.items():
        fonts = run([str(SCRIPTS / "font-stack.mjs"), *spec["face"], "--css"])
        grid = run([
            str(SCRIPTS / "emit-css-grid.mjs"),
            "--preset", spec["preset"],
            "--body-size", "1",
            "--line-height", "1.5",
            "--cap-height", spec["cap"],
            "--max-width", spec["max_width"],
            "--min-col", spec["min_col"],
        ])
        extra = (OUT / name / "page.css").read_text()
        css = "\n\n".join([
            f"/* HTML skill test: {name} */",
            fonts,
            scale,
            f":root {{ {spec['theme']} }}",
            patterns,
            shell,
            grid,
            PAGE_SHEET,
            extra,
        ])
        (OUT / name / "styles.css").write_text(css)
        print(f"wrote {name}/styles.css ({len(css)} bytes)")


if __name__ == "__main__":
    main()
