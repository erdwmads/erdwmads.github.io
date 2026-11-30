// A header activation answers immediately, including on a slow request or a rapid change of destination.
import assert from 'node:assert/strict';
import { loadPlaywright, edgeExecutable } from './lib/browser.mjs';

const browser = await loadPlaywright().chromium.launch({
  headless: true, executablePath: edgeExecutable || undefined, ignoreDefaultArgs: ['--hide-scrollbars']
});
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';

try {
  for (const theme of ['space', 'light']) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.addInitScript(theme => {
      sessionStorage.setItem('mads-cosmic-arrival-v1', 'done');
      localStorage.setItem('mads-theme', theme);
      window.mainFades = [];
      const animate = Element.prototype.animate;
      Element.prototype.animate = function (frames, options) {
        if (this.tagName === 'MAIN' && frames.at(-1)?.opacity === 1) window.mainFades.push(Number(frames[0].opacity));
        return animate.call(this, frames, options);
      };
    }, theme);
    await page.goto(base + '/contact.html', { waitUntil: 'networkidle' });
    await page.evaluate(() => window.scrollTo({ top: 500, behavior: 'instant' }));
    let release;
    const pending = new Promise(resolve => { release = resolve; });
    await page.route('**/research.html', async route => { await pending; await route.continue(); });
    try {
      for (const destination of ['research.html', 'index.html']) {
        const trace = await page.evaluate(href => {
          const link = document.querySelector(`.site-header a[href="${href}"]`);
          link.click();
          const overlay = document.querySelector('.mineral-cleavage');
          const path = overlay.querySelector('path');
          const animations = overlay.getAnimations({ subtree: true });
          if (!animations.length) return null;
          const start = path.getPointAtLength(0).matrixTransform(path.getScreenCTM());
          const box = link.getBoundingClientRect();
          const properties = animations.flatMap(animation => animation.effect.getKeyframes().flatMap(Object.keys));
          return { x: start.x, y: start.y, targetX: box.left + box.width / 2, targetY: box.bottom + 4, properties };
        }, destination);
        assert.ok(trace, theme + '/' + destination + ': the trace starts at activation before the page arrives');
        assert.ok(Math.abs(trace.x - trace.targetX) < 1 && Math.abs(trace.y - trace.targetY) < 1,
          theme + '/' + destination + ': the trace starts at the activated link with a visible scrollbar');
        assert.ok(trace.properties.every(key => ['transform', 'opacity', 'offset', 'computedOffset', 'easing', 'composite'].includes(key)),
          'only transform and opacity are animated, so page layout cannot interrupt the trace');
      }
    } finally { release(); }
    await page.waitForURL('**/index.html');
    await page.waitForFunction(() => !document.documentElement.classList.contains('mads-soft-nav-active'));
    assert.deepEqual(await page.evaluate(() => window.mainFades), [0], theme + ': the new page fades continuously from zero just once');

    // Hold the drawn trace and compare its three straight runs with the same frame without it.
    const bounds = await page.evaluate(() => {
      const link = document.querySelector('.nav a[href="cv.html"]');
      link.click();
      const box = link.getBoundingClientRect();
      const overlay = document.querySelector('.mineral-cleavage');
      for (const animation of overlay.getAnimations({ subtree: true })) {
        animation.pause();
        animation.currentTime = animation.effect.getTiming().duration * .7;
      }
      return { w: overlay.clientWidth, h: overlay.clientHeight, x: box.left + box.width / 2 + 24, y: box.bottom + 28 };
    });
    await page.waitForURL('**/cv.html');
    await page.waitForFunction(() => !document.documentElement.classList.contains('mads-soft-nav-active') && !document.querySelector('.backdrop-fade'));
    const visible = (await page.screenshot()).toString('base64');
    await page.locator('.mineral-cleavage').evaluate(overlay => { overlay.style.visibility = 'hidden'; });
    const hidden = (await page.screenshot()).toString('base64');
    const lab = await browser.newPage();
    const coverage = await lab.evaluate(async ({ visible, hidden, w, h, x, y }) => {
      async function pixels(base64) {
        const image = new Image(); image.src = 'data:image/png;base64,' + base64; await image.decode();
        const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
        const ctx = canvas.getContext('2d'); ctx.drawImage(image, 0, 0);
        return ctx.getImageData(0, 0, image.width, image.height);
      }
      const a = await pixels(visible), b = await pixels(hidden);
      function changed(x, y) {
        const i = (Math.round(y) * a.width + Math.round(x)) * 4;
        return [0, 1, 2].some(channel => Math.abs(a.data[i + channel] - b.data[i + channel]) > 10);
      }
      const top = [], right = [], bottom = [];
      for (let i = .25; i < .72; i += .02) {
        const topX = x + (w - 38 - x) * i;
        top.push(changed(topX, y) || changed(topX, y - 1));
        right.push(changed(w - 18, h * i) || changed(w - 19, h * i));
        bottom.push(changed(w * i, h - 24) || changed(w * i, h - 25));
      }
      return [top, right, bottom].map(segment => segment.filter(Boolean).length / segment.length);
    }, { visible, hidden, ...bounds });
    await lab.close();
    assert.ok(coverage.every(ratio => ratio > .85), theme + ': the top, right and bottom lines are painted (' + coverage + ')');
    const repeats = await page.evaluate(() => {
      const overlay = document.querySelector('.mineral-cleavage');
      overlay.style.visibility = '';
      const held = overlay.getAnimations({ subtree: true });
      document.querySelector('.nav a[href="cv.html"]').click();
      return held.every(animation => animation.playState === 'idle') && overlay.getAnimations({ subtree: true }).length > 0;
    });
    assert.ok(repeats, theme + ': clicking the current page starts a fresh trace');
    await page.context().close();
  }
  console.log('Header transitions: immediate trace, retargeting, Home, top/right/bottom pixels, single continuous page fade in both themes.');
} finally { await browser.close(); }
