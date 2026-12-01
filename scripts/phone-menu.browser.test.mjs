// The phone menu is whole on every page (owner, 2026-12-02: on Home the comet's sky covered the open menu's foot).
// At phone width, in both themes, the open sheet's every link, control and line is the topmost thing at its own centre,
// so nothing of the page paints over it, and each can be reached by scrolling.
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
  console.log('phone-menu: the open phone menu is whole on every page, both themes, two phone heights');
} finally {
  await browser.close();
}
