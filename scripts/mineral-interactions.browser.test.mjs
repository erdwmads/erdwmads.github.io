import {toggleFx} from './display-settings-helper.mjs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(()=>sessionStorage.setItem('mads-cosmic-arrival-v1','done'));
  await page.goto(`${base}/index.html`, { waitUntil: 'networkidle' });
  assert.equal(await page.locator('button[data-polarisation]').count(), 1, 'missing accessible logo controller');
  if (await page.locator('html').evaluate(el => el.classList.contains('ambient-fx-disabled'))) await toggleFx(page);
  await page.locator('[data-polarisation]').focus();
  await page.keyboard.down('ArrowRight');
  assert.equal(await page.locator('html').getAttribute('data-polarising'), '');
  assert.notEqual(await page.locator('html').evaluate(el => el.style.getPropertyValue('--mineral-angle')), '0deg');
  await page.keyboard.up('ArrowRight');
  assert.equal(await page.locator('html').getAttribute('data-polarising'), null);
  await page.evaluate(() => {
    window.traceRan = false;
    const observer = new MutationObserver(() => {
      if (document.querySelector('.mineral-cleavage')?.getAnimations({ subtree: true }).length) window.traceRan = true;
    });
    observer.observe(document.documentElement, { attributes: true, subtree: true });
  });
  await page.locator('main .button[href="research.html"]').click();
  await page.waitForURL('**/research.html');
  await page.waitForTimeout(700);
  assert.ok(await page.evaluate(() => window.traceRan), 'cleavage did not run with FX on');
  assert.equal(await page.locator('.mineral-cleavage').evaluate(el => el.getAnimations({ subtree: true }).length), 0, 'cleavage animation kept running');
  await toggleFx(page);
  await page.evaluate(() => { window.traceRan = false; });
  await page.locator('.nav a[href="cv.html"]').click();
  await page.waitForURL('**/cv.html');
  await page.waitForTimeout(650);
  assert.equal(await page.evaluate(() => window.traceRan), false, 'cleavage ran with FX off');
  assert.equal(await page.locator('.mineral-cleavage').count(), 1);
  // The research atlas, which paused the field and listed public sources, left with the owner's slimming (2026-12-08).
  assert.equal(await page.locator('.evidence-atlas, [data-public-atlas]').count(), 0, 'the atlas is gone');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(`${base}/index.html`, { waitUntil: 'networkidle' });
  await page.locator('[data-polarisation]').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator('html').getAttribute('data-polarising'), null, 'reduced motion enables polarisation');
  assert.deepEqual(errors, []);
  console.log('Mineral interactions: polarisation, FX gating, finite cleavage animation, no atlas and reduced motion pass.');
} finally { await browser.close(); }
