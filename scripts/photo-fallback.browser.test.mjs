// A photograph that fails to load (2026-11-29: on the live site photo 5, "Portrait beside a waterfall descending
// between cliffs", once showed the broken-image icon and its alt text). The gallery's script (src/scripts/photo-layout.js)
// asks once more, marking the URLs it requests so no cached failure answers, while the page's own markup keeps the
// committed URLs; if that fails too, the tile turns quiet: no broken-image icon (the image transparent), the print's
// ground and size kept, its plate number and description in small muted words that keep 4.5:1, the alt text and the
// link's name unchanged for assistive technology. Checked with the first request for photo 5 refused (it loads on the
// retry) and with every request refused (the quiet tile), in the gallery and the contact sheet, in both themes.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
const photo = /\/photo-05\.(webp|jpg)(\?|$)/;
const tile = '.photo-tile[data-photo-index="4"]';

async function open(theme, refuse) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript(t => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); localStorage.setItem('mads-theme', t); } catch {} }, theme);
  const requests = [];
  await context.route(photo, route => { requests.push(route.request().url()); return refuse(requests.length) ? route.abort('failed') : route.continue(); });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${base}/photography.html`);
  await page.locator(tile).scrollIntoViewIfNeeded();
  return { context, page, requests, errors };
}

const state = page => page.locator(tile).evaluate(el => {
  const img = el.querySelector('img'), label = el.querySelector('.photo-index-label'), r = el.getBoundingClientRect();
  return { missing: el.hasAttribute('data-photo-missing'), loaded: img.complete && img.naturalWidth > 0, src: img.getAttribute('src'), alt: img.getAttribute('alt'),
    name: el.getAttribute('aria-label'), imgOpacity: getComputedStyle(img).opacity, label: getComputedStyle(label).display, labelColour: getComputedStyle(label).color,
    ground: getComputedStyle(el).backgroundColor, frame: getComputedStyle(el, '::before').backgroundColor, size: [Math.round(r.width), Math.round(r.height)] };
});
const luminance = colour => { const [r, g, b] = colour.match(/[\d.]+/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a, b) => { const [x, y] = [luminance(a), luminance(b)]; return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

try {
  const committed = (await (await fetch(`${base}/photography.html`)).text()).match(/<img[^>]+alt="Portrait beside a waterfall[^>]*>/)[0];
  assert.doesNotMatch(committed, /retry/, 'the committed markup has no retry mark');
  for (const theme of ['space', 'light']) {
    // The first request fails: the script asks once more and the photograph shows.
    const once = await open(theme, n => n === 1);
    await once.page.waitForFunction(sel => { const img = document.querySelector(`${sel} img`); return img.complete && img.naturalWidth > 0; }, tile, { timeout: 10000 });
    const healed = await state(once.page);
    assert.ok(healed.loaded && !healed.missing, `${theme}: a failed photograph loads on its one retry`);
    assert.match(once.requests[1] || '', /[?&]retry=1/, `${theme}: the retry asks past any cached failure (${once.requests.join(', ')})`);
    assert.equal(healed.imgOpacity, '1', `${theme}: and shows`);
    const reference = healed.size;
    assert.deepEqual(once.errors, [], `${theme}: no page errors on the retry`);
    await once.context.close();

    // Every request fails: the tile turns quiet in both layouts.
    const never = await open(theme, () => true);
    await never.page.waitForFunction(sel => document.querySelector(sel)?.hasAttribute('data-photo-missing'), tile, { timeout: 10000 });
    assert.equal(never.requests.length, 2, `${theme}: asked twice, no more (${never.requests.length})`);
    const quiet = await state(never.page);
    assert.equal(quiet.imgOpacity, '0', `${theme}: no broken-image icon shows`);
    assert.equal(quiet.alt, 'Portrait beside a waterfall descending between cliffs', `${theme}: the alt text stays`);
    assert.equal(quiet.name, 'Open photograph 5: Portrait beside a waterfall descending between cliffs', `${theme}: the link keeps its name`);
    assert.deepEqual(quiet.size, reference, `${theme}: the tile keeps its size, so the wall does not move`);
    assert.equal(quiet.label, 'grid', `${theme}: its plate number and description show quietly`);
    assert.ok(ratio(quiet.labelColour, quiet.ground) >= 4.5, `${theme}: and keep 4.5:1 on the print's ground (${ratio(quiet.labelColour, quiet.ground).toFixed(2)}:1)`);
    await never.page.locator('.photo-layout-switch [data-photo-layout="contact"]').click();
    const sheet = await state(never.page);
    assert.equal(sheet.imgOpacity, '0', `${theme}: the contact sheet shows no broken-image icon either`);
    assert.notEqual(sheet.frame, 'rgba(0, 0, 0, 0)', `${theme}: the frame keeps its ground in the contact sheet`);
    assert.equal(sheet.label, 'grid', `${theme}: with its plate number below`);
    await never.page.locator('.photo-layout-switch [data-photo-layout="gallery"]').click();
    assert.deepEqual(never.errors, [], `${theme}: no page errors on the fallback`);
    await never.context.close();
  }
  console.log('Photo fallback passed: a failed photograph is asked for once more and shows; failing twice, its tile turns quiet with no broken icon, its size, plate number and description, alt text and name kept, in both layouts and themes.');
} finally {
  await browser.close();
}
