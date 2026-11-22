# Pack: Type scale as nested baseline modules

Source: “Construction of the grid”, pages ~51–53.

## Principle
In a refined grid, not only text lines align with pictures — **captions, titles, and subtitles** share the same vertical rhythm.

Caption/title line modules must equal an integer multiple (or exact divisor stack) of the body line module:

```
line_module = size_pt + leading_pt
```

## Worked ratios from the book
| Role | Size + leading | Module | Relation to body 10/12 |
|---|---|---|---|
| Body | 10 pt + 2 pt | 12 pt | base |
| Caption | 6 pt solid × 2 lines | 12 pt | 2 caption lines = 1 body line |
| Title | 20 pt + 4 pt | 24 pt | 1 title line = 2 body lines |

## Rules
- Subordinate captions: italic or smaller face, but still on-module.
- If another size is needed, repeat the same modular arithmetic.
- When title lines align with text lines, grid fields align too.

## Agent procedure
1. Fix body `font-size` and `line-height` → body module.
2. Run `type-module-scale.mjs` for candidate caption/title sizes.
3. Emit CSS variables `--step-0…n` and `--line-module`.
4. Place titles/captions so their boxes occupy whole modules.

## Modern web mapping
- CSS: `line-height` unitless; sizes in `rem`.
- Optional: `margin-block` in multiples of `--line-module`.
- Avoid half-leading hacks that break baseline grids; prefer padding that is a multiple of the module.
- Fluid type (`clamp`) is allowed if the **computed** line box still snaps to the module at each breakpoint (approximate if needed).
