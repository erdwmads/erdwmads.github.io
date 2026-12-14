// Returned samples reading (rewritten 2026-12-08, when the owner's slimming took out the page's section guide and moved
// the comparison of Orgueil and the returned samples here): the chapters in order with the comparison closing the page,
// the plates after the introduction on phones and beside it from 1200 px, the asteroid captions, and the comparison
// as the page's one statement that Ryugu and Bennu do not establish Orgueil's parent body.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:52523';
const browser = await chromium.launch({ headless: true, executablePath: process.env.EDGE_EXECUTABLE });
const chapters = ['missions-title', 'planetary-title', 'research-scale-title', 'comparison-title'];

try {
  for (const [width, theme, javascript] of [[320, 'space', true], [390, 'light', true], [390, 'space', false], [820, 'light', true], [1440, 'space', true]]) {
    const page = await browser.newPage({ viewport: { width, height: 844 }, javaScriptEnabled: javascript, reducedMotion: 'reduce' });
    await page.addInitScript(theme => localStorage.setItem('mads-theme', theme), theme);
    await page.goto(base + '/ryugu-bennu.html');
    assert.deepEqual(await page.locator('main h2[id]').evaluateAll(headings => headings.map(h => h.id)), chapters, `${width}: the chapters in order, the comparison last`);
    assert.equal(await page.locator('main nav').count(), 0, `${width}: no in-page section guide`);
    const plates = page.locator('.plate-pair');
    const lead = page.locator('.masthead__lead');
    const bounds = async locator => locator.evaluate(el => el.getBoundingClientRect().toJSON());
    const pair = await bounds(plates), intro = await bounds(lead);
    if (width <= 760) {
      assert.ok(intro.bottom <= pair.top + 1, `${width}: on phones the introduction precedes both photographs`);
      assert.ok(await lead.evaluate(el => !!(el.compareDocumentPosition(document.querySelector('.plate-pair')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'source and visual order agree');
    } else if (width >= 1200) {
      assert.ok(pair.left >= intro.right && pair.top < intro.bottom, 'desktop plates stay beside the introduction');
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}: no sideways scroll`);
    const titles = await plates.locator('.plate__title').allTextContents();
    assert.equal(titles.length, 2);
    assert.match(titles[0], /asteroid.*Ryugu/i);
    assert.match(titles[1], /asteroid.*Bennu/i);
    assert.deepEqual(await plates.locator('.plate__title a').evaluateAll(links => links.map(a => a.hash)), ['#observe=1&view=shape&material=ryugu', '#observe=1&view=shape&material=bennu']);
    await page.evaluate(() => document.fonts.ready);
    for (const selector of ['.plate__title', '.plate__credit', '.evidence-status']) {
      const tops = await plates.locator(selector).evaluateAll(items => items.map(item => item.getBoundingClientRect().top));
      assert.ok(Math.abs(tops[0] - tops[1]) < 1, `${width}: ${selector} baseline ${tops}`);
    }
    // The plates keep their LITERATURE tag and credit, but not a parent-body note of their own: the comparison says it once.
    assert.equal(await plates.locator('[data-evidence-status]').count(), 2);
    assert.doesNotMatch(await plates.innerText(), /comparison body|not my sample/i);
    const statements = await page.locator('main').evaluate(main => (main.innerText.match(/parent body/gi) || []).length);
    assert.match(await page.locator('.comparison-table tbody tr:last-child').innerText(), /parent body is unknown[\s\S]*do not establish that Orgueil came from Ryugu, Bennu/);
    assert.equal(await page.locator('.comparison-table tfoot').count(), 0, `${width}: the comparison says it once, without a closing note`);
    assert.ok(statements <= 3, `${width}: the parent-body statement stays in the comparison (found ${statements} mentions)`);
    const table = await bounds(page.locator('.comparison-table'));
    assert.ok(table.right <= width + 1, `${width}: the comparison table fits the window`);
    if (javascript && (width === 390 || width === 1440)) {
      const explorer = page.locator('[data-planetary-explorer]');
      await explorer.locator('[data-view="shape"]').waitFor({ state: 'attached' });
      await page.waitForFunction(() => document.querySelector('[data-planetary-explorer]').dataset.initialized);
      for (const material of ['ryugu', 'ryugu', 'bennu']) {
        const link = plates.locator(`a[href$="material=${material}"]`);
        await link.focus();
        await page.keyboard.press('Enter');
        assert.equal(await explorer.getAttribute('data-mode'), 'shape');
        assert.equal(await explorer.getAttribute('data-active-material'), material);
        assert.ok(await explorer.locator('[data-stage]').evaluate(stage => document.activeElement === stage && stage.getBoundingClientRect().top < innerHeight));
        // Picking another view leaves the address untouched. The same link must work again.
        await explorer.locator('[data-view="sample"]').click();
      }
    }
    await page.close();
  }
  console.log('Returned samples: chapter order with the comparison last, plates beside or after the introduction, asteroid captions and one parent-body statement passed.');
} finally { await browser.close(); }
