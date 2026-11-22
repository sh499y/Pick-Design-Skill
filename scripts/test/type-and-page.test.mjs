import { test } from "node:test";
import assert from "node:assert/strict";
import { typeScale, typeScaleCss } from "../lib/type-scale.mjs";
import { buildFontStack, pairingError, resolveFace, loadTypefaces } from "../lib/typefaces.mjs";
import { scaffold } from "../scaffold-page.mjs";

test("type scale: book anchors on the 12 pt module", () => {
  const ten = typeScale(10, 2);
  assert.ok(ten.captions.some((c) => c.size === 6 && c.leading === 0), "2 x 6/0 = 10/2");
  assert.ok(ten.display.some((c) => c.size === 20 && c.leading === 4), "20/4 = 2 x 12");
  const nine = typeScale(9, 3);
  assert.ok(nine.captions.some((c) => c.size === 7 && c.leading === 1), "3 x 7/1 = 2 x 9/3");
});

test("type scale: every step nests into the body module", () => {
  const { M, scale } = typeScale(16, 8);
  for (const s of scale) {
    const ratio = s.role === "caption" ? (s.lineModule * s.captionLines) / M : s.lineModule / M;
    assert.ok(Number.isInteger(Math.round(ratio * 1e9) / 1e9), `${s.size}/${s.leading}`);
  }
  assert.match(typeScaleCss(scale, M, "px"), /--size-caption: var\(--size-caption-3in2\)/);
});

test("fonts: the book's same-style rule is enforced", () => {
  assert.ok(pairingError(resolveFace("helvetica"), resolveFace("univers")));
  assert.ok(pairingError(resolveFace("garamond"), resolveFace("bodoni")));
  assert.equal(pairingError(resolveFace("garamond"), resolveFace("akzidenz-grotesk")), null);
  assert.throws(() => buildFontStack({ face: "helvetica", display: "univers" }), /same style/);
});

test("fonts: OCR alias and Google URL contain only existing styles", () => {
  assert.equal(resolveFace("berthold").id, "akzidenz-grotesk");
  const { url } = buildFontStack({ face: "caslon", display: "clarendon" });
  assert.match(url, /family=Libre\+Caslon\+Text:ital,wght@0,400;0,700;1,400&/);
  assert.match(url, /family=Zilla\+Slab/);
  const display = buildFontStack({ face: "caslon", alt: "Libre Caslon Display" });
  assert.match(display.url, /family=Libre\+Caslon\+Display&display=swap/);
  assert.ok(display.warnings.length > 0);
});

test("fonts: every face has a substitute with measured metrics", () => {
  for (const [id, f] of Object.entries(loadTypefaces().faces)) {
    assert.ok(f.substitute.family, id);
    assert.ok(f.substitute.capHeight > 0.5 && f.substitute.capHeight < 0.85, `${id} cap height`);
    assert.ok(f.substitute.weights.includes(400), `${id} regular`);
  }
});

test("scaffold: page with grid, fonts, tokens and overlay", () => {
  const { html, css } = scaffold({
    preset: "32",
    face: "garamond",
    display: "akzidenz",
    content: {
      title: "T",
      blocks: [
        { type: "title", text: "A & B", span: [4, 1] },
        { type: "image", alt: "x", span: [2, 3] },
        { type: "text", text: "p1\n\np2", span: [2, 3] },
      ],
    },
  });
  assert.match(html, /<div class="grid-32" data-cols="4" data-rows="8">/);
  assert.match(html, /A &amp; B/);
  assert.match(html, /field-2x3 field-media" style="--media-ratio: [\d.]+"/);
  assert.match(html, /EB\+Garamond/);
  assert.match(html, /show-grid/);
  assert.match(css, /--font-body: "EB Garamond"/);
  assert.match(css, /\.title-4/);
  assert.match(css, /@container grid/);
  assert.throws(() => scaffold({ preset: "8", content: { blocks: [{ type: "text", text: "x", span: [3, 1] }] } }), /exceeds/);
});
