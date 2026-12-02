// Accretion at the opening of Origins (2026-12-02; src/scripts/origins-study/accretion.js, components/accretion.css):
// - once the page has loaded, the dust gathers into the small body within about 2 s, then the canvas is cleared and
//   nothing more is drawn: the resting body is the SVG (Space and Light, 1440 x 900);
// - it runs once per visit: scrolling away and back draws nothing; a soft navigation away and back is a new visit;
// - hover loosens at most ten grains, which fall back within 2 s, and drawing stops again;
// - the canvas is small, the figure sits beside the title without touching Scientific context or the HL Tauri plate;
//   from 761 to 1199 px on Scientific context's row at the text column's end, clear of the button and the plate, the
//   intro at most 12 px taller; after the plate on phones, inside the window; its caption
//   says it is an illustration; the Origins scene still becomes ready;
// - reduced motion and FX off: the resting body at once, no dust ever drawn, no loosening;
// - without JavaScript the resting body shows.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });

async function open(options = {}, theme = 'space', fx = '1') {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  await context.addInitScript(([t, f]) => {
    try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); localStorage.setItem('mads-theme', t); localStorage.setItem('madsAmbientFxEnabled', f); } catch {}
    // Count the frames the dust canvas paints.
    window.__dustFrames = 0;
    const put = CanvasRenderingContext2D.prototype.putImageData;
    CanvasRenderingContext2D.prototype.putImageData = function (...args) { if (this.canvas?.classList?.contains('accretion__dust')) window.__dustFrames += 1; return put.apply(this, args); };
  }, [theme, fx]);
  const page = await context.newPage();
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${base}/origins-study.html`, { waitUntil: 'domcontentloaded' });
  return { context, page, errors };
}
const stateOf = page => page.evaluate(() => { const f = document.querySelector('[data-accretion]'); return { accretion: f.dataset.accretion, loose: 'loose' in f.dataset }; });
const frames = page => page.evaluate(() => window.__dustFrames);
const inked = page => page.evaluate(() => { const c = document.querySelector('.accretion__dust'); if (!c.width) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) n += d[i] > 8 ? 1 : 0; return n; });
const rects = page => page.evaluate(() => Object.fromEntries([['accretion', '[data-accretion]'], ['button', '#evidence'], ['disc', '.study-disc']].map(([k, s]) => { const r = document.querySelector(s).getBoundingClientRect(); return [k, { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width }]; })));
const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const waitState = (page, value, timeout) => page.waitForFunction(v => document.querySelector('[data-accretion]')?.dataset.accretion === v, value, { timeout });

try {
  for (const theme of ['space', 'light']) {
    const { context, page, errors } = await open({}, theme);
    await waitState(page, 'gathering', 15000);
    const began = Date.now();
    assert.match(await page.locator('[data-accretion] figcaption').innerText(), /Illustration · not a measurement/i, `${theme}: the caption says it is an illustration`);
    await page.waitForTimeout(700);
    assert.ok(await inked(page) > 50, `${theme}: dust is drawn while it gathers`);
    await waitState(page, 'rest', 6000);
    // 2.3 s on its own clock (a frame advances it by 50 ms at most); headless software GL drawing the scene beside it
    // makes the frames slow, so the wall clock is allowed a little more.
    const took = Date.now() - began;
    assert.ok(took <= 4500, `${theme}: it settles in about two seconds (${took} ms)`);
    assert.equal(await inked(page), 0, `${theme}: then the canvas is cleared`);
    const rest = await page.evaluate(() => ({ r: document.querySelector('.accretion__reveal').getAttribute('r'), opacity: getComputedStyle(document.querySelector('.accretion__art')).opacity }));
    assert.deepEqual(rest, { r: '60', opacity: '1' }, `${theme}: the resting body shows whole`);
    const idle = await frames(page);
    await page.waitForTimeout(1000);
    assert.equal(await frames(page), idle, `${theme}: and nothing more is drawn`);
    const size = await page.evaluate(() => { const c = document.querySelector('.accretion__dust'), r = c.getBoundingClientRect(); return { w: r.width, h: r.height, px: c.width * c.height }; });
    assert.ok(size.w <= 200 && size.h <= 100 && size.px <= 400 * 200, `${theme}: a small canvas (${JSON.stringify(size)})`);
    const placed = await rects(page);
    assert.ok(!overlap(placed.accretion, placed.button) && !overlap(placed.accretion, placed.disc), `${theme}: beside the title, clear of Scientific context and the plate`);

    // Once per visit: away and back draws nothing.
    await page.evaluate(() => scrollTo({ top: 2400, behavior: 'instant' })); await page.waitForTimeout(300);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await page.waitForTimeout(600);
    assert.equal((await stateOf(page)).accretion, 'rest', `${theme}: back in view it stays at rest`);
    assert.equal(await frames(page), idle, `${theme}: without drawing again`);

    // Hover: a few slightly larger grains loosen and fall back.
    const stage = await page.locator('.accretion__stage').boundingBox();
    await page.mouse.move(stage.x + stage.width * .4, stage.y + stage.height * .45, { steps: 3 });
    await page.waitForTimeout(150);
    const loose = await page.evaluate(() => ({ on: 'loose' in document.querySelector('[data-accretion]').dataset, pits: document.querySelectorAll('.accretion__pits circle').length }));
    assert.ok(loose.on && loose.pits >= 1 && loose.pits <= 10, `${theme}: hover loosens at most ten grains (${loose.pits})`);
    await page.waitForFunction(() => !('loose' in document.querySelector('[data-accretion]').dataset), null, { timeout: 2000 });
    assert.deepEqual([await inked(page), await page.locator('.accretion__pits circle').count()], [0, 0], `${theme}: they fall back and the canvas clears`);
    const still = await frames(page);
    await page.waitForTimeout(600);
    assert.equal(await frames(page), still, `${theme}: drawing stops again`);

    if (theme === 'space') {
      // The scene beside it is undisturbed.
      await page.waitForFunction(() => document.querySelector('.origins-study')?.dataset.renderState === 'ready', null, { timeout: 45000 });
      // A soft navigation away and back is a new visit: it gathers again.
      let step = page.evaluate(() => new Promise(resolve => addEventListener('mads:soft-nav-end', resolve, { once: true })));
      await page.locator('.site-header a[href="research.html"]').first().click(); await step;
      step = page.evaluate(() => new Promise(resolve => addEventListener('mads:soft-nav-end', resolve, { once: true })));
      await page.goBack(); await step;
      await waitState(page, 'gathering', 15000);
      await waitState(page, 'rest', 6000);
    }
    assert.deepEqual(errors, [], `${theme}: page errors`);
    await context.close();
  }

  // 761 to 1199 px: on Scientific context's row at the text column's end, clear of the button and the plate; the intro
  // at most 12 px taller than without it.
  for (const width of [761, 1000]) {
    const { context, page, errors } = await open({ viewport: { width, height: 800 } });
    await waitState(page, 'rest', 15000);
    const placed = await rects(page);
    const middle = r => (r.top + r.bottom) / 2;
    assert.ok(placed.accretion.left >= placed.button.right + 16 && placed.accretion.right <= placed.disc.left + 1 && Math.abs(middle(placed.accretion) - middle(placed.button)) < (placed.accretion.bottom - placed.accretion.top) / 2, `${width} px: on Scientific context's row, between it and the plate (${JSON.stringify(placed)})`);
    const grown = await page.evaluate(() => {
      const intro = document.querySelector('.study-intro'), figure = document.querySelector('[data-accretion]'), height = intro.getBoundingClientRect().height;
      figure.style.display = 'none';
      const without = intro.getBoundingClientRect().height;
      figure.style.removeProperty('display');
      return height - without;
    });
    assert.ok(grown <= 12, `${width} px: the intro grows by ${grown} px with the accretion (at most 12)`);
    assert.deepEqual(errors, [], `${width} px: page errors`);
    await context.close();
  }

  // A phone: after the plate, inside the window; it gathers when reached.
  {
    const { context, page, errors } = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 'light');
    await page.waitForLoadState('load');
    await page.evaluate(() => document.querySelector('[data-accretion]').scrollIntoView({ block: 'center', behavior: 'instant' }));
    await waitState(page, 'rest', 8000);
    const placed = await rects(page);
    const width = await page.evaluate(() => ({ inner: innerWidth, scroll: document.documentElement.scrollWidth }));
    assert.ok(placed.accretion.top >= placed.disc.bottom - 1 && placed.accretion.right <= width.inner && width.scroll <= width.inner, `phone: after the plate and inside the window (${JSON.stringify({ placed, width })})`);
    assert.deepEqual(errors, [], 'phone: page errors');
    await context.close();
  }

  // Reduced motion and FX off: the resting body at once; no dust, no loosening.
  for (const [label, options, fx] of [['reduced motion', { reducedMotion: 'reduce' }, '1'], ['FX off', {}, '0']]) {
    const { context, page, errors } = await open(options, 'space', fx);
    await page.waitForLoadState('load');
    await page.waitForTimeout(800);
    assert.equal((await stateOf(page)).accretion, 'rest', `${label}: the resting body at once`);
    const stage = await page.locator('.accretion__stage').boundingBox();
    await page.mouse.move(stage.x + stage.width * .4, stage.y + stage.height * .45);
    await page.waitForTimeout(300);
    assert.equal((await stateOf(page)).loose, false, `${label}: hover loosens nothing`);
    assert.equal(await frames(page), 0, `${label}: no dust is ever drawn`);
    assert.deepEqual(errors, [], `${label}: page errors`);
    await context.close();
  }

  // Without JavaScript: the resting body.
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${base}/origins-study.html`, { waitUntil: 'load' });
    const art = await page.evaluate(() => ({ opacity: getComputedStyle(document.querySelector('.accretion__art')).opacity, r: document.querySelector('.accretion__reveal').getAttribute('r') }));
    assert.deepEqual(art, { opacity: '1', r: '60' }, 'without a script the resting body shows');
    await context.close();
  }
  console.log('origins-accretion: gathers once per visit in about 2 s and stops drawing; hover loosens a few grains; small, placed beside the title; quiet states and no-script show the body at rest');
} finally {
  await browser.close();
}
