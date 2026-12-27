---
name: type-scale-baseline-modules
description: >-
  Builds nested type scales that share a vertical line module so captions and
  titles align to the body baseline grid (Müller-Brockmann ratios). Use when
  defining type scales, caption sizes, title leading, or baseline grids.
disable-model-invocation: true
---

# Type scale baseline modules

## When to use
Defining CSS type tokens, caption/title sizes, or aligning mixed sizes to one vertical rhythm.

## Instructions
1. Read [reference.md](reference.md).
2. Fix body size + leading → `line_module = size + leading` (in pt or px-equivalent).
3. Generate nested candidates:
   ```bash
   node scripts/type-module-scale.mjs --body-size 10 --body-leading 2            # book pt
   node scripts/type-module-scale.mjs --body-size 16 --body-leading 8 --unit px --css
   ```
4. Book anchors: caption **2×6pt solid = 12** ↔ body **10+2**; caption **3×7/8 = 2×9/12** (this book); title **20+4 = 24** ↔ **2×12**.
5. Emit CSS variables (`--line-module`, `--size-*`, `--lh-*`, e.g. `--size-caption-3in2`, `--size-display-2`) and place text boxes on whole modules. `templates/patterns.css` consumes these names.
6. If adding another size, re-run modular arithmetic — do not pick arbitrary off-module sizes.

## Modern mapping
Prefer `rem` + unitless `line-height`. Margins/padding in multiples of `--line-module`. Fluid type only if boxes still approximate the module per breakpoint.
