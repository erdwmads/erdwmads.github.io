// The entrance's Skip button is whole from its first frame (2026-11-29: the owner saw "Skip intro Esc" open without
// its arrow, which arrived later and pushed the words 16 px to the left). The arrow and Replay's glyph are written into
// the page at build time (src/components/CosmicArrival.astro); entry.js fills a slot only if it is still empty, so the
// button never carries two arrows. Checked with the page's scripts on time and held back 1.5 s, as a slow network would.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ignoreDefaultArgs: ['--hide-scrollbars'], ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });

try {
  const html = await (await fetch(`${base}/`)).text();
  const skip = html.match(/<button id="arrival-skip"[\s\S]*?<\/button>/)?.[0] || '';
  assert.match(skip, /<span data-arrival-icon="next"><svg[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/svg><\/span>/, 'the built page carries the Skip arrow');
  assert.match(html, /<span data-arrival-icon="replay"><svg[^>]*aria-hidden="true"/, 'the built page carries the Replay glyph');

  for (const hold of [0, 1500]) {
    const context = await browser.newContext({ viewport: { width: 1504, height: 846 }, deviceScaleFactor: 1.5 });
    await context.route(/\/_astro\/.*\.js(\?|$)/, async route => { if (hold) await new Promise(r => setTimeout(r, hold)); return route.continue(); });
    await context.addInitScript(() => {
      window.__skip = [];
      const look = () => {
        const button = document.querySelector('#arrival-skip'), gate = document.querySelector('#cosmic-arrival');
        if (button && gate?.open) { const r = button.getBoundingClientRect(); window.__skip.push({ arrows: button.querySelectorAll('svg').length, x: Math.round(r.x * 10) / 10, w: Math.round(r.width * 10) / 10 }); }
        if (performance.now() < 4500) requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${base}/`);
    await page.waitForTimeout(3200);
    const log = await page.evaluate(() => window.__skip);
    assert.ok(log.length > 10, `the entrance opened (scripts held ${hold} ms)`);
    assert.deepEqual([...new Set(log.map(e => e.arrows))], [1], `one arrow in every frame from the first (scripts held ${hold} ms)`);
    assert.equal(new Set(log.map(e => e.w)).size, 1, `the button keeps its width (scripts held ${hold} ms): ${[...new Set(log.map(e => e.w))]}`);
    assert.equal(new Set(log.map(e => e.x)).size, 1, `the button keeps its place (scripts held ${hold} ms): ${[...new Set(log.map(e => e.x))]}`);
    assert.deepEqual(errors, [], 'no page errors');
    await context.close();
  }
  console.log('arrival-skip-icon: the Skip arrow is there from the first frame, one arrow, no shift (scripts on time and held 1.5 s)');
} finally {
  await browser.close();
}
