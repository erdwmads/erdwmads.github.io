// Paper Shelf without its script, and DOI search (owner, 2026-11-30, from Codex's second review): with paper-shelf.js
// blocked the whole reading list reads and no search, filter or copy control shows; with it, a bare DOI and the full
// https://doi.org/ link find the same paper (src/components/PaperShelf.astro, public/assets/js/paper-shelf.js).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ignoreDefaultArgs: ['--hide-scrollbars'], ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
const visibleCards = page => page.evaluate(() => [...document.querySelectorAll('[data-paper-card]')].filter(card => card.offsetParent).map(card => card.id));
const controls = page => page.evaluate(() => ['#paper-search', '.paper-filter', '.paper-copy'].map(selector => [...document.querySelectorAll(selector)].some(node => { const style = getComputedStyle(node); return node.offsetParent && style.visibility !== 'hidden'; })));

try {
  // 1. The script blocked: the list reads, the controls stay out of sight.
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.route(/paper-shelf\.js(\?|$)/, route => route.abort());
    const page = await context.newPage();
    await page.goto(`${base}/paper-shelf.html`, { waitUntil: 'load' });
    const total = await page.locator('[data-paper-card]').count();
    assert.equal((await visibleCards(page)).length, total, 'every paper reads without the script');
    assert.deepEqual(await controls(page), [false, false, false], 'search, filters and Copy reference stay hidden without the script');
    await context.close();
  }

  // 2. With the script: the controls show, and a DOI finds its paper in both forms.
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/paper-shelf.html`, { waitUntil: 'load' });
    assert.deepEqual(await controls(page), [true, true, true], 'the controls show once the script runs');
    const { id, doi } = await page.evaluate(() => { for (const card of document.querySelectorAll('[data-paper-card]')) { const href = card.querySelector('.paper-title a')?.href || ''; const match = href.match(/doi\.org\/(.+)$/); if (match) return { id: card.id, doi: decodeURIComponent(match[1]) }; } return {}; });
    assert.ok(id && doi, 'a paper with a DOI');
    for (const query of [doi, `https://doi.org/${doi}`, doi.toUpperCase()]) {
      await page.fill('#paper-search', query);
      await page.waitForTimeout(250);
      assert.deepEqual(await visibleCards(page), [id], `"${query}" finds ${id}`);
    }
    assert.deepEqual(errors, [], 'no page errors');
    await context.close();
  }
  console.log('paper-shelf-fallback: the list reads without its script; a DOI or its link finds the paper');
} finally {
  await browser.close();
}
