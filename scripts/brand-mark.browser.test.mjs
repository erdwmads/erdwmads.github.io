// The brand's mark (owner, 2026-12-02 and 2026-12-03; "Brand Mark And Favicon" in docs/ui-invariants.md,
// public/assets/js/brand-mark.js, src/styles/folio/components/brand-mark.css, src/data/brand-signature.ts):
// - at rest, in both themes and all three header layouts, the name is drawn (two SVGs in the name's colour, the I and
//   "Mads Lieu", on the text's baseline) and named "I. Mads Lieu", and its full stop is a gold rhombic grain (4 : 3, a
//   light upper facet over a darker lower one in the accent's hue) between the I's foot and the M; no cross, no comet,
//   no mask and no running animation; phones show no tagline in the bar;
// - the entrance plays once a session on the first page: from the first frame the name is unwritten and the grain
//   waits off its place; the strokes are written one after another in the drawing's order, then the grain flies in on
//   an arc over the name from beyond its end with a tail of a few striae and two specks and lands on its place, the
//   name whole and unmasked throughout the flight; a soft navigation and a reload of the session never replay it;
// - on Home it waits until the entrance dialog has closed; wider than 760 px (2026-12-10) the grain comes out of the
//   head of Comet McNaught in the opening, curls out to the right of the head and turns only counterclockwise
//   (2026-12-11), spinning the same way, across the sky and in over the name onto the stop (Space with one header row,
//   Light with two); with the sheet over the head it takes the short arc;
// - reduced motion and FX off: no write-on, no flight and no sweep, the name and the grain rest from the first frame;
// - hover and keyboard focus sweep a band of at least 40 % brightness across the name once, left to right, with the
//   cross turning; a touch tap only navigates;
// - forced colours show the plain period; the SVG, 32 px PNG and touch icons are linked and well formed.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const ARRIVAL = 'mads-cosmic-arrival-v1', LANDED = 'mads-brand-landed-v1';

// Runs in the page before any script: the classes and the grain's opacity in the first frame that has the brand.
function recordFirstFrame() {
  new MutationObserver((records, observer) => {
    const grain = document.querySelector('.brand__grain');
    if (!grain) return;
    observer.disconnect();
    requestAnimationFrame(() => { window.__firstFrame = { classes: document.documentElement.className, opacity: getComputedStyle(grain, '::before').opacity, ink: [...document.querySelectorAll('.brand__ink')].map((svg) => getComputedStyle(svg).opacity).join() }; });
  }).observe(document, { childList: true, subtree: true });
  window.__comets = 0;
  window.__sweeps = 0;
  // The write-on, frame by frame from the first frame with the strokes: each stroke's drawn share (0 hidden, 1 whole).
  window.__writing = [];
  const drawn = (path) => {
    const style = getComputedStyle(path), svg = getComputedStyle(path.ownerSVGElement);
    if (style.opacity === '0' || svg.opacity === '0') return 0;
    const offset = parseFloat(style.strokeDashoffset) || 0;
    return style.strokeDasharray === 'none' ? 1 : Math.max(0, Math.min(1, 1 - offset));
  };
  const watchWriting = () => {
    const paths = [...document.querySelectorAll('.brand__ink path')];
    if (paths.length) window.__writing.push({ t: performance.now(), shares: paths.map(drawn) });
    if (window.__writing.length < 600 && !(window.__writing.length > 2 && window.__writing.at(-1).shares.every((share) => share === 1) && !/brand-(landing|unwritten)/.test(document.documentElement.className))) requestAnimationFrame(watchWriting);
  };
  requestAnimationFrame(watchWriting);
  new MutationObserver(() => {
    const comet = document.querySelector('.brand__comet');
    if (comet && !window.__flight) sampleFlight();
    if (comet) window.__comets += 1;
    if (document.querySelector('.brand.is-sweeping')) window.__sweeps += 1;
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  // From the comet's first frame to its removal: the head's centre, the name's state, then the grain's resting place.
  function sampleFlight() {
    const strong = document.querySelector('.brand > strong'), range = document.createRange();
    range.selectNodeContents(strong);
    const text = range.getBoundingClientRect();
    const svg = document.querySelector('.brand__comet svg');
    // The flight's own keyframes, evenly timed, as the script wrote them (free of the test's frame timing): the grain's
    // place from its resting centre, its spin and the tail's heading.
    const keyed = (element, pattern) => (element.getAnimations()[0]?.effect.getKeyframes() || []).map((frame) => (frame.transform.match(pattern) || []).slice(1).map(Number));
    const flight = window.__flight = { samples: [], rest: null, done: false, text: { top: text.top, right: text.right, left: text.left, height: text.height },
      tail: { strokes: svg.querySelectorAll('path[stroke-width]').length, specks: svg.querySelectorAll('circle').length },
      path: keyed(document.querySelector('.brand__comet'), /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/),
      spin: keyed(document.querySelector('.brand__comet-head'), /rotate\((-?[\d.]+)deg\)/).map(([angle]) => angle),
      headings: keyed(svg, /rotate\((-?[\d.]+)deg\)/).map(([angle]) => angle) };
    const tick = () => {
      const comet = document.querySelector('.brand__comet'), head = comet?.querySelector('.brand__comet-head'), style = getComputedStyle(strong);
      if (head) { const box = head.getBoundingClientRect(), paths = [...strong.querySelectorAll('.brand__ink path')]; flight.samples.push({ x: box.x + box.width / 2, y: box.y + box.height / 2, head: Number(getComputedStyle(head).opacity), opacity: style.opacity, mask: style.maskImage, whole: paths.every((path) => getComputedStyle(path).opacity === '1' && !(parseFloat(getComputedStyle(path).strokeDashoffset) > .001)) }); }
      else if (comet && !flight.rest) { const box = comet.getBoundingClientRect(); flight.rest = { x: box.x + box.width / 2, y: box.y + box.height / 2, waiting: document.documentElement.classList.contains('brand-waiting'), grain: getComputedStyle(document.querySelector('.brand__grain'), '::before').opacity }; }
      if (!comet) { flight.done = true; return; }
      requestAnimationFrame(tick);
    };
    tick();
  }
}

async function context(options = {}, storage = {}) {
  const { theme, ...rest } = options;
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...rest });
  await ctx.addInitScript(({ storage, theme }) => {
    for (const [key, value] of Object.entries(storage)) sessionStorage.setItem(key, value);
    if (theme) localStorage.setItem('mads-theme', theme);
  }, { storage, theme });
  await ctx.addInitScript(recordFirstFrame);
  return ctx;
}

// Runs in the page: the mark at rest.
function readRest() {
  const brand = document.querySelector('.brand'), strong = brand.querySelector('strong'), grain = brand.querySelector('.brand__grain');
  const before = getComputedStyle(grain, '::before'), after = getComputedStyle(grain, '::after');
  const token = (name) => { const probe = document.createElement('i'); probe.style.color = `var(${name})`; document.body.append(probe); const value = getComputedStyle(probe).color; probe.remove(); return value; };
  // The grain's rhomb (::before: .24 em wide from 50% - .1 em) between the I's foot stroke and the start of "Mads", whose
  // strokes are drawn 1.5 px wide (half a pen either side of their geometry).
  const inks = [...strong.querySelectorAll('.brand__ink')], [initialInk, nameInk] = inks;
  const f = parseFloat(getComputedStyle(strong).fontSize), half = 1.5 / 23 * f / 2;
  const foot = initialInk.querySelectorAll('path')[1].getBoundingClientRect(), m = nameInk.querySelector('path').getBoundingClientRect();
  const dot = grain.getBoundingClientRect(), centre = dot.left + dot.width / 2 + .02 * f;
  const baseline = inks.map((svg) => svg.getBoundingClientRect().bottom);
  const probe = document.createElement('span');
  probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  strong.append(probe);
  const textBaseline = probe.getBoundingClientRect().bottom;
  probe.remove();
  const inBrand = document.getAnimations().filter((animation) => { const target = animation.effect?.target; return target && brand.contains(target); });
  return {
    label: strong.getAttribute('aria-label'), role: strong.getAttribute('role'), stop: grain.textContent, inks: inks.length,
    strokes: inks.map((svg) => svg.querySelectorAll('path').length), inkColour: inks.map((svg) => getComputedStyle(svg).stroke),
    baselines: baseline.map((value) => Math.abs(value - textBaseline)), colour: getComputedStyle(grain).color, nameColour: getComputedStyle(strong).color, fill: getComputedStyle(grain).webkitTextFillColor,
    before: { content: before.content, opacity: before.opacity, clip: before.clipPath, image: before.backgroundImage, width: parseFloat(before.width), height: parseFloat(before.height), transform: before.transform, display: before.display },
    cross: after.opacity, mask: getComputedStyle(strong).maskImage, comets: document.querySelectorAll('.brand__comet').length, animations: inBrand.length,
    tokens: { hi: token('--obs-grain-hi'), lo: token('--obs-grain-lo'), accent: token('--obs-accent') },
    between: centre - .142 * f > foot.right + half - .5 && centre + .142 * f < m.left + half + 1, tagline: Boolean(brand.querySelector('strong + span').getClientRects().length),
    classes: document.documentElement.className
  };
}

const rgb = (value) => value.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
const hue = ([r, g, b]) => { const max = Math.max(r, g, b), min = Math.min(r, g, b); if (max === min) return 0; const d = max - min; const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

try {
  // At rest: three header layouts, both themes.
  for (const width of [1440, 1024, 390]) {
    for (const theme of ['space', 'light']) {
      const where = `${width} ${theme}`;
      const ctx = await context({ viewport: { width, height: 800 }, reducedMotion: 'reduce', theme }, { [ARRIVAL]: 'done', [LANDED]: 'done' });
      const page = await ctx.newPage();
      await page.goto(`${base}/research.html`, { waitUntil: 'networkidle' });
      const rest = await page.evaluate(readRest);
      assert.equal(rest.role, 'img', `${where}: the drawn name is an image`);
      assert.equal(rest.label, 'I. Mads Lieu', `${where}: named "I. Mads Lieu", full stop included`);
      assert.deepEqual([rest.inks, rest.strokes], [2, [2, 3]], `${where}: the I (its stroke and foot) and "Mads Lieu" (Mads, Lieu, the i's dot) are drawn`);
      assert.ok(rest.inkColour.every((colour) => colour === rest.nameColour), `${where}: drawn in the name's colour: ${rest.inkColour}`);
      assert.ok(rest.baselines.every((gap) => gap < 1), `${where}: both drawings stand on the text's baseline (${rest.baselines})`);
      assert.equal(rest.stop, '.', `${where}: the grain's span holds the period`);
      assert.equal(rest.fill, 'rgba(0, 0, 0, 0)', `${where}: the period's glyph is not painted under the grain`);
      assert.equal(rest.colour, rest.nameColour, `${where}: the period keeps the name's colour (contrast, selection, forced colours)`);
      // The browser's own accessible name (Playwright's model puts a space where the grain's positioned layers sit,
      // as it does for any block-level pseudo-element, so the guards compare like with like; assistive technology
      // reads the browser's).
      const cdp = await ctx.newCDPSession(page);
      const { nodes } = await cdp.send('Accessibility.getFullAXTree');
      const names = nodes.filter((node) => node.role?.value === 'link' && /Mads/.test(node.name?.value || '')).map((node) => node.name.value.replace(/\s+/g, ' ').trim());
      assert.deepEqual(names.map((name) => name.replace(' , home', ', home')), [width > 760 ? 'I. Mads Lieu Astromineralogy · Planetology · Meteoritics, home' : 'I. Mads Lieu, home', '© 2026 I. Mads Lieu · Home'], `${where}: the signature and footer link home with distinct names: ${names}`);
      assert.equal(rest.before.opacity, '1', `${where}: the grain rests on its place`);
      assert.match(rest.before.clip, /polygon\(50% 0(px|%)?, 100% 50%, 50% 100%, 0(px|%)? 50%\)/, `${where}: the grain is a rhomb`);
      assert.ok(Math.abs(rest.before.width / rest.before.height - 4 / 3) < .06, `${where}: 4 : 3 across its diagonals, a rhomb rather than a dash (${rest.before.width} x ${rest.before.height})`);
      assert.ok(rest.before.image.includes(rest.tokens.hi) && rest.before.image.includes(rest.tokens.lo), `${where}: the grain's facets take the grain tokens: ${rest.before.image}`);
      for (const facet of ['hi', 'lo']) assert.ok(Math.abs(hue(rgb(rest.tokens[facet])) - hue(rgb(rest.tokens.accent))) < 6, `${where}: the ${facet} facet keeps the accent's hue`);
      assert.ok(luminance(rgb(rest.tokens.hi)) > luminance(rgb(rest.tokens.lo)) + 40, `${where}: a light upper facet over a darker lower one`);
      assert.notEqual(rest.before.transform, 'none', `${where}: the grain is turned as a crystal`);
      assert.ok(rest.between, `${where}: the grain sits between the I's foot and the M, touching neither`);
      assert.equal(rest.cross, '0', `${where}: no cross at rest`);
      assert.equal(rest.mask, 'none', `${where}: no mask at rest`);
      assert.equal(rest.comets, 0, `${where}: no comet at rest`);
      assert.equal(rest.animations, 0, `${where}: nothing in the brand animates at rest`);
      assert.doesNotMatch(rest.classes, /brand-(landing|waiting)/, `${where}: the entrance has played`);
      assert.equal(rest.tagline, width > 760, `${where}: the tagline stands under the name above 760 px only`);
      if (width <= 760) {
        assert.equal(await page.locator('.header-actions__tagline').isVisible(), false, `${where}: the sheet's tagline waits in the closed sheet`);
        await page.locator('[data-nav-toggle]').click();
        assert.equal(await page.locator('.header-actions__tagline').isVisible(), true, `${where}: the open sheet carries the tagline`);
      }
      await ctx.close();
    }
  }
  console.log('PASS rest: the drawn name on the baseline and the grain as its full stop at three layouts in both themes, nothing animating');

  // The entrance: once, on the first page, from the first frame to the landing.
  {
    const ctx = await context({ reducedMotion: 'no-preference' }, { [ARRIVAL]: 'done' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${base}/research.html`);
    await page.waitForFunction(() => window.__firstFrame);
    const first = await page.evaluate(() => window.__firstFrame);
    assert.match(first.classes, /\bbrand-(landing|waiting)\b/, 'the grain waits from the first frame');
    assert.equal(first.opacity, '0', 'the grain is not on its place before it lands');
    assert.equal(first.ink, '0,0', 'the name is unwritten in the first frame');
    await page.waitForFunction(() => window.__flight?.done, null, { timeout: 8000 });
    const flight = await page.evaluate(() => window.__flight);
    const writing = await page.evaluate(() => window.__writing);
    const begun = writing[0].shares.map((_, i) => writing.findIndex((frame) => frame.shares[i] > 0));
    const whole = writing[0].shares.map((_, i) => writing.findIndex((frame) => frame.shares[i] === 1));
    assert.ok(begun.every((frame) => frame > 0) && whole.every((frame) => frame > 0), `every stroke is written during the entrance (${begun} / ${whole})`);
    assert.ok(begun.every((frame, i) => i === 0 || frame >= whole[i - 1]), `the strokes are written one after another in the drawing's order (${begun} / ${whole})`);
    assert.ok(writing.some((frame) => frame.shares.some((share) => share > .1 && share < .9)), 'a stroke is seen part-written, from its start');
    assert.ok(writing.at(-1).t - writing[0].t > 900, 'the writing takes its time (about a second and a half)');
    assert.ok(flight.samples.length >= 10, `the flight is drawn over many frames (${flight.samples.length})`);
    const [start, end] = [flight.samples[0], flight.samples.at(-1)];
    assert.ok(start.x > flight.text.right - flight.text.height * .3, `it comes from beyond the end of the name (${start.x} vs ${flight.text.right})`);
    assert.ok(Math.min(...flight.samples.map((sample) => sample.y)) < flight.text.top, 'it arcs over the name');
    assert.ok(flight.rest && Math.hypot(end.x - flight.rest.x, end.y - flight.rest.y) < 1.5, `it lands on the full stop's place (${JSON.stringify([end, flight.rest])})`);
    assert.equal(flight.rest.waiting, false, 'the grain is back on its place when the comet lands');
    assert.equal(flight.rest.grain, '1', 'the resting grain shows from the landing');
    assert.ok(flight.samples.every((sample) => sample.opacity === '1' && sample.mask === 'none'), 'the name is never faded or masked during the flight');
    assert.ok(flight.samples.filter((sample) => sample.head > .02).every((sample) => sample.whole), 'the grain shows only once the name is written whole');
    assert.deepEqual(flight.tail, { strokes: 4, specks: 2 }, 'a bright trail, three striae and two specks');
    assert.ok(flight.headings.length > 10 && flight.headings.slice(1).every((angle, i) => Math.abs(angle - flight.headings[i]) < 60), 'the tail never spins round between two frames (at the crest, heading due west)');
    assert.equal(await page.evaluate((key) => sessionStorage.getItem(key), LANDED), 'done');
    const after = await page.evaluate(readRest);
    assert.equal(after.comets, 0, 'the comet is gone after the landing');
    assert.equal(after.animations, 0, 'nothing animates after the landing');
    assert.doesNotMatch(after.classes, /brand-(landing|waiting)/);
    // A soft navigation and a reload in the same session never replay it.
    await page.evaluate(() => { window.__comets = 0; });
    await page.locator('.site-header a[href="cv.html"]').click();
    await page.waitForURL('**/cv.html');
    await page.waitForTimeout(1500);
    assert.equal(await page.evaluate(() => window.__comets), 0, 'no flight after a soft navigation');
    await page.reload();
    await page.waitForFunction(() => window.__firstFrame);
    assert.doesNotMatch((await page.evaluate(() => window.__firstFrame)).classes, /brand-(landing|waiting)/, 'a reload of the session shows the grain at rest from the first frame');
    await page.waitForTimeout(1500);
    assert.equal(await page.evaluate(() => window.__comets), 0, 'no flight after a reload of the session');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  console.log('PASS entrance: unwritten and waiting from the first frame, the strokes written in order, then the grain arcs over the name with its tail and lands; never replays');

  // Home: the flight waits for the entrance dialog to close.
  {
    const ctx = await context({ reducedMotion: 'no-preference' });
    const page = await ctx.newPage();
    await page.goto(`${base}/index.html`);
    await page.waitForFunction(() => document.documentElement.classList.contains('cosmic-arrival-active'));
    await page.waitForTimeout(900);
    assert.equal(await page.evaluate(() => window.__comets), 0, 'no flight while the entrance dialog is open');
    assert.match(await page.evaluate(() => document.documentElement.className), /\bbrand-(landing|waiting)\b/, 'the grain waits under the dialog');
    assert.equal(await page.locator('.brand__ink').first().evaluate((svg) => getComputedStyle(svg).opacity), '0', 'the name waits unwritten under the dialog');
    await page.locator('#arrival-skip').click();
    await page.waitForFunction(() => !document.documentElement.classList.contains('cosmic-arrival-active'));
    // The name is written (about 1.5 s), then the grain leaves the comet once the print shows (Light develops it after
    // the dialog, up to 2.4 s more) and flies for 2.3 s.
    await page.waitForSelector('.brand__comet', { state: 'attached', timeout: 8000 });
    await page.waitForFunction(() => !document.querySelector('.brand__comet') && !/brand-(landing|waiting|unwritten)/.test(document.documentElement.className), null, { timeout: 8000 });
    await ctx.close();
  }
  console.log('PASS Home: the flight starts once the entrance dialog has closed');

  // Home, wider than 760 px (owner, 2026-12-10): the grain comes out of Comet McNaught. The head is the sky's transform
  // origin (pages/home-opening.css), where the print puts it.
  const cometHead = () => {
    const sky = document.querySelector('.home-opening__sky'), style = getComputedStyle(sky), box = sky.getBoundingClientRect();
    const [x, y] = style.transformOrigin.split(' ').map(parseFloat), scale = box.width / sky.offsetWidth;
    return { x: box.left + scale * x, y: box.top + scale * y };
  };
  for (const [theme, width, height] of [['space', 1440, 900], ['light', 1024, 768]]) {
    const where = `${width} ${theme}`;
    const ctx = await context({ viewport: { width, height }, reducedMotion: 'no-preference', theme }, { [ARRIVAL]: 'done' });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(`${base}/index.html`);
    await page.waitForFunction(() => window.__flight?.done, null, { timeout: 12000 });
    const [flight, head] = [await page.evaluate(() => window.__flight), await page.evaluate(cometHead)];
    const shown = flight.samples.filter((sample) => sample.head > .02), [start, end] = [shown[0], flight.samples.at(-1)];
    assert.ok(Math.hypot(start.x - head.x, start.y - head.y) < 4, `${where}: the grain appears at the comet's head (${start.x}, ${start.y} vs ${head.x}, ${head.y})`);
    // Counterclockwise all the way (owner, 2026-12-11), as the tail curls into the head, read from the flight's own
    // keyframes: first a curl out to the right of the head that stays above the horizon, then only left turns (taken
    // between points 6 px apart along the path, where a right turn of more than 2 degrees would show), some 265 degrees
    // in all; the grain spins counterclockwise, and the tail turns with the flight without spinning round.
    const path = flight.path.map(([x, y]) => ({ x, y })), [from] = path, h = flight.text.height;
    assert.ok(path.length > 60 && Math.hypot(from.x + flight.rest.x - start.x, from.y + flight.rest.y - start.y) < 4, `${where}: the keyframes start at the comet's head`);
    const curl = path.filter((point) => point.y > from.y - 4 * h);
    assert.ok(Math.max(...curl.map((point) => point.x)) > from.x + 2 * h && Math.max(...path.map((point) => point.y)) < from.y + 4, `${where}: it curls out to the right of the head, above the horizon`);
    const spaced = path.reduce((kept, point) => (!kept.length || Math.hypot(point.x - kept.at(-1).x, point.y - kept.at(-1).y) >= 6 ? [...kept, point] : kept), []);
    const bends = spaced.slice(2).map((c, i) => { const [a, b] = [spaced[i], spaced[i + 1]]; return Math.atan2((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x), (b.x - a.x) * (c.x - b.x) + (b.y - a.y) * (c.y - b.y)) * 180 / Math.PI; });
    assert.ok(bends.every((bend) => bend < 2), `${where}: it never turns clockwise (${Math.max(...bends).toFixed(2)} degrees)`);
    assert.ok(bends.reduce((sum, bend) => sum + bend, 0) < -200, `${where}: it turns counterclockwise through most of a turn (${bends.reduce((sum, bend) => sum + bend, 0).toFixed(0)} degrees)`);
    assert.ok(flight.spin.slice(1).every((angle, i) => angle <= flight.spin[i]) && flight.spin.at(-1) - flight.spin[0] < -200, `${where}: the grain spins counterclockwise`);
    assert.ok(flight.headings.slice(1).every((angle, i) => angle <= flight.headings[i] + .5 && flight.headings[i] - angle < 60), `${where}: the tail turns counterclockwise with the flight, never spinning round`);
    assert.ok(flight.samples.slice(Math.floor(flight.samples.length / 2)).some((sample) => sample.x > flight.text.right - flight.text.height * .3 && sample.y < flight.rest.y), `${where}: it comes in from beyond the end of the name, above the stop`);
    assert.ok(Math.min(...flight.samples.map((sample) => sample.y)) < flight.text.top, `${where}: it arcs over the name`);
    assert.ok(Math.hypot(end.x - flight.rest.x, end.y - flight.rest.y) < 1.5, `${where}: it lands on the full stop's place (${JSON.stringify([end, flight.rest])})`);
    assert.equal(flight.rest.waiting, false, `${where}: the grain is back on its place when the comet lands`);
    assert.equal(flight.rest.grain, '1', `${where}: the resting grain shows from the landing`);
    assert.ok(shown.every((sample) => sample.whole), `${where}: the grain shows only once the name is written whole`);
    assert.ok(flight.samples.every((sample) => sample.opacity === '1' && sample.mask === 'none'), `${where}: the name is never faded or masked during the flight`);
    assert.deepEqual(flight.tail, { strokes: 4, specks: 2 }, `${where}: the same tail, a bright trail, three striae and two specks`);
    const after = await page.evaluate(readRest);
    assert.deepEqual([after.comets, after.animations], [0, 0], `${where}: the comet is gone and nothing in the brand animates after the landing`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  // Scrolled half an opening before the grain sets off: the sky still shows, but the sheet rising from the opening's
  // foot lies over the comet's head, so the short arc from beyond the end of the name.
  {
    const ctx = await context({ reducedMotion: 'no-preference' }, { [ARRIVAL]: 'done' });
    const page = await ctx.newPage();
    await page.goto(`${base}/index.html`);
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.home-opening').getBoundingClientRect().height / 2));
    await page.waitForFunction(() => window.__flight?.done, null, { timeout: 12000 });
    const flight = await page.evaluate(() => window.__flight), start = flight.samples.find((sample) => sample.head > .02);
    assert.ok(start.x > flight.text.right - flight.text.height * .3 && start.y < flight.rest.y, `the sheet over the head: the short arc from beyond the end of the name (${start.x}, ${start.y})`);
    await ctx.close();
  }
  console.log('PASS Home comet: wider than 760 px the grain leaves the comet\'s head, curls and turns only counterclockwise across the sky and in over the name onto the stop; with the sheet over the head, the short arc');

  // Reduced motion and FX off: the grain rests from the first frame, no flight, no sweep.
  for (const [label, options, fx] of [['reduced motion', { reducedMotion: 'reduce' }, null], ['FX off', { reducedMotion: 'no-preference' }, '0']]) {
    const ctx = await context(options, { [ARRIVAL]: 'done' });
    if (fx) await ctx.addInitScript((fx) => localStorage.setItem('madsAmbientFxEnabled', fx), fx);
    const page = await ctx.newPage();
    await page.goto(`${base}/research.html`);
    await page.waitForFunction(() => window.__firstFrame);
    const first = await page.evaluate(() => window.__firstFrame);
    assert.doesNotMatch(first.classes, /brand-(landing|waiting|unwritten)/, `${label}: no waiting state`);
    assert.equal(first.opacity, '1', `${label}: the grain rests from the first frame`);
    assert.equal(first.ink, '1,1', `${label}: the name is drawn from the first frame`);
    await page.waitForTimeout(1500);
    await page.hover('.brand > strong');
    await page.waitForTimeout(300);
    assert.deepEqual(await page.evaluate(() => [window.__comets, window.__sweeps]), [0, 0], `${label}: no flight and no sweep`);
    await ctx.close();
  }
  console.log('PASS quiet: reduced motion and FX off rest the grain without flight or sweep');

  // The extinction sweep: hover and keyboard focus, both themes; a touch tap only navigates.
  for (const theme of ['space', 'light']) {
    const ctx = await context({ reducedMotion: 'no-preference', theme }, { [ARRIVAL]: 'done', [LANDED]: 'done' });
    const page = await ctx.newPage();
    await page.goto(`${base}/research.html`, { waitUntil: 'networkidle' });
    const colour = await page.locator('.brand > strong').evaluate((element) => getComputedStyle(element).color);
    await page.hover('.brand > strong');
    const sweep = await page.evaluate(() => new Promise((resolve) => {
      const strong = document.querySelector('.brand > strong'), grain = document.querySelector('.brand__grain'), samples = [];
      const started = performance.now();
      const tick = () => {
        const style = getComputedStyle(strong);
        samples.push({ sweeping: document.querySelector('.brand').classList.contains('is-sweeping'), mask: style.maskImage, position: parseFloat(style.maskPosition), colour: style.color, cross: Number(getComputedStyle(grain, '::after').opacity) });
        if (performance.now() - started > 2600) resolve(samples); else requestAnimationFrame(tick);
      };
      tick();
    }));
    const live = sweep.filter((sample) => sample.sweeping);
    assert.ok(live.length > 10, `${theme}: hovering sweeps the name`);
    const alphas = (live[0].mask.match(/rgba\(0, 0, 0, ([\d.]+)\)/g) || []).map((value) => Number(value.match(/([\d.]+)\)$/)[1]));
    assert.ok(alphas.length && Math.min(...alphas) >= .35, `${theme}: the band keeps at least 40 % of the name's brightness (${live[0].mask})`);
    assert.ok(live.every((sample) => sample.colour === colour), `${theme}: one hue: the name's colour never changes`);
    assert.ok(live[0].position > live.at(-1).position + 50, `${theme}: the band crosses left to right (${live[0].position}% to ${live.at(-1).position}%)`);
    assert.ok(Math.max(...live.map((sample) => sample.cross)) > .3, `${theme}: the hairline cross turns over the grain`);
    assert.equal(sweep.at(-1).sweeping, false, `${theme}: the sweep runs once and the name returns to full brightness`);
    assert.equal(sweep.at(-1).mask, 'none');
    // Keyboard focus sweeps too.
    await page.mouse.move(700, 600);
    await page.evaluate(() => { document.activeElement?.blur(); window.__sweeps = 0; });
    await page.keyboard.press('Tab');
    for (let i = 0; i < 4 && !(await page.evaluate(() => document.activeElement?.matches('.brand'))); i++) await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => document.activeElement?.matches('.brand')), `${theme}: the brand takes keyboard focus`);
    await page.waitForTimeout(120);
    assert.ok(await page.evaluate(() => window.__sweeps > 0), `${theme}: keyboard focus sweeps the name`);
    await ctx.close();
  }
  {
    const ctx = await context({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'no-preference' }, { [ARRIVAL]: 'done', [LANDED]: 'done' });
    const page = await ctx.newPage();
    await page.goto(`${base}/research.html`, { waitUntil: 'networkidle' });
    await page.locator('.brand').tap();
    await page.waitForURL('**/index.html');
    assert.equal(await page.evaluate(() => window.__sweeps), 0, 'a tap navigates home without a sweep');
    await ctx.close();
  }
  console.log('PASS sweep: hover and focus, a band of at least 40 %, one hue, left to right, once; a tap only navigates');

  // Forced colours and the icons.
  {
    const ctx = await context({ forcedColors: 'active', reducedMotion: 'reduce' }, { [ARRIVAL]: 'done', [LANDED]: 'done' });
    const page = await ctx.newPage();
    await page.goto(`${base}/research.html`, { waitUntil: 'networkidle' });
    const forced = await page.evaluate(readRest);
    assert.equal(forced.before.display, 'none', 'forced colours draw no grain');
    assert.notEqual(forced.fill, 'rgba(0, 0, 0, 0)', 'forced colours paint the period itself');
    const icons = await page.evaluate(() => [...document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]')].map((link) => ({ rel: link.rel, type: link.type, sizes: link.getAttribute('sizes'), href: link.href })));
    const svgIcon = icons.find((icon) => icon.type === 'image/svg+xml');
    const pngIcon = icons.find((icon) => icon.sizes === '32x32');
    const touchIcon = icons.find((icon) => icon.rel === 'apple-touch-icon');
    assert.ok(svgIcon && pngIcon && touchIcon, `the SVG, 32 px and touch icons are linked: ${JSON.stringify(icons)}`);
    const svg = await page.request.get(svgIcon.href);
    assert.equal(svg.status(), 200);
    const svgText = await svg.text();
    assert.match(svgText, /rotate\(-18 16 16\)/, 'the favicon turns its grain as the header does');
    assert.match(svgText, /prefers-color-scheme:dark/, 'the favicon follows a dark tab strip');
    assert.equal((svgText.match(/class="[hl]"/g) || []).length, 2, 'two facets');
    for (const [icon, size] of [[pngIcon, 32], [touchIcon, 180]]) {
      const body = await (await page.request.get(icon.href)).body();
      assert.equal(body.subarray(1, 4).toString(), 'PNG', `${icon.href} is a PNG`);
      assert.deepEqual([body.readUInt32BE(16), body.readUInt32BE(20)], [size, size], `${icon.href} is ${size} px`);
    }
    const ico = await (await page.request.get(`${base}/favicon.ico`)).body();
    assert.deepEqual([...ico.subarray(0, 4)], [0, 0, 1, 0], '/favicon.ico is an icon file');
    await ctx.close();
  }
  console.log('PASS forced colours show the period; the SVG, 32 px PNG, touch and ICO icons are well formed');
} finally {
  await browser.close();
}
