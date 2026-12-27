import { scaffoldWeb, phoneSlot, titleFit, longestWord } from "../scaffold-web.mjs";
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

test("scaffold: requested body size is not overridden by pattern defaults", () => {
  const { css } = scaffold({ preset: "32", face: "garamond", bodyPx: 18 });
  assert.match(css, /--size-body: 1\.125rem/);
  assert.match(css, /:where\(:root\) \{\s*--line-module/);
  assert.doesNotMatch(css, /^:root \{\s*--line-module: 1\.5rem;/m);
});

test("scaffold-web: escapes content, blocks script URLs, draws no separators", () => {
  const { html, css } = scaffoldWeb({
    content: {
      brand: "B",
      hero: { title: "A <b>", href: "javascript:alert(1)", action: "go" },
      sections: [{ type: "list", label: "L", items: [{ title: "t", href: "#x" }] }],
    },
  });
  assert.match(html, /A &lt;b&gt;/);
  assert.doesNotMatch(html, /javascript:alert/);
  assert.doesNotMatch(html, /<hr/);
  assert.doesNotMatch(css, /inset 0 -?\dpx|border-(top|bottom):/);
  assert.throws(() => scaffoldWeb({ content: { hero: { title: "x" }, sections: [{ type: "nope" }] } }), /Unknown section/);
});

test("scaffold-web phone: title fit follows the longest word", () => {
  assert.equal(titleFit("Porządek, który widać."), longestWord("Porządek,"));
  assert.ok(Math.abs(longestWord("Porządek,") - 4.4) < 0.4, "about 4.4 em in bold Heros");
  assert.ok(longestWord("Konstruktionsbüro") > 8.2, "long words are not underestimated");
  assert.equal(titleFit("a b c d e f g h ".repeat(20)), 7, "a long title stays at 48 px or more");
});

test("scaffold-web phone: card slots vary and never leave a lone half", () => {
  const slots = (n, even) => Array.from({ length: n }, (_, i) => phoneSlot(i, n, even)[0]);
  assert.deepEqual(slots(4), ["p-full", "p-half", "p-half", "p-right"]);
  assert.deepEqual(slots(6), ["p-full", "p-half", "p-half", "p-right", "p-full", "p-left"]);
  assert.deepEqual(slots(3, true), ["p-full", "p-half", "p-half"]);
  for (let n = 1; n < 13; n++) for (const even of [false, true]) assert.equal(slots(n, even).filter((s) => s === "p-half").length % 2, 0, `${n} cards`);
});

test("scaffold-web phone: menu, crops, hero picture, contact links", () => {
  const { html } = scaffoldWeb({
    content: {
      brand: "B",
      menu: "Menü",
      close: "Zu",
      nav: [{ label: "N", href: "#n" }],
      hero: { title: "T" },
      sections: [
        { type: "media", src: "a.svg", alt: "", phone: { src: "b c.svg", ratio: 0.9, focus: "60% 100%" } },
        { type: "cards", label: "C", items: [{ src: "c.svg", alt: "", title: "Plain", phone: { focus: "0; color: red" } }] },
      ],
      footer: [["Mail", ["a@b.ch", "+41 52 000 00 00"]], ["Since", ["80-000 Gdańsk", "2017-2026"]]],
    },
  });
  assert.match(html, /viewport-fit=cover/);
  assert.match(html, /popovertarget="menu">Menü</);
  assert.match(html, /popovertargetaction="hide">Zu</);
  assert.match(html, /class="hero pictured"[\s\S]*media="\(max-width: 35\.99rem\)" srcset="b%20c\.svg"/);
  assert.match(html, /--ratio-s: 0\.9; --focus: 60% 100%"/);
  assert.doesNotMatch(html, /color: red/);
  assert.match(html, /<h3 class="h3">Plain<\/h3>/, "no link without href");
  assert.match(html, /mailto:a@b\.ch/);
  assert.match(html, /tel:\+41520000000/);
  assert.doesNotMatch(html, /tel:(80|2017)/);
  assert.doesNotMatch(scaffoldWeb({ content: { hero: { title: "T" } } }).html, /<nav|<button/, "no nav, no menu");
});
