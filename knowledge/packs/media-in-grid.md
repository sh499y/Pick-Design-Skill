# Pack: Media in the grid (photo, illustration, tint)

Source pages ~87–92.

## Photographs
- Photos are often shot without a grid; collaboration lets the photographer compose to the designer’s fields.
- In layout: size photos to 1…N fields; keep gutters.

## Cut-outs need a backing
A free-standing cut-out risks looking optically indeterminate. Stabilize by:
1. Underlay with a **colour / tint area** sized to a grid field
2. **Line border** with field dimensions
3. Top/bottom **rules** marking field limits, cut-out between them

Industrial pattern: overprint a colour area on a photo for dominance when full colour is too costly.

## Illustrations, drawings, tables, stats
- Treat like photographs — fit to grid fields.
- Cut-out illustrations: place so background corresponds to a field; light halftone/tint backing ties them in while keeping vitality.
- Closed geometric illustrations: give them the **width of the text column** for formal integration.
- To look more compact: face with grey tone; for emphasis: colour underlay.

## Solid tint + text (edge problem)
When tint and text share the same lateral boundaries, text starting/ending on the tint edge looks bad.

**Solution a:** Tint = field; indent text a few points inside the tint (both sides).  
**Solution b:** Extend tint beyond the text block so text sits inside the tint.

Choice depends on whether you want the **type** or the **tint** to align with neighbouring text lines. Neither is perfect.

## Agent procedure
1. Map every media block to an integer field span (`span-map` via build script JSON).
2. Never let cut-outs float without a field-sized backing or rules.
3. For tinted text blocks, apply inset (a) or expanded tint (b).
4. Align media top/bottom to the body line module.

## Modern web mapping
- CSS Grid `grid-column` / `grid-row` spans.
- `object-fit: cover` inside field-sized frames.
- Tint blocks: background on a grid item; padding for solution (a).
- Avoid card chrome unless it is the interaction container; field backing is structural, not decorative “card UI”.
