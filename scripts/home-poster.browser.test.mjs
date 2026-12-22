// The phone Home opening, the "cinematic poster" (owner, 2026-12-02: direction A; src/styles/folio/pages/home-opening.css,
// public/assets/js/home-path.js), at 360 x 640, 391 x 715, 390 x 844, 412 x 915 and 430 x 932 in both themes:
// - the photograph fills the first window edge to edge: the sky covers the window and the painted print (its tile, from
//   the computed size and position) reaches past every edge, so it is a background and the h1 stays the LCP;
// - the name, the imprint and the question lie below the print's horizon (--open-horizon) and inside the window, on a
//   smooth ground (the L* spread under them, text hidden, at most 8, as backdrop-contrast holds it); the credit lies at
//   the lower right inside the window, in two lines, and never overlaps the words or the cue;
// - the header floats over the poster, transparent: Menu alone, the brand hidden while the name is in view; once the
//   opening has been passed the brand is back over the sheet's ground, and the sky has gone;
// - scrolling, the poster (the sky and the name together) lifts at about half the page's speed, and the sky's
//   transparent edge always lies at or above the sheet's top edge, so it dissolves before the sheet arrives;
// - reduced motion: the same composition at rest, nothing scroll-driven, and the brand comes back by
//   html[data-home-opening] once the name reaches the bar; the open menu lies on the solid sheet within the window and
//   shows the brand; the brand shows when it takes focus.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const sharp = createRequire(require.resolve("astro/package.json"))("sharp");
const browser = await chromium.launch({ headless: true, executablePath: process.env.EDGE_EXECUTABLE });
const base = process.env.SITE_TEST_URL || "http://127.0.0.1:52523";
const sizes = [[360, 640], [391, 715], [390, 844], [412, 915], [430, 932]];
const plate = /comet-mcnaught-(opening|ink)/;

async function open({ width, height, theme, reducedMotion = "no-preference" }) {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.addInitScript((theme) => {
    localStorage.setItem("mads-theme", theme);
    sessionStorage.setItem("mads-cosmic-arrival-v1", "done");
    window.__lcp = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.__lcp.push({ url: entry.url || "", id: entry.element?.id || "", className: typeof entry.element?.className === "string" ? entry.element.className : "" });
    }).observe({ type: "largest-contentful-paint", buffered: true });
  }, theme);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${base}/index.html`, { waitUntil: "load" });
  await page.waitForFunction(() => document.documentElement.dataset.homePrint && document.documentElement.classList.contains("backdrop-ready"), null, { timeout: 15000 });
  await page.waitForTimeout(2800);
  return { context, page, errors };
}

// In the page: the poster's geometry, the header's state and the scroll.
function measure() {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;left:0;width:1px;height:var(--open-horizon);visibility:hidden";
  document.body.append(probe);
  const horizon = probe.getBoundingClientRect().height;
  probe.remove();
  const box = (element) => { const r = element.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, width: r.width, height: r.height }; };
  const sky = document.querySelector(".home-opening__sky"), skyBox = box(sky), print = getComputedStyle(sky, "::before");
  const tileHeight = parseFloat(print.backgroundSize.split(" ")[1]), tileWidth = tileHeight * 819 / 1500;
  const [x, y] = print.backgroundPosition.split(" ");
  const left = skyBox.left + (x.endsWith("%") ? (skyBox.width - tileWidth) * parseFloat(x) / 100 : parseFloat(x)), top = skyBox.top + parseFloat(y);
  const name = document.createRange();
  name.selectNodeContents(document.querySelector("#home-name"));
  const header = document.querySelector(".site-header"), headerStyle = getComputedStyle(header), ground = getComputedStyle(header, "::before");
  const skyStyle = getComputedStyle(sky);
  return {
    vw: innerWidth, vh: innerHeight, y: scrollY, horizon, print: print.backgroundImage, printOpacity: print.opacity,
    sky: skyBox, skyShown: skyStyle.visibility !== "hidden" && Number(skyStyle.opacity) > 0, cut: parseFloat(skyStyle.getPropertyValue("--open-cut")),
    tile: { left, top, right: left + tileWidth, bottom: top + tileHeight },
    name: box(name), h1: box(document.querySelector("#home-name")), imprint: box(document.querySelector(".home-opening__imprint")), line: box(document.querySelector(".home-opening__line")),
    lockup: box(document.querySelector(".home-opening__lockup")), cue: box(document.querySelector(".home-opening__cue")), credit: box(document.querySelector(".home-opening__credit")),
    creditLines: Math.round(document.querySelector(".home-opening__credit").getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(".home-opening__credit")).lineHeight)),
    header: { position: headerStyle.position, background: headerStyle.backgroundColor, bottom: header.getBoundingClientRect().bottom, brand: Number(getComputedStyle(document.querySelector(".brand")).opacity), toggle: Number(getComputedStyle(document.querySelector("[data-nav-toggle]")).opacity), ground: Number(ground.opacity), groundImage: ground.backgroundImage, groundColor: ground.backgroundColor },
    homeOpening: document.documentElement.dataset.homeOpening || "",
    lcp: window.__lcp
  };
}

const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const inside = (r, s) => r.top >= 0 && r.bottom <= s.vh && r.left >= 0 && r.right <= s.vw;

// The L* spread (5th to 95th percentile) of the ground under a box, with every text hidden.
async function texture(page, rect) {
  const style = await page.addStyleTag({ content: "*, *::before, *::after { color: transparent !important; text-shadow: none !important; } .home-opening h1::after { visibility: hidden !important; } .ambient-space-layer { visibility: hidden !important; }" });
  await page.waitForTimeout(120);
  const clip = { x: Math.max(0, rect.left), y: Math.max(0, rect.top), width: Math.min(rect.right, page.viewportSize().width) - Math.max(0, rect.left), height: rect.bottom - Math.max(0, rect.top) };
  const png = await page.screenshot({ clip, scale: "css" });
  await style.evaluate((node) => node.remove());
  const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  const linear = (v) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const lightness = [];
  for (let i = 0; i < data.length; i += info.channels) {
    const y = .2126 * linear(data[i]) + .7152 * linear(data[i + 1]) + .0722 * linear(data[i + 2]);
    lightness.push(y > 216 / 24389 ? 116 * Math.cbrt(y) - 16 : y * 24389 / 27);
  }
  lightness.sort((a, b) => a - b);
  return lightness[Math.floor(lightness.length * .95)] - lightness[Math.floor(lightness.length * .05)];
}

try {
  for (const theme of ["space", "light"]) {
    for (const [width, height] of sizes) {
      const label = `${theme} ${width}x${height}`;
      const { context, page, errors } = await open({ width, height, theme });
      const s = await page.evaluate(measure);
      // The photograph fills the first window, and its print reaches past every edge (a background, never the LCP).
      assert.match(s.print, plate, `${label}: the developed print is the comet`);
      assert.equal(s.printOpacity, "1", `${label}: and it has developed`);
      assert.ok(s.sky.top <= 0 && s.sky.bottom >= s.vh && s.sky.left <= 0 && s.sky.right >= s.vw, `${label}: the sky covers the window (${JSON.stringify(s.sky)})`);
      assert.ok(s.tile.left <= 0 && s.tile.top <= 0 && s.tile.right >= s.vw && s.tile.bottom >= s.vh, `${label}: the painted print covers the window (${JSON.stringify(s.tile)})`);
      assert.ok(s.lcp.at(-1)?.id === "home-name" && s.lcp.every((entry) => !plate.test(entry.url) && !/home-opening__sky/.test(entry.className)), `${label}: the h1 is the LCP and the print never is (${JSON.stringify(s.lcp)})`);
      // The words lie below the horizon, inside the window, on a smooth ground.
      for (const part of ["name", "imprint", "line"]) {
        assert.ok(s[part].top >= s.horizon + 24, `${label}: the ${part} lies below the horizon (${Math.round(s[part].top)} under ${Math.round(s.horizon)})`);
        assert.ok(inside(s[part], s), `${label}: the ${part} lies inside the window (${JSON.stringify(s[part])})`);
      }
      const ground = await texture(page, { left: s.lockup.left, right: s.lockup.right, top: s.name.top, bottom: s.line.bottom });
      assert.ok(ground <= 8, `${label}: the words lie on a smooth ground (L* spread ${ground.toFixed(1)})`);
      // The credit: lower right, two lines, inside the window, clear of the words and the cue.
      assert.ok(inside(s.credit, s) && s.credit.right >= s.vw - 24 && s.credit.top > s.vh * .6, `${label}: the credit lies at the lower right (${JSON.stringify(s.credit)})`);
      assert.equal(s.creditLines, 2, `${label}: the credit in two lines`);
      for (const part of ["name", "imprint", "line", "cue"]) assert.ok(!overlap(s.credit, s[part]), `${label}: the credit never overlaps the ${part}`);
      assert.ok(inside(s.cue, s), `${label}: the cue lies in the window`);
      // The header floats over the poster, transparent: Menu alone.
      assert.equal(s.header.position, "fixed", `${label}: the header floats over the poster`);
      assert.equal(s.header.background, "rgba(0, 0, 0, 0)", `${label}: the header is transparent`);
      assert.ok(s.header.brand === 0 && s.header.toggle === 1 && s.header.ground === 0, `${label}: only Menu shows over the poster (${JSON.stringify(s.header)})`);
      // Past the opening: the brand is back on the sheet's ground, and the sky has gone.
      await page.evaluate(() => scrollTo({ top: Math.round(innerHeight * 1.2), behavior: "instant" }));
      await page.waitForTimeout(400);
      const past = await page.evaluate(measure);
      assert.ok(past.header.brand === 1 && past.header.ground > .99, `${label}: past the opening the brand is back on its ground (${JSON.stringify(past.header)})`);
      assert.ok(!past.skyShown, `${label}: past the opening the sky has gone`);
      assert.deepEqual(errors, [], `${label}: page errors`);
      await context.close();
    }
  }

  // Scrolling: the poster lifts slower than the page, and the sky's transparent edge lies at or above the sheet's top.
  for (const theme of ["space", "light"]) {
    const { context, page, errors } = await open({ width: 390, height: 844, theme });
    const rest = await page.evaluate(measure);
    for (const at of [.1, .3, .5, .7, .9]) {
      await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), Math.round(844 * at));
      await page.waitForTimeout(250);
      const s = await page.evaluate(measure);
      const lift = rest.sky.top - s.sky.top;
      assert.ok(Math.abs(lift - s.y * .48) <= 3, `${theme} ${at}: the poster lifts at about half the page's speed (${lift.toFixed(1)} for ${s.y})`);
      assert.ok(Math.abs((rest.h1.top - s.h1.top) - lift) <= 2, `${theme} ${at}: the name moves with the sky`);
      if (at >= .3) assert.ok(s.sky.top + s.cut <= s.vh - s.y + 1, `${theme} ${at}: the sky has dissolved before the sheet's edge (edge ${Math.round(s.sky.top + s.cut)}, sheet ${s.vh - s.y})`);
    }
    // Menu open part way down: on the solid sheet, within the window, with the brand.
    await page.locator("[data-nav-toggle]").tap();
    await page.waitForTimeout(400);
    const menu = await page.evaluate(measure);
    assert.ok(menu.header.bottom <= menu.vh + 1, `${theme}: the open menu lies within the window (${menu.header.bottom})`);
    assert.ok(menu.header.brand === 1 && menu.header.ground === 1 && /rgb\(\d+, \d+, \d+\)$/.test(menu.header.groundColor), `${theme}: the open menu shows the brand on the solid sheet (${JSON.stringify(menu.header)})`);
    await page.locator("[data-nav-toggle]").tap();
    // At the top the brand shows when it takes focus.
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(250);
    await page.evaluate(() => document.querySelector('a[href="#main-content"]').focus());
    for (let i = 0; i < 6 && !(await page.evaluate(() => document.activeElement?.matches(".brand"))); i++) await page.keyboard.press("Tab");
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(() => document.activeElement?.matches(".brand") ? Number(getComputedStyle(document.activeElement).opacity) : null), 1, `${theme}: the brand shows when it takes focus`);
    assert.deepEqual(errors, [], `${theme} scroll: page errors`);
    await context.close();
  }

  // Reduced motion: the same composition at rest; nothing scroll-driven; the brand comes back as the name reaches the bar.
  for (const theme of ["space", "light"]) {
    const { context, page, errors } = await open({ width: 390, height: 844, theme, reducedMotion: "reduce" });
    const s = await page.evaluate(measure);
    assert.ok(s.tile.top <= 0 && s.tile.bottom >= s.vh && s.name.top >= s.horizon + 24 && inside(s.line, s) && !overlap(s.credit, s.line), `${theme} reduced: the same composition at rest`);
    assert.deepEqual(await page.evaluate(() => document.getAnimations().filter((animation) => animation.timeline && !(animation.timeline instanceof DocumentTimeline)).map((animation) => animation.animationName)), [], `${theme} reduced: nothing scroll-driven`);
    assert.ok(s.homeOpening === "in" && s.header.brand === 0, `${theme} reduced: the brand waits while the name is in view`);
    const reach = Math.round(s.name.top - 77 + 8);
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), reach);
    await page.waitForFunction(() => document.documentElement.dataset.homeOpening === "out", null, { timeout: 3000 });
    const out = await page.evaluate(measure);
    assert.ok(out.header.brand === 1 && out.header.ground === 1 && out.name.bottom > 0, `${theme} reduced: the brand and its ground are back as the name reaches the bar (${JSON.stringify(out.header)})`);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForFunction(() => document.documentElement.dataset.homeOpening === "in", null, { timeout: 3000 });
    assert.deepEqual(errors, [], `${theme} reduced: page errors`);
    await context.close();
  }
  console.log("home-poster: the photograph fills the first phone window at five sizes in both themes, the words lie below its horizon on a smooth ground, the credit apart; the header floats with Menu alone, then the brand; the poster lifts and dissolves ahead of the sheet; reduced motion and the open menu hold.");
} finally {
  await browser.close();
}
