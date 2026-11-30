// A tablet browser toolbar changes the visible height while the small viewport stays the same.
import assert from 'node:assert/strict';
import {loadPlaywright, edgeExecutable} from './lib/browser.mjs';

const browser = await loadPlaywright().chromium.launch({headless: true, executablePath: edgeExecutable || undefined});
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4321';
try {
  for (const theme of ['space', 'light']) {
    const page = await browser.newPage({viewport: {width: 1152, height: 616}, isMobile: true, hasTouch: true, deviceScaleFactor: 2});
    await page.addInitScript(theme => {
      localStorage.setItem('mads-theme', theme);
      sessionStorage.setItem('mads-cosmic-arrival-v1', 'done');
    }, theme);
    await page.goto(base + '/index.html');
    await page.waitForSelector('html.backdrop-ready');
    const cdp = await page.context().newCDPSession(page);
    for (const [width, smallHeight] of [[1152, 616], [800, 1030], [390, 750]]) {
      for (const reducedMotion of ['no-preference', 'reduce']) {
        await page.emulateMedia({reducedMotion});
        let first;
        for (const toolbar of [0, 64, 0]) {
          await page.setViewportSize({width, height: smallHeight + toolbar});
          await cdp.send('Emulation.setSmallViewportHeightDifferenceOverride', {difference: toolbar});
          await page.evaluate(() => scrollTo({top: 0, behavior:'instant'}));
          await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
          const geometry = await page.evaluate(() => {
            const sky = document.querySelector('.home-opening__sky');
            const print = getComputedStyle(sky, '::before');
            const frame = getComputedStyle(sky);
            const boxHeight = parseFloat(frame.height);
            const size = print.backgroundSize.split(' ')[1];
            const height = size.endsWith('%') ? boxHeight * parseFloat(size) / 100 : parseFloat(size);
            return {height, x: parseFloat(print.backgroundPositionX), openingFoot: document.querySelector('.home-opening').getBoundingClientRect().bottom};
          });
          const label = [theme, width, reducedMotion, toolbar].join('/');
          assert.ok(Math.abs(geometry.openingFoot - smallHeight) <= 1, label + ' test viewport');
          if (first) {
            assert.ok(Math.abs(geometry.height - first.height) < 1, label + ' comet print changed height: ' + first.height + ' → ' + geometry.height);
            assert.ok(Math.abs(geometry.x - first.x) < 1, label + ' comet print moved sideways: ' + first.x + ' → ' + geometry.x);
          } else first = geometry;
        }
      }
    }
    await page.emulateMedia({reducedMotion: 'no-preference'});
    await page.setViewportSize({width: 1152, height: 680});
    await cdp.send('Emulation.setSmallViewportHeightDifferenceOverride', {difference: 64});
    const plate = page.locator('.home-opening__sky');
    const height = await plate.evaluate(e => getComputedStyle(e).height);
    // Swipe past the end of the opening and back, as in the tablet recording.
    async function drag(startY, endY) {
      const point = y => [{x: 560, y}];
      await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: point(startY)});
      for (let i = 1; i <= 10; i++) {
        await cdp.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: point(startY + (endY - startY) * i / 10)});
      }
      await page.waitForTimeout(200);
      await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
    }
    await drag(590, 140);
    await drag(590, 140);
    await page.waitForFunction(() => scrollY > 450);
    for (let i = 0; i < 4 && await page.evaluate(() => scrollY > 0); i++) await drag(140, 590);
    await page.waitForFunction(() => scrollY < 1);
    assert.equal(await plate.evaluate(e => getComputedStyle(e).height), height, theme + ' after swiping back');
    await page.locator('.site-header a[href="research.html"]').click();
    const outgoing = page.locator('.backdrop-fade--plate');
    await outgoing.waitFor({state: 'attached'});
    assert.equal(await outgoing.evaluate(e => getComputedStyle(e).height), height, theme + ' outgoing print was resized');
    await page.close();
  }
  console.log('PASS: both comet prints keep their size and horizontal position through toolbar changes, rotation, and reduced motion.');
} finally { await browser.close(); }
