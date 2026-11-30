// Closing the photograph viewer hands the keyboard focus back to a tile the reader can see (owner, 2026-11-30, from
// Codex's second review): the tile it opened from, or the tile of the photograph it was stepped to, is brought into
// view before the photograph flies back (public/assets/js/observatory-interactions.js).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ignoreDefaultArgs: ['--hide-scrollbars'], ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
const closed = page => page.waitForFunction(() => !document.documentElement.classList.contains('obs-presenting') && !document.querySelector('.obs-present-close')?.closest('dialog')?.open, null, { timeout: 8000 });
const focusFacts = page => page.evaluate(() => { const node = document.activeElement, box = node.getBoundingClientRect(); return { index: node.dataset?.photoIndex ?? null, inView: box.top >= 0 && box.bottom <= innerHeight }; });

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(() => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); } catch {} });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${base}/photography.html`, { waitUntil: 'load' });
  const count = await page.locator('[data-photo-index]').count();
  assert.ok(count >= 15, `the wall has its photographs (${count})`);

  // 1. A tile that needs scrolling: open it from the keyboard, close with Escape.
  const lower = page.locator('[data-photo-index="14"]');
  await lower.scrollIntoViewIfNeeded();
  await lower.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.documentElement.classList.contains('obs-presenting'));
  await page.waitForTimeout(600);
  await page.keyboard.press('Escape');
  await closed(page);
  await page.waitForTimeout(300);
  assert.deepEqual(await focusFacts(page), { index: '14', inView: true }, 'the tile it opened from has the focus and is on screen');

  // 2. Open the first photograph, step to the last, close: the last tile has the focus, on screen.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  const first = page.locator('[data-photo-index="0"]');
  await first.focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.documentElement.classList.contains('obs-presenting'));
  for (let i = 1; i < count; i++) { await page.locator('.obs-present-next').click(); await page.waitForTimeout(60); }
  await page.waitForTimeout(600);
  await page.keyboard.press('Escape');
  await closed(page);
  await page.waitForTimeout(300);
  assert.deepEqual(await focusFacts(page), { index: String(count - 1), inView: true }, 'the last tile has the focus and is on screen');
  assert.deepEqual(errors, [], 'no page errors');
  await context.close();
  console.log('photo-return-focus: the viewer closes onto a visible, focused tile');
} finally {
  await browser.close();
}
