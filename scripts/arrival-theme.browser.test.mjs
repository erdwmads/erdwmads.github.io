// Every entrance leads into Space (owner, 2026-12-02: arriving in Light after the entrance felt wrong). A visitor whose
// saved choice is Light meets the entrance and lands in Space, saved, with the toggle offering Light; a switch to Light
// after it stands for the session; a replay leads into Space again; with no entrance (reduced motion) Light stays.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
// Light is the saved choice once, at the first load of the tab, as for a returning visitor.
const savedLight = () => { try { if (!sessionStorage.getItem('test-seeded')) { localStorage.setItem('mads-theme', 'light'); sessionStorage.setItem('test-seeded', '1'); } } catch {} };
const theme = page => page.evaluate(() => ({
  theme: document.documentElement.getAttribute('data-theme'),
  space: document.documentElement.hasAttribute('data-theme-space'),
  saved: localStorage.getItem('mads-theme'),
  toggle: [...document.querySelectorAll('.theme-toggle')].map(button => button.textContent.trim())[0],
}));

try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    await context.addInitScript(savedLight);
    const page = await context.newPage();
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    await page.goto(`${base}/index.html`);
    await page.waitForFunction(() => document.querySelector('#cosmic-arrival').open);
    assert.equal((await theme(page)).theme, 'space', `${width}: the page under the entrance is already in Space`);
    await page.waitForFunction(() => !document.querySelector('#cosmic-arrival').open, {}, { timeout: 20000 });
    assert.deepEqual(await theme(page), { theme: 'space', space: true, saved: 'space', toggle: 'Light Mode' }, `${width}: the entrance leads into Space, saved`);

    // The visitor's own switch to Light stands for the rest of the session: no entrance on reload, Light stays.
    await page.evaluate(() => document.querySelector('.theme-toggle').click());
    assert.equal((await theme(page)).theme, 'light');
    await page.reload();
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(() => document.querySelector('#cosmic-arrival').open), false, `${width}: the entrance plays once a session`);
    assert.deepEqual(await theme(page), { theme: 'light', space: false, saved: 'light', toggle: 'Space Mode' }, `${width}: Light stays after the visitor chose it`);

    // A replay from the footer leads into Space again.
    const replay = page.locator('[data-arrival-replay]');
    await replay.scrollIntoViewIfNeeded();
    await replay.click();
    await page.waitForFunction(() => document.querySelector('#cosmic-arrival').open);
    assert.equal((await theme(page)).theme, 'space', `${width}: a replay switches to Space as it opens`);
    await page.waitForFunction(() => !document.querySelector('#cosmic-arrival').open, {}, { timeout: 20000 });
    assert.deepEqual(await theme(page), { theme: 'space', space: true, saved: 'space', toggle: 'Light Mode' }, `${width}: after a replay, Space`);
    assert.deepEqual(errors, []);
    await context.close();
  }

  // No entrance, no switch: with reduced motion the saved Light stays.
  const quiet = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await quiet.addInitScript(savedLight);
  const page = await quiet.newPage();
  await page.goto(`${base}/index.html`);
  await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => document.querySelector('#cosmic-arrival').open), false);
  assert.deepEqual(await theme(page), { theme: 'light', space: false, saved: 'light', toggle: 'Space Mode' }, 'without an entrance the saved Light stays');
  await quiet.close();
  console.log('arrival-theme: every entrance leads into Space; the visitor\'s later Light stands; no entrance, no switch');
} finally {
  await browser.close();
}
