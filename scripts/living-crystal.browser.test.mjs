// The living crystal beside Current Focus on Home (2026-12-02; LivingCrystal.astro, src/scripts/living-crystal/):
// - it waits unseen below the window, then assembles edge by edge once it is reached, and rests completely still: no
//   sway, nothing redrawn while the pointer is away (Space and Light, 1440 x 900);
// - at rest it shows the nine edges of three faces and the three hidden ones dashed, with its museum caption;
// - hover parts it on its twin plane into two domains that turn a little apart (every point stays within a tenth of
//   the crystal's size of its resting box) and rejoin within 1.7 s; keyboard focus in Current Focus does the same;
// - under a fine pointer the light follows the pointer; on a touch phone it never does, and a tap parts it;
// - reduced motion and FX off: at rest from the start, and hover only changes one domain's tone (data-twin "tone");
// - without JavaScript the resting drawing shows as written at build time.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });

async function open(options = {}, theme = 'space', fx = '1') {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
  await context.addInitScript(([t, f]) => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); localStorage.setItem('mads-theme', t); localStorage.setItem('madsAmbientFxEnabled', f); } catch {} }, [theme, fx]);
  const page = await context.newPage();
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${base}/index.html`, { waitUntil: 'load' });
  await page.waitForTimeout(600);
  return { context, page, errors };
}
const state = page => page.evaluate(() => { const f = document.querySelector('[data-living-crystal]'); return { crystal: f.dataset.crystal, twin: f.dataset.twin ?? null }; });
// The drawn edges (the fourth group of the live drawing), the hidden ones, and every line's geometry and paint.
const drawing = page => page.evaluate(() => {
  const live = document.querySelector('.living-crystal__live');
  if (!live) return null;
  const groups = live.querySelectorAll(':scope > g'), read = l => ['x1', 'y1', 'x2', 'y2'].map(a => +l.getAttribute(a) || 0);
  const shown = [...groups[3].querySelectorAll('line')].filter(l => +l.getAttribute('opacity') > .5);
  const hidden = [...groups[2].querySelectorAll('line')].filter(l => +l.getAttribute('opacity') > .2);
  return {
    edges: shown.length, hidden: hidden.length,
    geometry: shown.map(read).map(r => r.map(v => v.toFixed(1)).join(',')).sort(),
    paint: [...groups[3].querySelectorAll('line')].map(l => `${l.getAttribute('stroke')}|${l.getAttribute('opacity')}`),
    points: shown.flatMap(l => { const [a, b, c, d] = read(l); return [[a, b], [c, d]]; }),
    axis: +(groups[4].querySelector(':scope > line[stroke-dasharray]')?.getAttribute('opacity') || 0)
  };
});
const bounds = points => { const xs = points.map(p => p[0]), ys = points.map(p => p[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
const reach = page => page.evaluate(() => document.querySelector('[data-living-crystal]').scrollIntoView({ block: 'center', behavior: 'instant' }));
const svgCentre = async page => { const box = await page.locator('[data-living-crystal] svg').boundingBox(); return [box.x + box.width / 2, box.y + box.height / 2]; };

try {
  for (const theme of ['space', 'light']) {
    const { context, page, errors } = await open({}, theme);
    assert.match(await page.locator('[data-living-crystal] figcaption').innerText(), /Illustration · not a measurement/i, `${theme}: the caption says it is an illustration`);
    assert.equal(await page.locator('.living-crystal__still').count(), 0, `${theme}: the script took over the build-time drawing`);
    assert.deepEqual(await state(page), { crystal: 'waiting', twin: null }, `${theme}: below the window it waits`);
    assert.equal((await drawing(page)).edges, 0, `${theme}: and nothing is drawn yet`);

    await page.mouse.move(20, 450);
    await reach(page);
    await page.waitForFunction(() => document.querySelector('[data-living-crystal]').dataset.crystal === 'assembling', null, { timeout: 3000 });
    await page.waitForTimeout(900);
    const midway = await drawing(page);
    assert.ok(midway.edges < 9, `${theme}: it assembles edge by edge (${midway.edges} of 9 edges drawn after 0.9 s)`);
    await page.waitForFunction(() => document.querySelector('[data-living-crystal]').dataset.crystal === 'rest', null, { timeout: 4000 });
    const rest = await drawing(page);
    assert.equal(rest.edges, 9, `${theme}: at rest it shows the nine edges of three faces`);
    assert.equal(rest.hidden, 3, `${theme}: and the three hidden edges, dashed`);
    await page.waitForTimeout(900);
    const later = await drawing(page);
    assert.deepEqual([later.geometry, later.paint], [rest.geometry, rest.paint], `${theme}: then it rests completely still`);

    // Hover: the domains part a little, then rejoin.
    const [cx, cy] = await svgCentre(page);
    await page.mouse.move(cx, cy, { steps: 4 });
    await page.waitForTimeout(80);
    assert.equal((await state(page)).twin, 'open', `${theme}: hover parts it on its twin plane`);
    await page.waitForTimeout(470);
    const parted = await drawing(page), box = bounds(rest.points), span = Math.max(box.x1 - box.x0, box.y1 - box.y0) * .1;
    assert.ok(parted.edges > 12 && parted.axis > .5, `${theme}: two domains are drawn and the twin axis shows (${parted.edges} edges, axis ${parted.axis})`);
    const out = bounds(parted.points);
    assert.ok(out.x0 >= box.x0 - span && out.x1 <= box.x1 + span && out.y0 >= box.y0 - span && out.y1 <= box.y1 + span, `${theme}: the domains turn only a little apart`);
    await page.waitForTimeout(1300);
    assert.equal((await state(page)).twin, null, `${theme}: and rejoin`);
    assert.deepEqual((await drawing(page)).geometry, rest.geometry, `${theme}: into the resting crystal`);

    // The light follows a fine pointer.
    await page.mouse.move(cx - 500, cy - 300, { steps: 3 }); await page.waitForTimeout(700);
    const left = (await drawing(page)).paint;
    await page.mouse.move(cx + 500, cy + 300, { steps: 3 }); await page.waitForTimeout(700);
    assert.notDeepEqual((await drawing(page)).paint, left, `${theme}: the light on the edges follows the pointer`);

    // Keyboard focus inside Current Focus parts it too: Tab from the laboratory emblem, the last control before the
    // section, reaches its link to Research (its one focusable element since the title disclosure left, 2026-12-08).
    await page.locator('.affiliation-emblem').focus();
    await page.waitForTimeout(1800);
    await page.keyboard.press('Tab');
    await page.waitForTimeout(80);
    assert.ok(await page.locator('.current-focus-section .focus-next a').evaluate(el => el === document.activeElement), `${theme}: Tab reaches the link to Research`);
    assert.equal((await state(page)).twin, 'open', `${theme}: keyboard focus in Current Focus parts it`);
    assert.deepEqual(errors, [], `${theme}: page errors`);
    await context.close();
  }

  // A touch phone: no pointer light; a tap parts it; the figure stays inside the window.
  {
    const { context, page, errors } = await open({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await reach(page);
    await page.waitForFunction(() => document.querySelector('[data-living-crystal]').dataset.crystal === 'rest', null, { timeout: 6000 });
    const fits = await page.evaluate(() => ({ right: document.querySelector('[data-living-crystal]').getBoundingClientRect().right, width: innerWidth, scroll: document.documentElement.scrollWidth }));
    assert.ok(fits.right <= fits.width && fits.scroll <= fits.width, `phone: the figure fits the window (${JSON.stringify(fits)})`);
    const before = (await drawing(page)).paint;
    const [cx, cy] = await svgCentre(page);
    await page.mouse.move(cx - 150, cy - 200); await page.mouse.move(cx + 150, cy + 200);
    await page.waitForTimeout(500);
    assert.deepEqual((await drawing(page)).paint, before, 'phone: no pointer light on touch');
    await page.tap('[data-living-crystal] svg');
    await page.waitForTimeout(80);
    assert.equal((await state(page)).twin, 'open', 'phone: a tap parts it');
    assert.deepEqual(errors, [], 'phone: page errors');
    await context.close();
  }

  // Reduced motion and FX off: at rest at once, hover changes only one domain's tone, nothing moves.
  for (const [label, options, fx] of [['reduced motion', { reducedMotion: 'reduce' }, '1'], ['FX off', {}, '0']]) {
    const { context, page, errors } = await open(options, 'space', fx);
    assert.equal((await state(page)).crystal, 'rest', `${label}: at rest from the start, without an entrance`);
    await reach(page);
    await page.waitForTimeout(300);
    const rest = await drawing(page);
    assert.equal(rest.edges, 9, `${label}: the resting crystal`);
    const [cx, cy] = await svgCentre(page);
    await page.mouse.move(cx, cy);
    await page.waitForTimeout(120);
    assert.equal((await state(page)).twin, 'tone', `${label}: hover changes one domain's tone`);
    const toned = await drawing(page);
    assert.equal(toned.axis, 0, `${label}: the domains never part`);
    await page.waitForTimeout(400);
    assert.deepEqual((await drawing(page)).paint, toned.paint, `${label}: and nothing moves while it shows`);
    await page.mouse.move(cx - 400, cy - 300);
    await page.waitForTimeout(120);
    assert.equal((await state(page)).twin, null, `${label}: the tone returns as the pointer leaves`);
    assert.deepEqual((await drawing(page)).geometry, rest.geometry, `${label}: to the resting drawing`);
    assert.deepEqual(errors, [], `${label}: page errors`);
    await context.close();
  }

  // Without JavaScript: the resting drawing written at build time.
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(`${base}/index.html`, { waitUntil: 'load' });
    const still = await page.evaluate(() => { const g = document.querySelector('.living-crystal__still'); return { lines: g.querySelectorAll('.living-crystal__edge').length, hidden: g.querySelectorAll('.living-crystal__hidden').length, opacity: getComputedStyle(g).opacity }; });
    assert.deepEqual(still, { lines: 9, hidden: 3, opacity: '1' }, 'without a script the resting drawing shows');
    await context.close();
  }
  console.log('living-crystal: assembles once when reached and rests still; parts on hover, a tap or keyboard focus; light follows a fine pointer only; quiet states and no-script show it at rest');
} finally {
  await browser.close();
}
