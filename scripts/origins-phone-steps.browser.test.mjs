// Origins (owner, 2026-11-30, after the whole-site review): on a phone the chapter's steps sit right under the scene, so
// the step tapped and the scene it changes are on screen together; wider screens keep the list in the chapter text.
// Back and a reload return to the chapter, progress and view that were left, paused, and scrubbing adds no history
// entries (src/pages/origins-study.astro, src/scripts/origins-study/main.js and loader.js, components/origins.css).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ignoreDefaultArgs: ['--hide-scrollbars'], ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
const open = async (viewport, extra = {}) => {
  const context = await browser.newContext({ viewport, ...extra });
  await context.addInitScript(() => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); } catch {} });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  return { context, page, errors };
};
const ready = page => page.waitForFunction(() => document.querySelector('.origins-study')?.dataset.renderState === 'ready', null, { timeout: 60000 });

try {
  // 1. Phone: each step of the water-rock chapter is tapped with the scene in view.
  {
    const { context, page, errors } = await open({ width: 390, height: 844 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await page.goto(`${base}/origins-study.html#stage=2&progress=0.08`, { waitUntil: 'load' });
    await ready(page);
    assert.equal(await page.locator('#reaction-sequence').isVisible(), false, 'the full list waits in the chapter text on phones');
    // The reader brings the scene up under the header, then taps the steps below it without scrolling.
    await page.evaluate(() => { const header = document.querySelector('.site-header').getBoundingClientRect().height; const scene = document.querySelector('.scene-frame'); window.scrollTo({ top: scene.getBoundingClientRect().top + scrollY - header, behavior: 'instant' }); });
    await page.waitForTimeout(300);
    const buttons = page.locator('#reaction-strip button');
    assert.equal(await buttons.count(), 4, 'four steps');
    for (let i = 0; i < 4; i++) {
      const button = buttons.nth(i);
      const inView = await button.evaluate(node => { const r = node.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
      assert.ok(inView, `step ${i + 1} is on screen with the scene`);
      await button.tap();
      await page.waitForTimeout(250);
      const facts = await page.evaluate(i => {
        const header = document.querySelector('.site-header').getBoundingClientRect().bottom;
        const r = document.querySelector('#viewport').getBoundingClientRect();
        const shown = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, header));
        return { shown: shown / r.height, current: document.querySelectorAll('#reaction-strip li')[i].getAttribute('aria-current'), progress: window.study.state.progress };
      }, i);
      assert.ok(facts.shown >= .9, `step ${i + 1}: the scene stays in view (${Math.round(facts.shown * 100)} %)`);
      assert.equal(facts.current, 'step', `step ${i + 1} is marked current`);
    }
    assert.ok(Math.abs((await page.evaluate(() => window.study.state.progress)) - .9) < .001, 'the last step sets 90 %');
    // Keyboard order follows the screen: the steps come before the view tools and the timeline.
    const order = await page.evaluate(() => { const nodes = [...document.querySelectorAll('#reaction-strip button, #material-mode, #play')]; return nodes.map(node => node.id || 'step'); });
    assert.deepEqual(order.slice(0, 4), ['step', 'step', 'step', 'step'], 'the steps come first in the source, as on screen');
    assert.deepEqual(errors, [], 'no page errors on the phone');
    await context.close();
  }

  // 2. Desktop: the strip is not shown; the chapter text keeps the full list.
  {
    const { context, page } = await open({ width: 1440, height: 900 });
    await page.goto(`${base}/origins-study.html#stage=2&progress=0.5`, { waitUntil: 'load' });
    await ready(page);
    assert.equal(await page.locator('.step-strip').isVisible(), false, 'no strip on wide screens');
    assert.equal(await page.locator('#reaction-sequence').isVisible(), true, 'the list in the chapter text');

    // 3. Back returns to the chapter and progress left, paused; scrubbing adds no history entries.
    await page.locator('.chapters [data-stage="2"]').click();
    const entries = await page.evaluate(() => history.length);
    await page.evaluate(() => { const range = document.querySelector('#progress'); for (let i = 0; i < 30; i++) { range.value = String(i / 40); range.dispatchEvent(new Event('input', { bubbles: true })); } });
    await page.evaluate(() => window.study.setProgress(.9));
    assert.equal(await page.evaluate(() => history.length), entries, 'scrubbing adds no history entries');
    const left = page.evaluate(() => new Promise(resolve => window.addEventListener('mads:soft-nav-end', resolve, { once: true })));
    await page.locator('.site-header a[href="research.html"]').click();
    await left;
    await page.goBack();
    await ready(page);
    await page.waitForFunction(() => window.study?.state.stage === 2, null, { timeout: 10000 });
    const state = await page.evaluate(() => window.study.state);
    assert.ok(Math.abs(state.progress - .9) < .001 && state.playing === false, `Back returns to the third chapter at 90 %, paused (${JSON.stringify({ stage: state.stage, progress: state.progress, playing: state.playing })})`);

    // 4. A reload keeps it too; a fresh deep link still opens where it says.
    await page.reload({ waitUntil: 'load' });
    await ready(page);
    const reloaded = await page.evaluate(() => window.study.state);
    assert.ok(reloaded.stage === 2 && Math.abs(reloaded.progress - .9) < .001, 'a reload keeps the chapter and progress');
    await context.close();
    const fresh = await open({ width: 1440, height: 900 });
    await fresh.page.goto(`${base}/origins-study.html#stage=1&progress=0.3`, { waitUntil: 'load' });
    await ready(fresh.page);
    const linked = await fresh.page.evaluate(() => window.study.state);
    assert.ok(linked.stage === 1 && Math.abs(linked.progress - .3) < .001, 'a fresh deep link opens where it says');
    await fresh.context.close();
  }
  console.log('origins-phone-steps: steps and scene together on a phone, the list on wide screens, Back and reload keep the place');
} finally {
  await browser.close();
}
