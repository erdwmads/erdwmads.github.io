// Home's comet dissolves, never vanishes (owner, 2026-12-02: on a fast scroll the background disappeared at once; it had
// gone from full to nothing in two or three frames). Where the sky is fixed and scroll-driven (wider than 760 px, motion
// allowed), public/assets/js/home-path.js eases its opacity toward the scroll's value, at 1440 x 900 in both themes:
// - at rest it holds the scroll's value: full down to 58 % of the opening's height, gone (and hidden) at its height;
// - a fast scroll (150 px a frame) down past the opening lets it dissolve: no frame drops it by more than a tenth, and
//   it takes at least a quarter of a second from 90 % to 10 %, then is gone and hidden; back up, it returns as gently;
// - a jump (find-in-page, a fragment, a restored position) sets it at once;
// - soft navigation away from Home and back stops and restarts the easing;
// - on a phone (the sky scrolls with its opening) and under reduced motion the script leaves the sky to the CSS.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });

async function open(options, theme = 'space') {
  const context = await browser.newContext(options);
  await context.addInitScript(t => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); localStorage.setItem('mads-theme', t); } catch {} }, theme);
  const page = await context.newPage();
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await page.waitForTimeout(800);
  return { context, page, errors };
}
const sky = page => page.evaluate(() => { const s = getComputedStyle(document.querySelector('.home-opening__sky')); return { opacity: +Number(s.opacity).toFixed(3), visibility: s.visibility }; });
const eased = page => page.evaluate(() => document.documentElement.classList.contains('home-sky-eased'));

try {
  for (const theme of ['space', 'light']) {
    const { context, page, errors } = await open({ viewport: { width: 1440, height: 900 } }, theme);
    assert.equal(await eased(page), true, `${theme}: the script eases the sky`);
    const height = await page.evaluate(() => document.querySelector('.home-opening').getBoundingClientRect().height);

    // At rest: the scroll's value.
    for (const [at, expected] of [[0, 1], [.5, 1], [.79, .5], [1, 0], [1.5, 0]]) {
      await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), Math.round(height * at));
      await page.waitForTimeout(1600);
      const now = await sky(page);
      assert.ok(Math.abs(now.opacity - expected) <= .02, `${theme}: at ${at} of the opening the sky rests at ${expected} (${now.opacity})`);
      assert.equal(now.visibility, expected === 0 ? 'hidden' : 'visible', `${theme}: hidden only once gone, at ${at}`);
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(1600);

    // A fast scroll down and back: every frame noted, with its time.
    const film = await page.evaluate(async limit => {
      const element = document.querySelector('.home-opening__sky'), rows = [], t0 = performance.now();
      const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
      const note = () => { const s = getComputedStyle(element); rows.push({ t: performance.now() - t0, y: scrollY, opacity: Number(s.opacity), visibility: s.visibility }); };
      note();
      while (scrollY < limit) { scrollBy({ top: 150, behavior: 'instant' }); await frame(); note(); }
      while (performance.now() - t0 < 2500) { await frame(); note(); }
      const down = rows.length;
      while (scrollY > 0) { scrollBy({ top: -150, behavior: 'instant' }); await frame(); note(); }
      const t1 = performance.now();
      while (performance.now() - t1 < 2500) { await frame(); note(); }
      return { rows, down };
    }, Math.round(height * 1.5));
    const down = film.rows.slice(0, film.down), up = film.rows.slice(film.down - 1);
    const steps = rows => rows.slice(1).map((row, index) => row.opacity - rows[index].opacity);
    assert.ok(Math.min(...steps(down)) >= -.1, `${theme}: no frame of a fast scroll drops the sky by more than a tenth (${Math.min(...steps(down)).toFixed(3)})`);
    const from = down.find(row => row.opacity < .9), to = down.find(row => row.opacity < .1);
    assert.ok(from && to && to.t - from.t >= 250, `${theme}: the sky dissolves over at least 250 ms (${from && to ? Math.round(to.t - from.t) : '?'} ms from 90 % to 10 %)`);
    assert.deepEqual([down.at(-1).opacity, down.at(-1).visibility], [0, 'hidden'], `${theme}: then it is gone and hidden`);
    assert.ok(Math.max(...steps(up)) <= .1, `${theme}: back up, no frame raises it by more than a tenth (${Math.max(...steps(up)).toFixed(3)})`);
    assert.deepEqual([up.at(-1).opacity, up.at(-1).visibility], [1, 'visible'], `${theme}: and it returns to full`);

    // A jump sets it at once, down and up.
    const jump = await page.evaluate(async y => {
      const element = document.querySelector('.home-opening__sky'), frame = () => new Promise(resolve => requestAnimationFrame(resolve));
      scrollTo({ top: y, behavior: 'instant' }); await frame(); await frame();
      const away = Number(getComputedStyle(element).opacity);
      scrollTo({ top: 0, behavior: 'instant' }); await frame(); await frame();
      return [away, Number(getComputedStyle(element).opacity)];
    }, Math.round(height * 3));
    assert.deepEqual(jump, [0, 1], `${theme}: a jump sets the sky at once`);

    // Soft navigation away stops the easing; back to Home starts it again.
    if (theme === 'space') {
      let step = page.evaluate(() => new Promise(resolve => addEventListener('mads:soft-nav-end', resolve, { once: true })));
      await page.locator('.site-header a[href="research.html"]').first().click(); await step;
      assert.equal(await eased(page), false, 'away from Home the easing stops');
      step = page.evaluate(() => new Promise(resolve => addEventListener('mads:soft-nav-end', resolve, { once: true })));
      await page.goBack(); await step;
      await page.waitForTimeout(400);
      assert.equal(await eased(page), true, 'back on Home it eases again');
      assert.ok(Math.abs((await sky(page)).opacity - await page.evaluate(() => { const h = document.querySelector('.home-opening').getBoundingClientRect().height; return Math.min(1, Math.max(0, (h - scrollY) / (h * .42))); })) <= .02, 'and the sky holds the scroll\'s value');
    }
    assert.deepEqual(errors, [], `${theme}: page errors`);
    await context.close();
  }

  // Phones and reduced motion: the CSS alone, no easing, no inline opacity.
  for (const [label, options] of [['phone', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['reduced motion', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }]]) {
    const { context, page, errors } = await open(options);
    assert.equal(await eased(page), false, `${label}: no easing`);
    assert.equal(await page.evaluate(() => document.querySelector('.home-opening__sky').style.opacity), '', `${label}: the sky keeps the CSS`);
    assert.deepEqual(errors, [], `${label}: page errors`);
    await context.close();
  }
  console.log('home-sky-ease: the comet dissolves over a fast scroll, rests at the scroll\'s value, jumps at once; phones and reduced motion keep the CSS');
} finally {
  await browser.close();
}
