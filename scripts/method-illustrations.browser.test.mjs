// The method illustrations in the Analytical Pathway on Research (src/components/MethodFigure.astro,
// src/scripts/method-illustrations.js, components/method-figure.css; 2026-12-02):
// - the Kikuchi pattern sits in the EBSD step and the reciprocal lattice in the single-grain XRD step, after the purpose
//   and before the disclosure, each a named drawing with its museum caption "Illustration · not a measurement"; no other
//   step and no compact pathway (Research Log) carries one;
// - out of view the pattern waits unseen; in view it plays once and rests with no animation left: the Kikuchi screen
//   lights from the centre outward (the reveal grows, the zone axes appear in order of their distance), the lattice
//   turns into place while its reflections register; hover and focus play it again without hiding the drawing; on
//   hover the lattice's strong reflections never dim and the powder ring never moves;
// - reduced motion and FX off leave the still drawing (nothing waits, nothing animates); without a script the drawing is
//   complete;
// - both themes: hairlines 1 px in the accent; Light draws no band wash, strong reflections as rings (no fill) and no
//   halo; Space fills the reflections and lights the screen;
// - phones (390 px): the figure stays inside its step, the caption beside the drawing, no sideways scroll;
// - a soft navigation to Research mounts the illustrations again.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ headless: true, executablePath: process.env.EDGE_EXECUTABLE });
const base = process.env.SITE_TEST_URL || "http://127.0.0.1:52523";
const steps = { kikuchi: "ebsd-fib", "reciprocal-lattice": "single-grain-xrd" };
const figure = (kind) => `[data-method-illustration="${kind}"]`;

async function open({ path = "research.html", theme = "space", width = 1440, height = 900, reducedMotion = "no-preference", fx = true, js = true } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion, javaScriptEnabled: js });
  await context.addInitScript(({ theme, fx }) => {
    try {
      localStorage.setItem("mads-theme", theme);
      if (!fx) localStorage.setItem("madsAmbientFxEnabled", "0");
    } catch {}
  }, { theme, fx });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${base}/${path}`, { waitUntil: "load" });
  if (js) await page.evaluate(() => document.fonts.ready);
  return { context, page, errors };
}

const bring = (page, kind) => page.evaluate((selector) => {
  const element = document.querySelector(selector);
  scrollTo(0, element.getBoundingClientRect().top + scrollY - innerHeight / 3);
}, figure(kind));
const state = (page, kind) => page.locator(figure(kind)).getAttribute("data-illus-state");
const animations = (page, selector) => page.evaluate((selector) => [...document.querySelectorAll(selector)].reduce((sum, element) => sum + element.getAnimations({ subtree: true }).length, 0), selector);
const liveOpacities = (page, kind) => page.evaluate((selector) => [...document.querySelectorAll(`${selector} .method-figure__live`)].map((element) => getComputedStyle(element).opacity), figure(kind));
const rests = (page, kind) => page.waitForFunction((selector) => {
  const element = document.querySelector(selector);
  return !element.dataset.illusState && element.getAnimations({ subtree: true }).length === 0;
}, figure(kind), { timeout: 6000 });

try {
  // Placement, names and captions; the waiting state out of view.
  {
    const { context, page, errors } = await open();
    assert.equal(await page.locator(".method-figure").count(), 2, "two illustrations on Research");
    for (const [kind, step] of Object.entries(steps)) {
      const order = await page.evaluate(({ selector, step }) => {
        const item = document.querySelector(`li[data-step="${step}"]`), fig = item?.querySelector(selector);
        return fig ? [...item.children].map((child) => child.className.split(" ")[0] || child.tagName) : null;
      }, { selector: figure(kind), step });
      assert.deepEqual(order, ["pathway-item-head", "H3", "pathway-purpose", "method-figure", "pathway-detail"], `${kind}: in its step after the purpose`);
      const caption = (await page.locator(`${figure(kind)} figcaption`).innerText()).replace(/\s+/g, " ").trim();
      assert.match(caption, /^Illustration · not a measurement /i, `${kind}: ${caption}`);
      assert.match(await page.locator(`${figure(kind)} svg`).getAttribute("aria-label"), /^Illustration of /);
      assert.equal(await page.locator(`${figure(kind)} svg`).getAttribute("role"), "img");
      assert.equal(await state(page, kind), "armed", `${kind}: waits while out of view`);
      assert.ok((await liveOpacities(page, kind)).every((value) => value === "0"), `${kind}: the pattern waits unseen`);
    }
    // The Kikuchi entrance: the reveal grows from the centre, the zone axes appear in order of their distance.
    await bring(page, "kikuchi");
    await page.waitForFunction((selector) => document.querySelector(selector).dataset.illusState === "playing", figure("kikuchi"));
    const sweep = await page.evaluate((selector) => {
      const fig = document.querySelector(selector), list = fig.getAnimations({ subtree: true });
      const delays = [...fig.querySelectorAll("[data-illus-reach]")].map((point) => [Number(point.dataset.illusReach), list.find((animation) => animation.effect.target === point)?.effect.getTiming().delay]);
      const started = list.map((animation) => animation.currentTime);
      for (const animation of list) animation.pause();
      const reveal = fig.querySelector("[data-illus-reveal]"), scaleAt = (time) => {
        for (const animation of list) animation.currentTime = time;
        return new DOMMatrix(getComputedStyle(reveal).transform).a;
      };
      const early = scaleAt(120), middle = scaleAt(600);
      list.forEach((animation, index) => { animation.currentTime = started[index]; animation.play(); });
      return { early, middle, delays };
    }, figure("kikuchi"));
    assert.ok(sweep.early < 0.35 && sweep.middle > 0.6, `the screen lights from the centre outward (${sweep.early.toFixed(2)} → ${sweep.middle.toFixed(2)})`);
    assert.ok(sweep.delays.every(([, delay]) => typeof delay === "number"), "every zone axis appears in the sweep");
    for (let index = 1; index < sweep.delays.length; index++) assert.ok(sweep.delays[index][1] >= sweep.delays[index - 1][1], "zone axes appear in order of their distance");
    await rests(page, "kikuchi");
    await rests(page, "reciprocal-lattice"); // in the same row, it came into view too
    for (const kind of Object.keys(steps)) assert.ok((await liveOpacities(page, kind)).every((value) => Number(value) >= 0.5), `${kind}: rests on the whole drawing`);
    assert.equal(await animations(page, ".method-figure"), 0, "nothing runs at rest");

    // Hover: the Kikuchi pattern tilts without hiding; the lattice rocks, its strong reflections never dim, the powder
    // ring stays still.
    await page.locator(`${figure("kikuchi")} svg`).hover();
    await page.waitForFunction((selector) => document.querySelector(selector).dataset.illusState === "playing", figure("kikuchi"));
    assert.ok(await animations(page, `${figure("kikuchi")} [data-illus-tilt]`) > 0, "the crystal tilts under the beam");
    assert.equal(await animations(page, `${figure("kikuchi")} [data-illus-reveal]`), 0, "hover never hides the pattern");
    await rests(page, "kikuchi");
    await page.mouse.move(2, 2);
    await page.locator(`${figure("reciprocal-lattice")} svg`).hover();
    await page.waitForFunction((selector) => document.querySelector(selector).dataset.illusState === "playing", figure("reciprocal-lattice"));
    assert.ok(await animations(page, `${figure("reciprocal-lattice")} [data-illus-net]`) > 0, "the grain rocks");
    assert.equal(await animations(page, `${figure("reciprocal-lattice")} [data-illus-powder]`), 0, "the powder ring stays still");
    const strongDim = await page.evaluate(async (selector) => {
      const groups = [...document.querySelectorAll(`${selector} [data-illus-at]:not([data-illus-faint])`)];
      let lowest = 1;
      for (let i = 0; i < 12; i++) {
        for (const group of groups) lowest = Math.min(lowest, Number(getComputedStyle(group).opacity), group.getAnimations().length ? 0 : 1);
        await new Promise((resolve) => setTimeout(resolve, 90));
      }
      return lowest;
    }, figure("reciprocal-lattice"));
    assert.equal(strongDim, 1, "strong reflections keep their full strength through the hover");
    await rests(page, "reciprocal-lattice");
    await page.mouse.move(2, 2);

    // Focus on the step plays it again.
    await page.locator(`li[data-step="single-grain-xrd"] summary`).focus();
    await page.waitForFunction((selector) => document.querySelector(selector).dataset.illusState === "playing", figure("reciprocal-lattice"));
    await rests(page, "reciprocal-lattice");

    // Space: the screen glows, the reflections are filled, the hairlines are 1 px in the accent.
    const space = await page.evaluate(() => {
      const accent = getComputedStyle(document.querySelector(".method-figure__art")).color;
      const band = getComputedStyle(document.querySelector(".method-figure__band"));
      const spot = getComputedStyle(document.querySelector(".method-figure__spot"));
      return { accent, bandStroke: band.stroke, vector: band.vectorEffect, width: band.strokeWidth, spotFill: spot.fill, spotStroke: spot.stroke, screen: getComputedStyle(document.querySelector("[data-illus-screen]")).fill };
    });
    assert.equal(space.bandStroke, space.accent, "hairlines in the accent");
    assert.equal(space.vector, "non-scaling-stroke");
    assert.equal(space.width, "1px", "hairlines stay 1 px");
    assert.equal(space.spotFill, space.accent, "Space fills the strong reflections");
    assert.notEqual(space.screen, "rgba(0, 0, 0, 0)", "Space lights the screen");
    assert.deepEqual(errors, []);
    await context.close();
  }

  // Research Log carries the compact pathway, without illustrations.
  {
    const { context, page } = await open({ path: "research-log.html", reducedMotion: "reduce" });
    assert.equal(await page.locator(".method-figure").count(), 0, "the compact pathway has no illustrations");
    await context.close();
  }

  // Light: brass on the paper, rings without fill, no band wash, no halo.
  {
    const { context, page, errors } = await open({ theme: "light", reducedMotion: "reduce" });
    const light = await page.evaluate(() => {
      const accent = getComputedStyle(document.querySelector(".method-figure__art")).color;
      const style = (selector, property) => getComputedStyle(document.querySelector(selector))[property];
      return {
        accent,
        band: style(".method-figure__band", "fill"), bandStroke: style(".method-figure__band", "stroke"),
        spot: style(".method-figure__spot", "fill"), ring: style(".method-figure__spot", "stroke"),
        halo: style(".method-figure__halo", "stopColor"), point: style(".method-figure__point", "fill"), faint: style(".method-figure__faint", "fill")
      };
    });
    assert.equal(light.bandStroke, light.accent, "brass hairlines");
    for (const key of ["band", "spot", "halo"]) assert.equal(light[key], "rgba(0, 0, 0, 0)", `Light ${key} is clear`);
    assert.equal(light.ring, light.accent, "strong reflections as brass rings");
    assert.equal(light.point, light.accent, "zone axes as brass points");
    assert.equal(light.faint, light.accent, "faint reflections in brass");
    assert.deepEqual(errors, []);
    await context.close();
  }

  // Reduced motion and FX off: the still drawing, nothing waits and nothing plays, on scroll, hover or focus.
  for (const options of [{ reducedMotion: "reduce" }, { fx: false }]) {
    const { context, page, errors } = await open(options);
    for (const kind of Object.keys(steps)) {
      assert.equal(await state(page, kind), null, `${JSON.stringify(options)}: ${kind} does not wait`);
      assert.ok((await liveOpacities(page, kind)).every((value) => Number(value) >= 0.5), `${JSON.stringify(options)}: ${kind} drawn`);
    }
    await bring(page, "kikuchi");
    await page.waitForTimeout(400);
    await page.locator(`${figure("kikuchi")} svg`).hover();
    await page.locator(`li[data-step="single-grain-xrd"] summary`).focus();
    await page.waitForTimeout(300);
    assert.equal(await animations(page, ".method-figure"), 0, `${JSON.stringify(options)}: nothing animates`);
    assert.deepEqual(errors, []);
    await context.close();
  }

  // Without a script the drawings are complete.
  {
    const { context, page } = await open({ js: false });
    for (const kind of Object.keys(steps)) {
      assert.equal(await state(page, kind), null);
      assert.ok(await page.locator(`${figure(kind)} .method-figure__live`).first().isVisible(), `${kind}: drawn without a script`);
    }
    assert.ok(await page.locator(`${figure("kikuchi")} .method-figure__band`).count() >= 6);
    assert.ok(await page.locator(`${figure("kikuchi")} .method-figure__point`).count() >= 3);
    assert.ok(await page.locator(`${figure("reciprocal-lattice")} circle`).count() >= 80);
    await context.close();
  }

  // Phones: inside the step, the caption beside the drawing, no sideways scroll.
  for (const theme of ["space", "light"]) {
    const { context, page, errors } = await open({ theme, width: 390, height: 844, reducedMotion: "reduce" });
    for (const [kind, step] of Object.entries(steps)) {
      const box = await page.evaluate(({ selector, step }) => {
        const item = document.querySelector(`li[data-step="${step}"]`).getBoundingClientRect();
        const art = document.querySelector(`${selector} svg`).getBoundingClientRect(), caption = document.querySelector(`${selector} figcaption`).getBoundingClientRect();
        return { item: [item.left, item.right], art: [art.left, art.right, art.width, art.top], caption: [caption.left, caption.right, caption.top], overflow: document.documentElement.scrollWidth > innerWidth };
      }, { selector: figure(kind), step });
      assert.equal(box.overflow, false, `${theme} ${kind}: no sideways scroll`);
      assert.ok(box.art[0] >= box.item[0] - 1 && box.caption[1] <= box.item[1] + 1, `${theme} ${kind}: inside its step`);
      assert.ok(box.art[2] >= 88, `${theme} ${kind}: the drawing keeps at least 88 px`);
      assert.ok(box.caption[0] >= box.art[1], `${theme} ${kind}: the caption beside the drawing`);
    }
    assert.deepEqual(errors, []);
    await context.close();
  }

  // A soft navigation to Research mounts the illustrations again and they play as they arrive.
  {
    const { context, page, errors } = await open({ path: "cv.html" });
    await page.locator('.site-header a[href="research.html"]').first().click();
    await page.waitForFunction(() => location.pathname.endsWith("/research.html") && document.querySelector('[data-method-illustration="kikuchi"]')?.dataset.initialized === "true", null, { timeout: 10000 });
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(200);
    await bring(page, "kikuchi");
    await page.waitForFunction((selector) => document.querySelector(selector).dataset.illusState === "playing", figure("kikuchi"), { timeout: 5000 });
    await rests(page, "kikuchi");
    assert.deepEqual(errors, []);
    await context.close();
  }
  console.log("Method illustrations: placed in the EBSD and single-grain XRD steps with their captions; wait unseen, play once in view, on hover and on focus, then rest with no animation; still under reduced motion, FX off and without a script; Light brass rings, Space glow; phones and soft navigation verified.");
} finally {
  await browser.close();
}
