// The phone menu is whole on every page (owner, 2026-12-02: on Home the comet's sky covered the open menu's foot).
// At phone width, in both themes, the open sheet's every link, control and line is the topmost thing at its own centre,
// so nothing of the page paints over it, and each can be reached by scrolling.
// Its items in turn (owner, 2026-12-02, like the lab site's menu; components/header.css, site-header.js): opening, they
// fade in from the top, the first well in before the last begins, and all are whole within a second; closing from Menu
// or Escape, the sheet stays shown and inert, its items leave from the top, and it folds within a second, the focus on
// Menu; on phone Home its solid ground stays until then. Reduced motion: the sheet opens whole and folds at once.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const pages = ['index.html', 'research.html', 'ryugu-bennu.html', 'origins-study.html', 'research-log.html', 'research-graduation.html', 'paper-shelf.html', 'photography.html', 'cv.html', 'contact.html'];
const browser = await chromium.launch({ headless: true, ignoreDefaultArgs: ['--hide-scrollbars'], ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });

try {
  for (const theme of ['space', 'light']) {
    for (const height of [760, 844]) {
      const context = await browser.newContext({ viewport: { width: 390, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
      await context.addInitScript(t => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); localStorage.setItem('mads-theme', t); } catch {} }, theme);
      const page = await context.newPage();
      for (const path of pages) {
        await page.goto(`${base}/${path}`, { waitUntil: 'load' });
        await page.waitForTimeout(400);
        await page.locator('[data-nav-toggle]').tap();
        await page.waitForFunction(() => document.documentElement.classList.contains('mobile-nav-open'));
        await page.waitForTimeout(500);
        const covered = await page.evaluate(async () => {
          // Page layers that ignore the pointer (the Home sky) still paint; let them answer the hit test, and count only
          // what belongs to the page (main) as covering the menu, not the fixed controls outside it.
          const probe = document.createElement('style'); probe.textContent = 'main, main * { pointer-events: auto !important; }'; document.head.append(probe);
          const header = document.querySelector('.site-header'), main = document.querySelector('main');
          const items = [...header.querySelectorAll('a, button, input, li, p, span')].filter(node => node.offsetParent && node.textContent.trim() && ![...node.children].some(child => child.offsetParent && child.textContent.trim()));
          const problems = [];
          for (const node of items) {
            node.scrollIntoView({ block: 'center', behavior: 'instant' });
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            const box = node.getBoundingClientRect();
            const hit = document.elementFromPoint(box.left + Math.min(box.width / 2, 40), box.top + box.height / 2);
            if (hit && main.contains(hit)) problems.push(`${node.textContent.trim().slice(0, 30)} under ${hit ? hit.className || hit.tagName : 'nothing'}`);
          }
          probe.remove();
          return { count: items.length, problems };
        });
        assert.ok(covered.count > 10, `${theme} ${height} ${path}: the open menu has its items (${covered.count})`);
        assert.deepEqual(covered.problems, [], `${theme} ${height} ${path}: nothing covers the open menu`);
      }
      await context.close();
    }
  }
  const items = '.nav__links > a, .nav-log-gate, .theme-toggle, .header-actions > .obs-fx-panel, .header-actions__tagline';
  const state = page => page.evaluate(selector => {
    const sheet = document.querySelector('[data-mobile-nav]'), root = document.documentElement, list = [...document.querySelectorAll(selector)];
    return { open: root.classList.contains('mobile-nav-open'), closing: root.classList.contains('mobile-nav-closing'), shown: getComputedStyle(sheet).display !== 'none', inert: sheet.inert,
      first: Number(getComputedStyle(list[0]).opacity), last: Number(getComputedStyle(list.at(-1)).opacity), whole: list.every(node => getComputedStyle(node).opacity === '1'),
      ground: getComputedStyle(document.querySelector('.site-header')).backgroundColor, focus: document.activeElement?.matches('[data-nav-toggle]') };
  }, items);
  for (const [path, theme] of [['research.html', 'space'], ['index.html', 'light']]) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await context.addInitScript(t => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); sessionStorage.setItem('mads-brand-landed-v1', 'done'); localStorage.setItem('mads-theme', t); } catch {} }, theme);
    const page = await context.newPage();
    await page.goto(`${base}/${path}`, { waitUntil: 'load' });
    await page.waitForTimeout(400);
    await page.locator('[data-nav-toggle]').tap();
    await page.waitForFunction(selector => Number(getComputedStyle(document.querySelector(selector)).opacity) > .5, '.nav__links > a');
    const coming = await state(page);
    assert.ok(coming.last < coming.first - .3, `${path}: the items come in from the top (${JSON.stringify(coming)})`);
    await page.waitForFunction(selector => [...document.querySelectorAll(selector)].every(node => getComputedStyle(node).opacity === '1'), items, { timeout: 1500 });
    const open = await state(page);
    await page.locator('[data-nav-toggle]').tap();
    const leaving = await state(page);
    assert.deepEqual([leaving.open, leaving.closing, leaving.shown, leaving.inert], [false, true, true, true], `${path}: closing, the sheet stays shown and inert`);
    if (path === 'index.html') assert.equal(leaving.ground, open.ground, 'phone Home: the solid ground stays while the items leave');
    await page.waitForFunction(selector => Number(getComputedStyle(document.querySelector(selector)).opacity) < .5, '.nav__links > a', { timeout: 1000 });
    const half = await state(page);
    assert.ok(half.closing ? half.last > half.first + .3 : !half.shown, `${path}: they leave from the top (${JSON.stringify(half)})`);
    await page.waitForFunction(() => !document.documentElement.classList.contains('mobile-nav-closing'), null, { timeout: 1000 });
    const folded = await state(page);
    assert.deepEqual([folded.shown, folded.inert, folded.focus], [false, false, true], `${path}: then the sheet folds, the focus on Menu`);
    await page.locator('[data-nav-toggle]').tap();
    await page.waitForFunction(selector => [...document.querySelectorAll(selector)].every(node => getComputedStyle(node).opacity === '1'), items, { timeout: 1500 });
    await page.keyboard.press('Escape');
    assert.equal((await state(page)).closing, true, `${path}: Escape closes in turn too`);
    await page.waitForFunction(() => !document.documentElement.classList.contains('mobile-nav-closing'), null, { timeout: 1000 });
    assert.equal((await state(page)).focus, true, `${path}: Escape leaves the focus on Menu`);
    // Frame by frame while the sheet closes: the last item's opacity, and whether it is still closing.
    const watch = () => page.evaluate(selector => new Promise(resolve => {
      const frames = [], end = performance.now() + 1300;
      const tick = () => { frames.push({ closing: document.documentElement.classList.contains('mobile-nav-closing'), last: Number(getComputedStyle([...document.querySelectorAll(selector)].at(-1)).opacity) }); performance.now() < end ? requestAnimationFrame(tick) : resolve(frames); };
      requestAnimationFrame(tick);
    }), items);
    // Closing as it opens: an item not yet in leaves from where it is and never shows whole.
    await page.locator('[data-nav-toggle]').tap();
    await page.waitForTimeout(60);
    const early = watch();
    await page.locator('[data-nav-toggle]').tap();
    const earlyFrames = await early;
    assert.ok(earlyFrames.filter(frame => frame.closing).every(frame => frame.last < .5), `${path}: closing as it opens, the last item never shows whole (${JSON.stringify(earlyFrames.slice(0, 12))})`);
    if (path === 'research.html') {
      // A link in the sheet: its soft navigation shows the next page while the items still leave in turn.
      await page.locator('[data-nav-toggle]').tap();
      await page.waitForFunction(selector => [...document.querySelectorAll(selector)].every(node => getComputedStyle(node).opacity === '1'), items, { timeout: 1500 });
      const ready = page.evaluate(() => new Promise(resolve => addEventListener('mads:soft-nav-ready', resolve, { once: true })));
      const frames = watch();
      await page.locator('.nav__links a[href="cv.html"]').tap();
      await ready;
      const linkFrames = await frames;
      assert.ok(linkFrames.some(frame => frame.closing && frame.last > .05 && frame.last < .9), `${path}: after a link the last item fades rather than vanishing (${JSON.stringify(linkFrames.filter(frame => frame.closing).map(frame => frame.last.toFixed(2)))})`);
      assert.equal(linkFrames.at(-1).closing, false, `${path}: and the sheet folds`);
      assert.match(page.url(), /cv\.html$/, `${path}: the link went to CV`);
    }
    await context.close();
  }
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    await context.addInitScript(() => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); } catch {} });
    const page = await context.newPage();
    await page.goto(`${base}/research.html`, { waitUntil: 'load' });
    await page.locator('[data-nav-toggle]').tap();
    assert.equal((await state(page)).whole, true, 'reduced motion: the sheet opens whole');
    await page.locator('[data-nav-toggle]').tap();
    const quiet = await state(page);
    assert.deepEqual([quiet.closing, quiet.shown], [false, false], 'reduced motion: it folds at once');
    await context.close();
  }
  console.log('phone-menu: the open phone menu is whole on every page, both themes, two phone heights; its items come and go in turn, at once under reduced motion');
} finally {
  await browser.close();
}
