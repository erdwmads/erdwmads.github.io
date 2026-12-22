// Home on a slow network (owner, 2026-12-23: the entrance held a black screen, then gave up, and the comet came late and
// painted from one corner):
// - the comet print is asked for before the page has loaded, stays unseen while it is on its way, and develops only once
//   it is whole (html[data-home-print], home-path.js), at desktop and phone sizes;
// - the other theme's print is held in the same way the first time, and shows at once when it has been here before;
// - on a soft navigation to Home the print comes with the page's cross-fade, without a development of its own;
// - a failed download is tried again, and the print then shows;
// - the entrance gives up about 1.5 s after it opened when its 3-D module has not come, or when its Earth maps come too
//   slowly to arrive within the 3 s cap, and the maps still on their way are then stopped; maps that come fast enough do
//   not end it, however busy the page;
// - a replay, which the visitor asked for, waits longer than that.
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
const PRINT = /comet-mcnaught-(opening|ink)-/, GALAXY = /\/_astro\/galaxy\./, MAPS = /\/img\/arrival\/earth-/;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// The site again, its Earth maps sent at a set pace with their length, as GitHub Pages sends them (scripts/lib/
// static-server.mjs sends no length): { url, asked(), stopped(), close() }.
async function paced(bytesPerSecond) {
  let first = 0, cut = 0;
  const server = http.createServer((request, response) => http.get(base + request.url, { headers: { ...request.headers, host: new URL(base).host } }, source => {
    if (!MAPS.test(request.url)) { response.writeHead(source.statusCode, source.headers); source.pipe(response); return; }
    first ||= Date.now();
    const parts = [];
    source.on('data', part => parts.push(part)).on('end', () => {
      const body = Buffer.concat(parts), step = Math.max(1, Math.round(bytesPerSecond / 3 / 20));
      response.writeHead(200, { 'content-type': source.headers['content-type'], 'content-length': body.length, 'cache-control': 'no-store' });
      let at = 0;
      const timer = setInterval(() => { response.write(body.subarray(at, at += step)); if (at >= body.length) { clearInterval(timer); response.end(); } }, 50);
      response.on('close', () => { clearInterval(timer); if (at < body.length) cut++; });
    });
  }).on('error', () => response.destroy()));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return { url: `http://127.0.0.1:${server.address().port}`, asked: () => first, stopped: () => cut, close: () => { server.closeAllConnections(); server.close(); } };
}

async function open({ width = 1440, height = 900, played = true, routes = [], site = base, path = '/index.html' } = {}) {
  const context = await browser.newContext({ viewport: { width, height } });
  await context.addInitScript(done => { try { localStorage.getItem('mads-theme') || localStorage.setItem('mads-theme', 'space'); if (done) sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); } catch {} }, played);
  for (const [url, handler] of routes) await context.route(url, handler);
  const page = await context.newPage(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site + path, { waitUntil: 'commit' });
  return { context, page, errors };
}
const print = page => page.evaluate(() => {
  const style = getComputedStyle(document.querySelector('.home-opening__sky'), '::before');
  return { whole: Boolean(document.documentElement.dataset.homePrint), opacity: Number(style.opacity), file: style.backgroundImage.match(/comet-mcnaught-[\w-]+/)?.[0] };
});
const whole = page => page.waitForFunction(() => document.documentElement.dataset.homePrint === 'whole', null, { timeout: 15000 });
const shown = page => page.waitForFunction(() => getComputedStyle(document.querySelector('.home-opening__sky'), '::before').opacity === '1', null, { timeout: 8000 });
const closedAfter = async page => {
  await page.waitForFunction(() => window.cosmicArrivalOpened && !document.querySelector('#cosmic-arrival').open, null, { timeout: 12000, polling: 50 });
  return page.evaluate(() => performance.now() - window.cosmicArrivalOpened);
};

try {
  // The print: early, held, whole.
  for (const [width, height, file] of [[1440, 900, 'comet-mcnaught-opening-wide-1000'], [390, 844, 'comet-mcnaught-opening-phone-1500']]) {
    let release; const gate = new Promise(resolve => { release = resolve; });
    const { context, page, errors } = await open({ width, height, routes: [[PRINT, async route => { await gate; await route.continue(); }]] });
    await page.waitForRequest(PRINT, { timeout: 10000 }).catch(() => {});
    await page.waitForFunction(() => window.madsHomePath?.develop, null, { timeout: 10000 });
    await page.waitForTimeout(800);
    const held = await print(page);
    assert.deepEqual([held.whole, held.opacity, held.file], [false, 0, file], `${width}: the print is asked for and stays unseen while it is on its way (${JSON.stringify(held)})`);
    assert.notEqual(await page.evaluate(() => document.readyState), 'complete', `${width}: it was asked for before the page had loaded`);
    release();
    await whole(page);
    await shown(page);
    assert.deepEqual(errors, [], `${width}: page errors`);

    if (width > 760) {
      // The other theme: held the first time, at once when its file has been here.
      const themed = theme => page.evaluate(async next => {
        window.dispatchEvent(new CustomEvent('mads:set-theme', { detail: next }));
        await new Promise(resolve => queueMicrotask(resolve));
        const style = getComputedStyle(document.querySelector('.home-opening__sky'), '::before');
        return { opacity: Number(style.opacity), file: style.backgroundImage.match(/comet-mcnaught-[\w-]+/)?.[0] };
      }, theme);
      assert.deepEqual(await themed('light'), { opacity: 0, file: 'comet-mcnaught-ink-wide-1000' }, 'the Light print is held until it is whole');
      await whole(page);
      await shown(page);
      assert.deepEqual(await themed('space'), { opacity: 1, file }, 'the Space print, here before, shows at once');
    }
    await context.close();
  }

  // From another page: the print comes with the cross-fade, never at a strength of its own between 0 and 1.
  {
    const { context, page, errors } = await open({ path: '/research.html' });
    await page.waitForFunction(() => document.documentElement.classList.contains('backdrop-ready'), null, { timeout: 15000 });
    await page.evaluate(() => {
      window.__strengths = new Set();
      const look = () => { const sky = document.querySelector('.home-opening__sky'); if (sky) window.__strengths.add(getComputedStyle(sky, '::before').opacity); requestAnimationFrame(look); };
      look();
    });
    await page.locator('.site-header .brand').first().click();
    await page.waitForFunction(() => document.documentElement.dataset.homePrint, null, { timeout: 15000 });
    await page.waitForTimeout(1200);
    assert.equal(await page.evaluate(() => document.documentElement.dataset.homePrint), 'now', 'the print was whole while the pages cross-faded');
    const strengths = await page.evaluate(() => [...window.__strengths]);
    assert.ok(strengths.includes('1') && strengths.every(value => value === '0' || value === '1'), `the print has no development of its own on a soft navigation (${strengths.join(', ')})`);
    assert.deepEqual(errors, [], 'soft navigation: page errors');
    await context.close();
  }

  // The print's download fails three times: it is tried again and shows.
  {
    let asked = 0;
    const { context, page } = await open({ routes: [[PRINT, route => ++asked <= 3 ? route.abort('connectionreset') : route.continue()]] });
    await whole(page);
    await shown(page);
    assert.ok(asked > 3, `the print was asked for again after three failures (${asked})`);
    const sky = await page.locator('.home-opening__sky').screenshot();
    await page.addStyleTag({ content: '.home-opening__sky::before { visibility: hidden !important; }' });
    assert.notDeepEqual(sky, await page.locator('.home-opening__sky').screenshot(), 'after the failures the picture itself is painted');
    await context.close();
  }

  // The entrance without its 3-D module: it gives up at about 1.5 s.
  {
    const { context, page, errors } = await open({ played: false, routes: [[GALAXY, () => {}]] });
    const waited = await closedAfter(page);
    assert.ok(waited >= 1400 && waited < 2600, `the entrance gives up about 1.5 s after it opened (${Math.round(waited)} ms)`);
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains('cosmic-arrival-active')), false, 'the scroll lock is released');
    assert.deepEqual(errors, [], 'no module: page errors');
    await context.close();
  }

  // The entrance whose Earth maps never come: it gives up before the 3 s cap and stops them. The module may still take
  // the software renderer some time, so the wait is counted from when the maps were asked for.
  {
    const stopped = []; let asked = 0;
    const { context, page, errors } = await open({ played: false, routes: [[MAPS, () => { asked ||= Date.now(); }]] });
    page.on('requestfailed', request => { if (MAPS.test(request.url())) stopped.push(request.url()); });
    const waited = await closedAfter(page), sinceMaps = Date.now() - asked;
    await sleep(300);
    assert.ok(waited < 2950 || sinceMaps < 1200, `the maps' pace ends the wait early (${Math.round(waited)} ms after opening, ${sinceMaps} ms after the maps were asked for)`);
    assert.equal(stopped.length, 3, 'the three Earth maps are stopped');
    assert.deepEqual(errors, [], 'slow maps: page errors');
    await context.close();
  }

  // The same with maps that do come, too slowly: at 60 KB/s they need some 8 s, and their pace says so.
  {
    const site = await paced(60000);
    const { context, page, errors } = await open({ played: false, site: site.url });
    const waited = await closedAfter(page), sinceMaps = Date.now() - site.asked();
    await sleep(300);
    assert.ok(waited < 2950 || sinceMaps < 1200, `the maps' pace ends the wait early (${Math.round(waited)} ms after opening, ${sinceMaps} ms after the maps were asked for)`);
    assert.equal(site.stopped(), 3, 'the three Earth maps are stopped on their way');
    assert.deepEqual(errors, [], 'maps at 60 KB/s: page errors');
    await context.close(); site.close();
  }

  // Maps at 2 MB/s, some 250 ms, never end it: it plays, or a slow renderer takes the wait to the 3 s cap.
  {
    const site = await paced(2000000);
    const { context, page, errors } = await open({ played: false, site: site.url });
    await page.waitForFunction(() => { const gate = document.querySelector('#cosmic-arrival'); return gate?.dataset.state === 'playing' || window.cosmicArrivalOpened && !gate.open; }, null, { timeout: 12000, polling: 50 });
    const [state, waited] = await page.evaluate(() => [document.querySelector('#cosmic-arrival').dataset.state, performance.now() - window.cosmicArrivalOpened]);
    assert.ok(state === 'playing' || waited >= 2950, `maps that come fast enough do not end the entrance (${state} after ${Math.round(waited)} ms)`);
    assert.deepEqual(errors, [], 'maps at 2 MB/s: page errors');
    await context.close(); site.close();
  }

  // A replay waits for a module that takes 4 s, longer than the first visit's caps, and then plays.
  {
    const { context, page } = await open({ routes: [[GALAXY, async route => { await sleep(4000); await route.continue(); }]] });
    const replay = page.locator('.footer-replay');
    await replay.waitFor({ state: 'visible', timeout: 10000 });
    await replay.click();
    await page.waitForTimeout(3500);
    assert.equal(await page.evaluate(() => document.querySelector('#cosmic-arrival').open), true, 'a replay is still waiting after 3.5 s');
    await page.waitForFunction(() => document.querySelector('#cosmic-arrival').dataset.state !== 'preparing', null, { timeout: 12000, polling: 50 });
    assert.equal(await page.evaluate(() => document.querySelector('#cosmic-arrival').dataset.state), 'playing', 'and plays once the module is here');
    await context.close();
  }
  console.log('Home on a slow network: the print starts early, shows only whole and is tried again; the entrance gives up early and stops its maps; a replay waits.');
} finally { await browser.close(); }
