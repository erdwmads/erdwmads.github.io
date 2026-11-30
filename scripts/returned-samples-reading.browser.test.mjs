import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:52523';
const browser = await chromium.launch({ headless: true, executablePath: process.env.EDGE_EXECUTABLE });
const destinations = ['#missions-title', '#planetary-title', '#research-scale-title'];

try {
  for (const [width, theme, javascript] of [[320, 'space', true], [390, 'light', true], [390, 'space', false], [820, 'light', true], [1440, 'space', true]]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, javaScriptEnabled: javascript, reducedMotion: 'reduce' });
    await page.addInitScript(theme => localStorage.setItem('mads-theme', theme), theme);
    await page.goto(base + '/ryugu-bennu.html');
    const guide = page.getByRole('navigation', { name: 'Returned samples sections' });
    const plates = page.locator('.plate-pair');
    const lead = page.locator('.masthead__lead');
    if (javascript) await page.waitForSelector('[data-research-guide][data-ready]');
    assert.equal(await guide.count(), 1);
    assert.deepEqual(await guide.locator('li a').evaluateAll(links => links.map(a => a.hash)), destinations);
    const bounds = async locator => locator.evaluate(el => el.getBoundingClientRect().toJSON());
    const nav = await bounds(guide), pair = await bounds(plates), intro = await bounds(lead);
    if (width <= 760) {
      assert.ok(nav.bottom <= pair.top + 1, 'phone contents must appear before both photographs');
      assert.ok(intro.bottom <= nav.top + 1, 'phone introduction must precede contents');
      assert.ok(await guide.evaluate(el => !!(el.compareDocumentPosition(document.querySelector('.plate-pair')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'source and visual order agree');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (javascript) {
        await lead.getByRole('link').focus();
        await page.keyboard.press('Tab');
        assert.ok(await guide.getByRole('button').evaluate(el => document.activeElement === el));
        await page.keyboard.press('Enter');
      }
      for (const hash of destinations) {
        const link = guide.locator('a[href="' + hash + '"]');
        assert.equal(await link.isVisible(), true);
        if (javascript) {
          await page.keyboard.press('Tab');
          assert.ok(await link.evaluate(el => document.activeElement === el), 'Tab follows the text list');
        }
      }
      if (javascript) {
        await page.keyboard.press('Enter');
        await page.waitForFunction(() => document.activeElement.id === 'research-scale-title');
        const sticky = await bounds(guide);
        assert.ok(sticky.top >= -1 && sticky.top < 140, 'contents remains available beyond the photographs');
      }
    } else {
      assert.ok(pair.bottom <= nav.top + 1, 'wide layouts keep the guide below the introduction and photographs');
      if (width >= 1200) assert.ok(pair.left >= intro.right && pair.top < intro.bottom, 'desktop plates stay beside the introduction');
    }
    const titles = await plates.locator('.plate__title').allTextContents();
    assert.equal(titles.length, 2);
    assert.match(titles[0], /asteroid.*Ryugu/i);
    assert.match(titles[1], /asteroid.*Bennu/i);
    await page.close();
  }
  console.log('Returned Samples: chapter order, keyboard, sticky guide, no-JS links, wide layout and asteroid captions passed.');
} finally { await browser.close(); }
