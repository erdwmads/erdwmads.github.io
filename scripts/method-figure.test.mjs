// The method illustrations in the Analytical Pathway (src/components/MethodFigure.astro, src/components/method-figure.js,
// src/scripts/method-illustrations.js, components/method-figure.css; 2026-12-02), checked from source: only the EBSD
// and single-grain XRD steps carry one, each captioned as an illustration and not a measurement; the Kikuchi pattern
// marks its zone axes with 1 to 2 px points and no flare, its bands close outside the screen; the lattice keeps strong
// and faint reflections clearly apart and registers them on detector frames; the drawing is complete in the markup and
// the script only plays it, then lets it rest, and never under reduced motion, FX off or low power.
import assert from "node:assert/strict";
import test from "node:test";
import { pathway } from "../src/data/project.mjs";
import { CENTRE, illustrationKinds, kikuchiPattern, modelBrackets, reciprocalLattice, VIEW } from "../src/components/method-figure.js";
import { read } from "./lib/site-paths.mjs";
import { cssRules } from "./lib/css-rules.mjs";

const points = (path) => [...path.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map((match) => [Number(match[1]), Number(match[2])]);
const distance = ([x, y]) => Math.hypot(x - CENTRE, y - CENTRE);

test("only the EBSD and single-grain XRD steps carry an illustration, and each says what the method shows", () => {
  const illustrated = pathway.filter((step) => step.illustration);
  assert.deepEqual(illustrated.map((step) => [step.id, step.illustration.kind]), [["ebsd-fib", "kikuchi"], ["single-grain-xrd", "reciprocal-lattice"]]);
  assert.deepEqual([...illustrationKinds], ["kikuchi", "reciprocal-lattice"]);
  for (const step of illustrated) {
    assert.ok(Object.isFrozen(step.illustration), `${step.id}: the illustration is frozen with its step`);
    const { caption } = step.illustration;
    assert.ok(caption.length > 30 && caption.length < 140, `${step.id}: one short line`);
    // The caption describes the method in general; it never reports a finding, a sample or dolomite.
    assert.doesNotMatch(caption, /\b(?:dolomite|Orgueil|we|I|my|found|shows that|confirm|result|measured|ordered)\b/i, `${step.id}: ${caption}`);
  }
  // The statuses stay as the owner set them (scripts/project-facts.test.mjs pins them all).
  assert.equal(illustrated[0].status, "Completed");
  assert.equal(illustrated[1].status, "Completed");
});

test("the figure is captioned as an illustration, not a measurement, and drawn only in the accent and tokens", () => {
  const source = read("src/components/MethodFigure.astro");
  assert.match(source, /<Marker kind="evidence" value="model" \/>/, "the model's corner brackets mark the caption");
  assert.match(source.replace(/&nbsp;/g, " ").replace(/<br \/>/g, ""), /Illustration · not a measurement/);
  assert.match(source, /<figcaption class="method-figure__caption">/);
  assert.match(source, /role="img" aria-label=\{label\}/, "the drawing has a name");
  assert.doesNotMatch(source, /#[0-9a-f]{3,8}\b|rgba?\(|<style/i, "no literal colour or style element in the markup");
  for (const match of source.matchAll(/\b(?:stroke|fill)="([^"{]+)"/g)) assert.ok(["currentColor", "none"].includes(match[1]), `literal ${match[0]}`);
  assert.match(read("src/components/AnalyticalPathway.astro"), /\{step\.illustration && <MethodFigure kind=\{step\.illustration\.kind\} caption=\{step\.illustration\.caption\} \/>\}/, "the pathway carries the figures (the compact strip, which had none, left with the Research Log on 2026-12-04)");
  // The model's four corner brackets, 2 units inside the 120-unit view.
  assert.equal((modelBrackets.match(/M/g) || []).length, 4);
  assert.match(source, new RegExp(`viewBox="0 0 ${VIEW} ${VIEW}"`));
});

test("the Kikuchi pattern: bands close outside the screen, zone axes are small points inside it, no flare", () => {
  const { radius, bands, zones } = kikuchiPattern();
  assert.ok(bands.length >= 6 && bands.length <= 12, `${bands.length} bands: enough to read as a pattern, few enough to stay calm at 120 px`);
  for (const band of bands) {
    const outline = points(band.path);
    assert.ok(band.path.endsWith("Z") && outline.length >= 20, band.hkl);
    // The path is drawn with its stroke as the two edges; its two closing segments must lie beyond the screen's mask.
    const half = outline.length / 2;
    for (const index of [0, half - 1, half, outline.length - 1]) assert.ok(distance(outline[index]) > radius + 2, `${band.hkl}: end ${index} at ${distance(outline[index]).toFixed(1)}`);
    assert.ok(band.reach >= 0 && band.reach < 1, `${band.hkl}: passes over the screen`);
    assert.ok(band.fill > 0 && band.fill <= 1 && band.edge >= 0.5 && band.edge <= 1);
  }
  assert.ok(zones.length >= 3, "several zone axes where bands meet");
  for (const zone of zones) {
    assert.ok(zone.r >= 0.75 && zone.r <= 1, "a zone axis is a 1.5 to 2 px point, never a flare");
    assert.ok(Math.hypot(zone.cx - CENTRE, zone.cy - CENTRE) < radius, "inside the screen");
  }
  assert.deepEqual(zones.map((zone) => zone.reach), [...zones.map((zone) => zone.reach)].sort((a, b) => a - b), "zones in order from the centre, as the sweep reaches them");
  assert.ok(zones[0].reach < 0.2, "the main zone axis sits near the pattern centre");
});

test("the reciprocal lattice: strong and faint reflections stay clearly apart, on detector frames, around an empty (000)", () => {
  const { limit, strong, faint, arc, grains } = reciprocalLattice();
  const strongSpots = strong.flatMap((group) => group.spots), faintSpots = faint.flatMap((group) => group.spots);
  assert.ok(strongSpots.length >= 24 && faintSpots.length >= 30);
  const maxFaint = Math.max(...faintSpots.map((spot) => spot.r)), minStrong = Math.min(...strongSpots.map((spot) => spot.r));
  assert.ok(minStrong >= maxFaint * 1.4, `strong reflections (r >= ${minStrong}) stand clearly above faint ones (r <= ${maxFaint})`);
  for (const spot of [...strongSpots, ...faintSpots]) {
    const r = Math.hypot(spot.cx - CENTRE, spot.cy - CENTRE);
    assert.ok(r > 4 && r <= limit + 0.1, "no reflection on the direct beam; none past the resolution limit");
  }
  const frame = 1000 / 12;
  for (const group of [...strong, ...faint]) {
    assert.ok(Math.abs(group.at / frame - Math.round(group.at / frame)) < 0.02, `${group.at} ms is on a detector frame`);
    assert.ok(group.at >= 0 && group.at <= 1700);
  }
  // Strong reflections register from the inner shells outward.
  const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;
  const byShell = strong.map((group) => [group.at, mean(group.spots.map((spot) => Math.hypot(spot.cx - CENTRE, spot.cy - CENTRE)))]);
  assert.ok(byShell[0][1] < byShell.at(-1)[1], "the first strong frame lies nearer the beam than the last");
  assert.ok(arc.length >= 6 && grains.length >= 20, "one spotty powder arc");
});

test("the stylesheet keeps every hairline at 1 px, draws in tokens only and hides the pattern only while waiting on screen", () => {
  const css = read("src/styles/folio/components/method-figure.css");
  const rules = cssRules(css);
  const find = (selector, condition) => rules.find((rule) => rule.selectors.includes(selector) && (condition === undefined ? !rule.conditions.length : rule.conditions.some((c) => c.includes(condition))));
  assert.ok(find(".method-figure__art *").declarations.some((d) => d.property === "vector-effect" && d.value === "non-scaling-stroke"));
  assert.ok(find(".method-figure__art").declarations.some((d) => d.property === "color" && d.value === "var(--obs-accent)"));
  for (const [selector, token] of [[".method-figure__band", "--obs-illus-band"], [".method-figure__spot", "--obs-illus-spot"], [".method-figure__faint", "--obs-illus-faint"], [".method-figure__point", "--obs-illus-point"], [".method-figure__screen", "--obs-illus-screen"]]) {
    assert.ok(find(selector).declarations.some((d) => d.property === "fill" && d.value === `var(${token})`), selector);
  }
  assert.ok(find('.method-figure[data-illus-state="armed"] .method-figure__live', "screen"), "the waiting state applies on screen only, never in print");
  const tokens = read("src/styles/folio/00-tokens.css");
  // Light: brass on the paper, no band wash, rings rather than filled reflections, no glow.
  const light = tokens.slice(tokens.indexOf(':root:where([data-theme="light"]'));
  for (const [token, value] of [["--obs-illus-band", "transparent"], ["--obs-illus-spot", "transparent"], ["--obs-illus-halo", "transparent"], ["--obs-illus-point", "var(--obs-accent)"]]) {
    assert.ok(light.includes(`${token}: ${value};`), `Light ${token}`);
  }
});

test("the script plays the drawing the markup holds, lets it rest, and stays still when motion is unwelcome", () => {
  const source = read("src/scripts/method-illustrations.js");
  assert.match(source, /prefers-reduced-motion: no-preference/);
  assert.match(source, /ambient-fx-disabled/);
  assert.match(source, /mads-power-low/);
  assert.match(source, /fill: 'backwards'/, "every animation ends on the drawing as the markup has it");
  assert.doesNotMatch(source, /fill: '(?:forwards|both)'|iterations: Infinity|requestAnimationFrame|setInterval/, "nothing loops or holds a frame");
  assert.match(source, /new IntersectionObserver/);
  assert.match(source, /addEventListener\('pointerenter'/);
  assert.match(source, /addEventListener\('focusin'/);
  assert.match(read("src/scripts/feature-loader.js"), /\['\[data-method-illustration\]', \(\) => import\('\.\/method-illustrations\.js'\)\]/);
});
