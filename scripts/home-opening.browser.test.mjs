// The Home opening (owner decision of 2026-11-28: direction A, "Comet opening", with direction B's imprint;
// src/styles/folio/pages/home-opening.css, public/assets/js/home-path.js), in both themes at 1440 x 900 and 390 x 844:
// - the opening fills the first window (100svh): its foot is the window's foot, and the sky covers the whole window;
// - the first window holds the h1, the imprint, the question, the cue and the credit, and no part of the path below;
// - the h1 is the Largest Contentful Paint, and the plate never is, even after it has developed;
// - under reduced motion no scroll-driven animation runs, the band and the running head wait while the name is in view
//   (html[data-home-opening]) and come back once it has gone; without reduced motion the band waits by scroll;
// - the path comes out of the dark once (2026-11-29): held at 0 below the window, each row rising from 0 as it is
//   reached and never dimming afterwards; a block already in view, a jump or focus shows at once; reduced motion, FX
//   off, forced colours and no script hold nothing.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const browser = await chromium.launch({ headless: true, executablePath: process.env.EDGE_EXECUTABLE });
const base = process.env.SITE_TEST_URL || "http://127.0.0.1:52523";
const sizes = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
const plate = /comet-mcnaught-(opening|ink)/;
// The opening's line: the long-term question of src/data/site.ts (footerItems[1], after its label; the footer stopped
// repeating it on 2026-12-08).
const longTermQuestion = readFileSync(new URL("../src/data/site.ts", import.meta.url), "utf8").match(/"Long-term question: ([^"]+)"/)[1];

async function open({ viewport, theme, reducedMotion = "no-preference" }) {
  const phone = viewport.width <= 760;
  const context = await browser.newContext({ viewport, reducedMotion, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone });
  await context.addInitScript((theme) => {
    localStorage.setItem("mads-theme", theme);
    sessionStorage.setItem("mads-cosmic-arrival-v1", "done");
    window.__lcp = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const element = entry.element;
        window.__lcp.push({ url: entry.url || "", id: element?.id || "", tag: element?.tagName || "", className: typeof element?.className === "string" ? element.className : "" });
      }
    }).observe({ type: "largest-contentful-paint", buffered: true });
  }, theme);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${base}/index.html`, { waitUntil: "load" });
  return { context, page, errors };
}

try {
  for (const theme of ["space", "light"]) {
    for (const viewport of sizes) {
      const label = `${theme} ${viewport.width}`;
      const { context, page, errors } = await open({ viewport, theme });
      // The plate develops once it is whole (html[data-home-print], home-path.js) over 1.8 s; wait until it is painted
      // and the page's other pictures have been released too (html.backdrop-ready).
      await page.waitForFunction(() => document.documentElement.dataset.homePrint && document.documentElement.classList.contains("backdrop-ready"), null, { timeout: 15000 });
      await page.waitForTimeout(2600);
      const state = await page.evaluate(() => {
        const box = (selector) => { const rect = document.querySelector(selector)?.getBoundingClientRect(); return rect && { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right, height: rect.height }; };
        const plateStyle = getComputedStyle(document.querySelector(".home-opening__sky"), "::before"), print = plateStyle.backgroundImage, printOpacity = plateStyle.opacity;
        return { opening: box(".home-opening"), sky: box(".home-opening__sky"), h1: box("#home-name"), imprint: box(".home-opening__imprint"), line: box(".home-opening__line"), cue: box(".home-opening__cue"), credit: box(".home-opening__credit"), title: box(".home-title"), print, printOpacity, imprintText: document.querySelector(".home-opening__imprint")?.textContent.replace(/\s+/g, " ").trim(), lineText: document.querySelector(".home-opening__line")?.textContent.trim(), h1Text: document.querySelector("h1")?.textContent.trim(), h1Count: document.querySelectorAll("main h1").length, inOpening: document.querySelector("#home-name")?.closest(".home-opening") !== null, labelledBy: document.querySelector(".home-opening")?.getAttribute("aria-labelledby"), lcp: window.__lcp, vw: innerWidth, vh: innerHeight };
      });
      // The opening fills the first window; the sky covers it entirely (so its picture is a background, never the LCP).
      assert.ok(Math.abs(state.opening.bottom - state.vh) <= 1, `${label}: the opening ends at the window's foot (${state.opening.bottom} of ${state.vh})`);
      assert.ok(state.sky.top <= 0 && state.sky.bottom >= state.vh && state.sky.left <= 0 && state.sky.right >= state.vw, `${label}: the sky covers the window (${JSON.stringify(state.sky)})`);
      assert.match(state.print, plate, `${label}: the developed plate is the comet print`);
      assert.equal(state.printOpacity, "1", `${label}: and it has developed`);
      // The first window: the name, the imprint, the question, the cue and the credit; the path starts below it.
      assert.equal(state.h1Text, "I. Mads Lieu");
      assert.equal(state.h1Count, 1, `${label}: one h1`);
      assert.ok(state.inOpening && state.labelledBy === "home-name", `${label}: the h1 names the opening`);
      assert.equal(state.imprintText, "Astromineralogy research archive · Interface 2046", `${label}: the entrance's imprint`);
      assert.equal(state.lineText, longTermQuestion, `${label}: the opening's line is the long-term question`);
      for (const part of ["h1", "imprint", "line", "cue", "credit"]) assert.ok(state[part].top >= 0 && state[part].bottom <= state.vh, `${label}: ${part} lies in the first window`);
      assert.ok(state.title.top >= state.vh - 1, `${label}: the who block starts below the first window`);
      // The h1 is the LCP; no LCP candidate is ever the plate.
      const last = state.lcp.at(-1);
      assert.ok(last && last.id === "home-name" && !last.url, `${label}: the h1 is the LCP (${JSON.stringify(state.lcp)})`);
      assert.ok(state.lcp.every((entry) => !plate.test(entry.url) && !/home-opening__sky/.test(entry.className)), `${label}: the plate is never the LCP (${JSON.stringify(state.lcp)})`);
      // Desktop: the band, the orbit trace and the running head wait over the opening and come back after it.
      if (viewport.width > 760) {
        const band = () => page.evaluate(() => Number(getComputedStyle(document.body, "::after").opacity));
        // The orbit trace (components/header.css) runs for fine pointers with FX on, as here; over the opening it is
        // held hidden by its scroll-linked trace-hold (checked since 2026-12-09).
        const trace = () => page.evaluate(() => getComputedStyle(document.querySelector(".site-header"), "::after").visibility);
        assert.ok(await page.evaluate(() => matchMedia("(pointer: fine)").matches && !document.documentElement.classList.contains("ambient-fx-disabled")), `${label}: a fine pointer with FX on, so the trace runs`);
        assert.equal(await band(), 0, `${label}: no band over the opening`);
        assert.equal(await trace(), "hidden", `${label}: no orbit trace over the opening`);
        await page.evaluate(() => window.scrollTo(0, innerHeight * 1.2));
        await page.waitForTimeout(400);
        assert.ok(await band() > .5, `${label}: the band is back after the opening`);
        assert.equal(await trace(), "visible", `${label}: the orbit trace runs after the opening`);
      }
      assert.deepEqual(errors, [], `${label}: page errors`);
      await context.close();
    }
  }

  // Reduced motion: the same composition at rest, nothing scroll-driven; the band and the running head still wait.
  for (const viewport of sizes) {
    const { context, page, errors } = await open({ viewport, theme: "space", reducedMotion: "reduce" });
    await page.waitForTimeout(600);
    const scrollDriven = () => page.evaluate(() => document.getAnimations().filter((animation) => animation.timeline && !(animation.timeline instanceof DocumentTimeline)).map((animation) => `${animation.animationName || animation.id} on ${animation.effect?.target?.className || "?"}${animation.effect?.pseudoElement || ""}`));
    assert.deepEqual(await scrollDriven(), [], `${viewport.width}: no scroll-driven animation under reduced motion`);
    const opening = () => page.evaluate(() => document.documentElement.dataset.homeOpening);
    await page.waitForFunction(() => document.documentElement.dataset.homeOpening === "in", null, { timeout: 5000 });
    const shown = () => page.evaluate(() => ({ band: Number(getComputedStyle(document.body, "::after").opacity), rail: document.querySelector(".ui2046-rail") ? Number(getComputedStyle(document.querySelector(".ui2046-rail")).opacity) : null }));
    if (viewport.width > 760) {
      const atRest = await shown();
      assert.equal(atRest.band, 0, `${viewport.width}: the band waits over the opening under reduced motion`);
      if (atRest.rail !== null) assert.equal(atRest.rail, 0, `${viewport.width}: the running head waits over the opening under reduced motion`);
    }
    await page.evaluate(() => window.scrollTo(0, innerHeight * 1.5));
    await page.waitForFunction(() => document.documentElement.dataset.homeOpening === "out", null, { timeout: 5000 });
    assert.equal(await opening(), "out");
    if (viewport.width > 760) assert.ok((await shown()).band > .5, `${viewport.width}: the band is back once the name has gone`);
    assert.deepEqual(await scrollDriven(), [], `${viewport.width}: still no scroll-driven animation after scrolling`);
    assert.deepEqual(errors, [], `${viewport.width} reduced: page errors`);
    await context.close();
  }

  // Without reduced motion the opening is scroll-driven (the sky, the lockup), and the path comes out of the dark once
  // (owner, 2026-11-29: "no pre-appearance at all"; the earlier set-ins started from 35 % on rows already showing): at
  // the top of the page every word and picture of the path below the window waits at 0 (the blocks' ground shows, so
  // it comes in with the scroll); a row rises from 0 as its top reaches 88 % of the window, the rows still below wait
  // at 0, and nothing dims afterwards, scrolling up or down. A block in view when the
  // script runs (a reload part way down, soft navigation back to Home, which runs the page script again) shows at once,
  // as do rows brought in at a jump (find-in-page) and a held block that takes focus.
  {
    const { context, page, errors } = await open({ viewport: { width: 1440, height: 900 }, theme: "space" });
    await page.waitForTimeout(600);
    const driven = await page.evaluate(() => document.getAnimations().filter((animation) => animation.timeline && !(animation.timeline instanceof DocumentTimeline)).length);
    assert.ok(driven >= 4, `the opening answers the scroll (${driven} scroll-driven animations)`);
    const blocks = () => page.evaluate(() => [...document.querySelectorAll(".home-title, .current-focus-section, .home-explore")].map((block) => ({ path: block.dataset.path, opacity: Number(getComputedStyle(block).opacity) })));
    // Each row: moving (a set-in running), its opacity times its block's, where its top lies (in windows), waiting.
    const rows = (selector) => page.evaluate((selector) => [...document.querySelectorAll(selector)].map((row) => { const block = row.closest("[data-path]"); return { moving: row.getAnimations().length > 0, opacity: +(Number(getComputedStyle(row).opacity) * Number(getComputedStyle(block).opacity)).toFixed(3), top: +(row.getBoundingClientRect().top / innerHeight).toFixed(3), waiting: row.dataset.pathPart === "wait" }; }), selector);
    const explore = ".home-explore > :not(ol), .home-explore-list > li";
    const atRest = await blocks();
    assert.ok(atRest.every((block) => block.path === "ready" && block.opacity === 1), `at the top every block of the path is ready, its ground showing (${JSON.stringify(atRest)})`);
    const parts = await rows(`.home-title .kicker, .home-title .masthead__meta, .home-lead, .home-portrait, .current-focus-section > :not(dl), .focus-list > div, ${explore}`);
    assert.ok(parts.every((part) => part.waiting && part.opacity === 0), `and every word and picture in it waits in the dark (${JSON.stringify(parts)})`);
    // Explore just below the window (what lies above was passed at a jump), then approached in 60 px steps until its top
    // is at 80 % of the window: each row is first seen dark, rising from 0, never bright; rows below the line wait at 0.
    await page.evaluate(() => scrollTo({ top: document.querySelector(".home-explore").getBoundingClientRect().top + scrollY - innerHeight * 1.02, behavior: "instant" }));
    await page.waitForTimeout(1600);
    const first = new Map();
    let rising = await rows(explore);
    while (await page.evaluate(() => document.querySelector(".home-explore").getBoundingClientRect().top > innerHeight * .8)) {
      await page.evaluate(() => scrollBy({ top: 60, behavior: "instant" }));
      await page.waitForTimeout(40);
      rising = await rows(explore);
      rising.forEach((row, index) => { if (!first.has(index) && row.top < 1 && !row.waiting && (row.moving || row.opacity > 0)) first.set(index, row); });
      assert.ok(rising.every((row) => row.top < .88 || row.opacity === 0), `nothing below the line shows before it is reached (${JSON.stringify(rising)})`);
    }
    const reached = rising.filter((row) => row.top < .88), below = rising.filter((row) => row.top >= .88);
    assert.ok(first.size === reached.length && [...first.values()].every((row) => row.moving && row.opacity < .6), `each row is first seen rising from the dark, never bright first (${JSON.stringify([...first.values()])})`);
    assert.ok(below.length && below.every((row) => row.waiting && row.opacity === 0), `rows still below the line wait at 0 (${JSON.stringify(rising)})`);
    await page.waitForTimeout(1600);
    const out = (await rows(explore)).filter((row) => !row.waiting);
    assert.ok(out.length === reached.length && out.every((row) => row.opacity === 1 && !row.moving), `and come out once, to full (${JSON.stringify(out)})`);
    // Up and down again past Explore: what has come out never dims, and only the waiting rows rise as they are reached.
    for (const step of [-300, 300, 300]) {
      await page.evaluate((step) => scrollBy({ top: step, behavior: "instant" }), step);
      await page.waitForTimeout(40);
      const now = await rows(explore);
      assert.ok(now.every((row, index) => rising[index].top >= .88 || (row.opacity === 1 && !row.moving)), `what has come out never dims (${JSON.stringify(now)})`);
    }
    // Run again over the page as soft navigation does: Explore, in view, shows at once.
    await page.waitForTimeout(1600);
    await page.locator(".home-explore").scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);
    await page.evaluate(() => new Promise((resolve) => { const script = document.createElement("script"); script.src = document.querySelector("script[src*=\"home-path.js\"]").src; script.onload = resolve; document.body.append(script); }));
    await page.waitForTimeout(500);
    assert.ok((await rows(".home-explore-list > li")).every((row) => !row.moving && row.opacity === 1), "a block already in view shows at once");
    // Current Focus, brought into view at one jump from the top of the page opened again (as find-in-page does): shown
    // at once. (The academic timeline, the jump's old target, left Home on 2026-12-08.)
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(600);
    await page.evaluate(() => document.querySelector(".current-focus-section").scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(80);
    const jumped = (await rows(".current-focus-section > :not(dl), .focus-list > div")).filter((row) => row.top >= 0 && row.top < .88);
    assert.ok(jumped.length && jumped.every((row) => !row.moving && row.opacity === 1), `rows reached at a jump show at once (${JSON.stringify(jumped)})`);
    // Opened again at the top, the who block waits; when it takes focus it shows at once.
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.reload({ waitUntil: "load" });
    await page.waitForTimeout(600);
    assert.ok((await rows(".home-title .kicker, .home-actions, .home-portrait")).every((part) => part.waiting && part.opacity === 0), "the who block's words and portrait wait below the opening");
    await page.evaluate(() => document.querySelector(".home-actions a").focus());
    await page.waitForTimeout(40);
    const focused = await rows(".home-title .kicker, .home-actions, .home-portrait");
    assert.ok(focused.every((row) => !row.moving && row.opacity === 1), `a held block that takes focus shows at once (${JSON.stringify(focused)})`);
    assert.deepEqual(errors, [], "set-in page errors");
    await context.close();
  }

  // No hold where the path must simply be there: reduced motion, FX off, forced colours, no script.
  for (const [label, options, init] of [["reduced motion", { reducedMotion: "reduce" }, {}], ["FX off", {}, { fx: "0" }], ["forced colours", { forcedColors: "active" }, {}], ["no script", { javaScriptEnabled: false }, {}]]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
    await context.addInitScript((init) => { sessionStorage.setItem("mads-cosmic-arrival-v1", "done"); if (init.fx) localStorage.setItem("madsAmbientFxEnabled", init.fx); }, init);
    const page = await context.newPage();
    await page.goto(`${base}/index.html`, { waitUntil: "load" });
    await page.waitForTimeout(400);
    const shown = await page.evaluate(() => [...document.querySelectorAll(".home-title, .current-focus-section, .home-explore")].map((block) => Number(getComputedStyle(block).opacity)));
    assert.ok(shown.every((opacity) => opacity === 1), `${label}: every block of the path is simply there (${shown})`);
    await context.close();
  }
  console.log("Home opening: fills the first window at 1440 and 390 in both themes, the h1 is the LCP and the plate never is, reduced motion runs nothing scroll-driven, the path comes out of the dark once and never dims.");
} finally {
  await browser.close();
}
