// The entrance and its hand-over to Home (owner, 2026-11-29: a stutter as the Solar System zooms toward Earth, a
// stutter between the comet and the name after the entrance, and a one-instant change of tone at the hand-over),
// locked by structure rather than by frame timing:
// - html.backdrop-ready lands at load while the entrance is open (observatory-interactions.js), not after an idle wait:
//   preparing the scene leaves no idle time, so the wait ended exactly as the scene's clock started and the Home comet
//   print's decode froze the scene's first frame (since 2026-12-23 that print has its own, earlier start, html[data-home-print]). When the page has loaded before the clock starts, the class is there
//   before it starts. Without the entrance the class still lands after load;
// - the title, the name and the sky labels, whose opacity the scene writes every frame, are compositor layers while the
//   entrance runs (will-change: opacity, components/arrival.css), so a fade never repaints their halo;
// - the dialog has no backdrop of its own (a transparent ::backdrop): with the page's own transitions held at their
//   start, the sky does not change brightness between the last frame of the fade and the first frame after the close
//   (the browser's 10 % black backdrop vanished there: +11 % in pixel values, about +25 % in linear light, at once);
// - every close takes html.cosmic-arrival-active off before the dialog closes (one whole-page restyle in the closing
//   frame instead of two): the module's finish() at the natural end, on Skip and on Escape, the inline opener's Skip
//   while the module is still loading, and its 1.5 s fallback when the module never loads. Each releases the scroll lock.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
const MODULE = '**/_astro/CosmicArrival.astro_astro_type_script_index_0_lang.*.js';

// Injected before any page script: the load time and, in order, the entrance's class, the dialog's open attribute and
// state, and html.backdrop-ready. One batch of records can hold several changes of one attribute (play() closes and
// reopens the dialog in one task), so each record's new value is the next record's old value for the same attribute,
// and the attribute's current value only for the last.
function recorder() {
  const now = () => performance.now();
  const log = window.__handover = { load: null, events: [] };
  addEventListener('load', () => { log.load = now(); }, { once: true });
  const has = (value, name) => (value || '').split(/\s+/).includes(name);
  new MutationObserver(list => {
    const t = now();
    list.forEach((m, i) => {
      const el = m.target, name = m.attributeName;
      const next = list.slice(i + 1).find(r => r.target === el && r.attributeName === name);
      const was = m.oldValue, is = next ? next.oldValue : el.getAttribute(name);
      if (el === document.documentElement) {
        if (!has(was, 'backdrop-ready') && has(is, 'backdrop-ready')) log.events.push({ t, kind: 'backdrop-ready', active: has(is, 'cosmic-arrival-active') });
        if (has(was, 'cosmic-arrival-active') && !has(is, 'cosmic-arrival-active')) log.events.push({ t, kind: 'class-off' });
        if (!has(was, 'cosmic-arrival-active') && has(is, 'cosmic-arrival-active')) log.events.push({ t, kind: 'class-on' });
      } else if (el.id === 'cosmic-arrival' && name === 'open') {
        if (was !== null && is === null) log.events.push({ t, kind: 'closed' });
        if (was === null && is !== null) log.events.push({ t, kind: 'opened' });
      } else if (el.id === 'cosmic-arrival' && name === 'data-state' && is !== was) {
        log.events.push({ t, kind: `state:${is}` });
      }
    });
  }).observe(document, { subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'open', 'data-state'] });
}

// Every close comes after the class came off, and after the last time the dialog opened.
function assertClassOffFirst(events, label) {
  const kinds = events.map(e => e.kind).filter(k => ['opened', 'closed', 'class-on', 'class-off'].includes(k));
  let closes = 0;
  kinds.forEach((kind, i) => {
    if (kind !== 'closed') return;
    closes++;
    const since = kinds.slice(0, i).lastIndexOf('opened');
    assert.ok(kinds.slice(since + 1, i).includes('class-off'), `${label}: the class comes off before the dialog closes (${kinds.join(' > ')})`);
  });
  assert.ok(closes > 0, `${label}: the dialog closed (${kinds.join(' > ')})`);
}

async function open(theme, { width = 1504, height = 846, dpr = 1.5, played = false, clock = false, route, waitUntil = 'load' } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr });
  await context.addInitScript(([t, done]) => { try { localStorage.setItem('mads-theme', t); if (done) sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); } catch {} }, [theme, played]);
  await context.addInitScript(recorder);
  if (route) await context.route(MODULE, route);
  const page = await context.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  if (clock) await page.clock.install();
  await page.goto(`${base}/index.html`, { waitUntil });
  return { context, page, errors };
}

const events = page => page.evaluate(() => window.__handover);
const state = page => page.evaluate(() => document.querySelector('#cosmic-arrival')?.dataset.state);
const lockReleased = page => page.evaluate(() => getComputedStyle(document.documentElement).overflowY === 'scroll' && !document.documentElement.classList.contains('cosmic-arrival-active'));

try {
  const report = [];

  // The whole entrance, played to its end, in both themes.
  for (const theme of ['space', 'light']) {
    const { context, page, errors } = await open(theme);
    await page.waitForFunction(() => Number(document.querySelector('#cosmic-arrival')?.dataset.progress) >= .3, null, { timeout: 20000 });
    const running = await page.evaluate(() => {
      const gate = document.querySelector('#cosmic-arrival');
      return {
        layers: Object.fromEntries(['.arrival-signature', '.arrival-name', '.celestial-labels'].map(s => [s, document.querySelector(s) ? getComputedStyle(document.querySelector(s)).willChange : 'missing'])),
        backdrop: getComputedStyle(gate, '::backdrop').backgroundColor
      };
    });
    for (const [selector, value] of Object.entries(running.layers)) assert.equal(value, 'opacity', `${theme}: ${selector} is a compositor layer while the entrance runs`);
    assert.equal(running.backdrop, 'rgba(0, 0, 0, 0)', `${theme}: the dialog has no backdrop of its own`);
    await page.waitForFunction(() => document.querySelector('#cosmic-arrival')?.dataset.state === 'complete', null, { timeout: 20000 });
    await page.waitForTimeout(300);
    const log = await events(page);
    const at = kind => log.events.find(e => e.kind === kind)?.t;
    const ready = log.events.find(e => e.kind === 'backdrop-ready');
    const playing = at('state:playing');
    assert.ok(playing, `${theme}: the entrance played`);
    assert.ok(ready, `${theme}: html.backdrop-ready lands`);
    assert.ok(ready.active, `${theme}: html.backdrop-ready lands while the entrance is open`);
    assert.ok(ready.t - log.load < 50, `${theme}: html.backdrop-ready lands at load, not after an idle wait (${(ready.t - log.load).toFixed(0)} ms after load)`);
    if (log.load < playing) assert.ok(ready.t < playing, `${theme}: the page loaded first, so html.backdrop-ready is there before the scene's clock starts (${(ready.t - playing).toFixed(0)} ms)`);
    assertClassOffFirst(log.events, `${theme} natural end`);
    assert.ok(await lockReleased(page), `${theme}: the scroll lock is released`);
    assert.deepEqual(errors, [], `${theme}: page errors`);
    report.push(`${theme}: backdrop-ready ${(ready.t - log.load).toFixed(0)} ms after load, ${(ready.t - playing).toFixed(0)} ms from the clock start; layers ${Object.values(running.layers).join('/')}; backdrop ${running.backdrop}`);
    await context.close();
  }

  // No step in the sky's brightness at the close: the frame before (the dialog all but faded) and the frame after, with
  // the page's own transitions held at their start (the print developing in Light, the rise of the page), so only a
  // change made in the closing frame itself could differ.
  for (const theme of ['space', 'light']) {
    const width = 1440, height = 900;
    const { context, page, errors } = await open(theme, { width, height, dpr: 1, clock: true });
    await page.waitForFunction(() => document.querySelector('#cosmic-arrival')?.dataset.state === 'playing', null, { timeout: 20000 });
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
    const progress = () => page.evaluate(() => Number(document.querySelector('#cosmic-arrival').dataset.progress));
    for (let i = 0; i < 400 && await progress() < .99; i++) await page.clock.runFor(48);
    // p .9995 is the last few frames of the run (the dialog's opacity about 0.00005); the clock steps 16 ms from there.
    for (let i = 0; i < 100 && await progress() < .9995; i++) await page.clock.runFor(16);
    const cdp = await context.newCDPSession(page);
    await cdp.send('Animation.enable');
    await cdp.send('Animation.setPlaybackRate', { playbackRate: 0 });
    await page.waitForTimeout(150);
    const clip = { x: Math.round(width * .45), y: Math.round(height * .2), width: Math.round(width * .4), height: Math.round(height * .45) };
    const before = await page.screenshot({ clip });
    const opacity = await page.evaluate(() => Number(document.querySelector('#cosmic-arrival').style.opacity));
    for (let i = 0; i < 40 && await page.evaluate(() => document.querySelector('#cosmic-arrival').open); i++) await page.clock.runFor(16);
    assert.equal(await page.evaluate(() => document.querySelector('#cosmic-arrival').open), false, `${theme}: the entrance closed`);
    await page.waitForTimeout(100);
    const after = await page.screenshot({ clip });
    await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 });
    const [a, b] = await page.evaluate(async shots => Promise.all(shots.map(async png => {
      const image = new Image(); image.src = `data:image/png;base64,${png}`; await image.decode();
      const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
      const context = canvas.getContext('2d'); context.drawImage(image, 0, 0);
      const data = context.getImageData(0, 0, image.width, image.height).data;
      const linear = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
      let sum = 0; for (let i = 0; i < data.length; i += 4) sum += .2126 * linear(data[i]) + .7152 * linear(data[i + 1]) + .0722 * linear(data[i + 2]);
      return sum / (data.length / 4);
    })), [before.toString('base64'), after.toString('base64')]);
    const step = (b - a) / a;
    assert.ok(opacity < .001, `${theme}: the frame before the close shows the dialog all but faded (${opacity})`);
    assert.ok(Math.abs(step) <= .02, `${theme}: the sky keeps its linear luminance across the close (${(step * 100).toFixed(2)} %; the browser's 10 % backdrop made about +25 %)`);
    assert.deepEqual(errors, [], `${theme}: page errors`);
    report.push(`${theme}: sky luminance across the close ${(step * 100).toFixed(2)} %`);
    await context.close();
  }

  // Skip and Escape during the scene.
  for (const [how, act] of [['Skip', page => page.locator('#arrival-skip').click()], ['Escape', page => page.keyboard.press('Escape')]]) {
    const { context, page, errors } = await open('space');
    await page.waitForFunction(() => Number(document.querySelector('#cosmic-arrival')?.dataset.progress) >= .1, null, { timeout: 20000 });
    await act(page);
    await page.waitForFunction(() => !document.querySelector('#cosmic-arrival').open, null, { timeout: 5000 });
    await page.waitForTimeout(200);
    assertClassOffFirst((await events(page)).events, how);
    assert.equal(await state(page), 'complete', `${how}: the entrance is complete`);
    assert.ok(await lockReleased(page), `${how}: the scroll lock is released`);
    assert.deepEqual(errors, [], `${how}: page errors`);
    await context.close();
  }

  // The inline opener on its own: Skip while the module is still loading, and the 1.5 s fallback when it never loads.
  {
    // The module never answers, so the page never finishes parsing its deferred scripts: wait only for the response.
    const { context, page } = await open('space', { route: () => {}, waitUntil: 'commit' });
    await page.waitForFunction(() => document.querySelector('#cosmic-arrival')?.open, null, { timeout: 10000 });
    await page.locator('#arrival-skip').click();
    await page.waitForFunction(() => !document.querySelector('#cosmic-arrival').open, null, { timeout: 5000 });
    await page.waitForTimeout(200);
    assertClassOffFirst((await events(page)).events, 'inline Skip');
    assert.ok(await lockReleased(page), 'inline Skip: the scroll lock is released');
    await context.close();
  }
  {
    const { context, page } = await open('space', { route: route => route.abort() });
    await page.waitForFunction(() => document.querySelector('#cosmic-arrival')?.open, null, { timeout: 10000 });
    await page.waitForFunction(() => !document.querySelector('#cosmic-arrival').open, null, { timeout: 8000 });
    await page.waitForTimeout(200);
    assertClassOffFirst((await events(page)).events, 'inline fallback');
    assert.equal(await state(page), 'complete', 'inline fallback: the entrance is complete');
    assert.ok(await lockReleased(page), 'inline fallback: the scroll lock is released');
    await context.close();
  }

  // Without the entrance (played once this session), the class still lands, after load and never with the entrance on.
  {
    const { context, page, errors } = await open('space', { played: true });
    await page.waitForFunction(() => document.documentElement.classList.contains('backdrop-ready'), null, { timeout: 10000 });
    const log = await events(page);
    const ready = log.events.find(e => e.kind === 'backdrop-ready');
    assert.ok(ready && !ready.active && ready.t >= log.load, `without the entrance html.backdrop-ready lands after load (${ready && (ready.t - log.load).toFixed(0)} ms)`);
    assert.ok(!log.events.some(e => e.kind === 'class-on'), 'without the entrance the class is never set');
    assert.deepEqual(errors, [], 'without the entrance: page errors');
    report.push(`no entrance: backdrop-ready ${(ready.t - log.load).toFixed(0)} ms after load`);
    await context.close();
  }

  console.log(report.join('\n'));
  console.log('Arrival hand-over passed: the page pictures are released at load under the open entrance, the fading words and labels are layers, the dialog has no backdrop and the sky keeps its brightness across the close, and every close takes the entrance class off first.');
} finally {
  await browser.close();
}
