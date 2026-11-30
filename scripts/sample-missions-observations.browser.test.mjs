import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {after, test} from 'node:test';

const {chromium} = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({headless: true, executablePath: process.env.EDGE_EXECUTABLE});
const url = (process.env.SITE_TEST_URL || 'http://127.0.0.1:52523') + '/ryugu-bennu.html';
after(() => browser.close());

async function openPage(t, width, height) {
  const page = await browser.newPage({viewport: {width, height}, reducedMotion: 'reduce'});
  t.after(() => page.close());
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('[data-sample-missions]').dataset.initialized);
  return page;
}
const field = (page, name) => page.locator('[data-mission-' + name + ']');
const chapter = (page, name) => field(page, 'chapters').getByRole('button', {name: new RegExp(name)}).click();
const ready = (page, value = 'true') => page.waitForFunction(v =>
  document.querySelector('[data-sample-missions]').dataset.ready === v, value, {timeout: 90000});

test('a failed second mission clears the old observations while its chapter sources and retry still work', async t => {
  const page = await openPage(t, 1100, 760);
  await field(page, 'viewport').scrollIntoViewIfNeeded();
  await ready(page);
  await chapter(page, 'Earth flyby');
  const original = await field(page, 'trajectory-source').getAttribute('href');
  assert.match(await field(page, 'frame-summary').innerText(), /12-hour/);
  const pattern = '**/stardust/tracks.json*';
  let intercepted, release;
  const requested = new Promise(resolve => { intercepted = resolve; });
  const gate = new Promise(resolve => { release = resolve; });
  await page.route(pattern, async route => { intercepted(); await gate; await route.abort(); });
  try {
    await page.getByRole('tab', {name: /Stardust/}).click();
    await requested;
    await chapter(page, 'Earth gravity assist');
    const checkEmpty = async () => {
      assert.deepEqual(await page.evaluate(() => [sampleMissions.state.mission, sampleMissions.state.ready]), ['stardust', false]);
      assert.equal(await field(page, 'frame').isVisible(), false);
      for (const name of ['dimensions', 'utc', 'speed-relative', 'speed-sun', 'frame-summary', 'trajectory-source']) {
        assert.equal(await field(page, name).textContent(), '', name);
      }
      assert.equal(await field(page, 'trajectory-source').getAttribute('href'), null);
      assert.equal(await field(page, 'vector-relative').getAttribute('d'), null);
      assert.match(await field(page, 'source').getAttribute('href'), /stardust/i);
    };
    await checkEmpty();
    release();
    await ready(page, 'error');
    await checkEmpty();
    await chapter(page, 'Wild 2 flyby');
    assert.equal(await field(page, 'range-chart').isVisible(), false);
    await chapter(page, 'Earth gravity assist');
    await page.unroute(pattern);
    await page.locator('[data-mission-action="retry"]').click();
    await ready(page);
    assert.equal(await field(page, 'frame').isVisible(), true);
    assert.match(await field(page, 'frame-summary').innerText(), /6-hour/);
    assert.notEqual(await field(page, 'trajectory-source').getAttribute('href'), original);
    assert.match(await field(page, 'trajectory-source').getAttribute('href'), /sdu/i);
  } finally { release(); }
});

test('Bennu departure at 35% agrees with the range chart and model readout', async t => {
  const page = await openPage(t, 1100, 760);
  await page.getByRole('tab', {name: /OSIRIS-REx/}).click();
  await ready(page);
  await chapter(page, 'Departure');
  await field(page, 'progress').evaluate(el => { el.value = '350'; el.dispatchEvent(new Event('input', {bubbles: true})); });
  assert.match(await field(page, 'title').innerText(), /Earth/);
  for (const name of ['cue-title', 'range-direction', 'status']) {
    assert.match(await field(page, name).innerText(), /Approaching Bennu/, name);
  }
});

test('narrow text tabs fit in both themes and wider tabs share one row', async t => {
  const page = await openPage(t, 320, 844);
  const tabs = page.locator('.mission-selector [role=tab]');
  for (const theme of ['light', 'space']) {
    await page.evaluate(name => { document.documentElement.dataset.theme = name; document.documentElement.toggleAttribute('data-theme-space', name === 'space'); }, theme);
    await page.evaluate(() => document.fonts.ready);
    const boxes = await tabs.evaluateAll(elements => elements.map(el => {
      const box = el.getBoundingClientRect(), text = document.createRange();
      text.selectNodeContents(el.querySelector('strong'));
      const title = text.getBoundingClientRect();
      return {top: box.top, bottom: box.bottom, fits: title.left >= box.left && title.right <= box.right};
    }));
    assert.ok(boxes.every(b => b.fits));
    assert.ok(boxes.slice(1).every((box, i) => box.top >= boxes[i].bottom));
  }
  await tabs.first().focus();
  await page.keyboard.press('ArrowDown');
  assert.equal(await tabs.nth(1).getAttribute('aria-selected'), 'true');
  await page.setViewportSize({width: 768, height: 1024});
  await page.waitForFunction(() => document.querySelector('[aria-label="Sample-return mission"]').getAttribute('aria-orientation') === 'horizontal');
  assert.equal(new Set(await tabs.evaluateAll(els => els.map(el => el.getBoundingClientRect().top))).size, 1);
});

test('tablet rotation keeps both notebook choices and keyboard focus', async t => {
  const page = await openPage(t, 768, 1024);
  const notes = field(page, 'notebook'), summary = notes.locator(':scope > summary');
  assert.equal(await notes.evaluate(el => el.open), false);
  await summary.click();
  await field(page, 'viewport').scrollIntoViewIfNeeded();
  await ready(page);
  const control = page.locator('[data-mission-action="detail"]');
  await control.focus();
  const rotate = async (width, height) => {
    await page.setViewportSize({width, height});
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  };
  for (const size of [[1024, 768], [768, 1024]]) {
    await rotate(...size);
    assert.equal(await notes.evaluate(el => el.open), true);
    assert.equal(await control.evaluate(el => el === document.activeElement), true);
  }
  await summary.focus();
  await page.keyboard.press('Enter');
  await rotate(1024, 768);
  assert.equal(await notes.evaluate(el => el.open), false);
  assert.equal(await summary.isVisible(), true);
  assert.equal(await summary.evaluate(el => el === document.activeElement), true);
  await page.keyboard.press('Enter');
  assert.equal(await notes.evaluate(el => el.open), true);
});
