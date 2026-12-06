// One page width through the entrance and every page (owner, 2026-11-29: "when the text appears the scrollbar appears
// on the right and pushes the picture one step to the left"). The root reserves the scrollbar's gutter
// (scrollbar-gutter: stable, 03-base.css), so the entrance's scroll lock never takes the scrollbar's width back: with
// classic scrollbars (the headless browser started without its hidden-scrollbar switch, as Edge on Windows draws them)
// the layout width (the root's box) and the x of the name, the header's navigation and brand and the reading column stay
// the same through the entrance, its close, the opening, a scroll and two soft navigations; the scrollbar is really
// there (window width minus client width) once the lock lifts. While the entrance holds the lock the empty gutter takes
// the scene's night (the first-paint style in SiteShell.astro), never a strip of the page ground, and the scene and
// the sky still reach the gutter. In a tall window, where Contact and the 404 page are no taller than the window, the
// root keeps its scrollbar (overflow-y: scroll), so soft navigation between short and long pages moves nothing. On a
// phone (overlay scrollbars) the width is the window's throughout. Once the lock lifts the root's scrollbar takes the
// theme (2026-11-29): its track is the ground, so in Space the strip stays near the entrance's night, and its thumb
// the control border; scrollers inside keep the browser's, forced colours the system's.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ignoreDefaultArgs: ['--hide-scrollbars'], ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });

function snapshot() {
  const x = sel => { const el = document.querySelector(sel); return el ? Math.round(el.getBoundingClientRect().left * 100) / 100 : null; };
  const dialog = document.querySelector('#cosmic-arrival');
  const open = Boolean(dialog?.open);
  const sky = document.querySelector('.home-opening__sky');
  return {
    open, layout: document.documentElement.getBoundingClientRect().width, client: document.documentElement.clientWidth, window: innerWidth,
    name: x('#home-name') ?? x('main h1'), nav: x('.site-header .nav'), brand: x('.site-header .brand'), sheet: x('main .page'),
    dialogRight: open ? dialog.getBoundingClientRect().right : null, skyRight: sky ? sky.getBoundingClientRect().right : null,
    ground: getComputedStyle(document.documentElement).backgroundColor, scene: open ? getComputedStyle(dialog).backgroundColor : null,
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
  };
}

try {
  for (const [theme, width, height, dpr] of [['space', 1504, 900, 1.5], ['light', 1504, 900, 1.5], ['space', 1440, 900, 1]]) {
    const label = `${theme} ${width}@${dpr}`;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr });
    await context.addInitScript(t => { try { localStorage.setItem('mads-theme', t); } catch {} }, theme);
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
    const samples = [];
    const record = async phase => { const s = await page.evaluate(snapshot); samples.push({ phase, ...s }); return s; };
    // Through the entrance and its close.
    const started = Date.now();
    while (Date.now() - started < 12000) {
      const s = await record('entrance');
      if (!s.open && samples.some(x => x.open) && Date.now() - started > 1500) break;
      await page.waitForTimeout(50);
    }
    assert.ok(samples.some(s => s.open), `${label}: the entrance played`);
    for (let i = 0; i < 6; i++) { await page.waitForTimeout(150); await record('after the entrance'); }
    // The opening, scrolled with the wheel and back.
    await page.mouse.move(width / 2, height / 2);
    for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(120); await record('scroll'); }
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await page.waitForTimeout(200);
    await record('top');
    // Two soft navigations: to the CV and back to Home.
    await page.locator('.site-header .nav a[href="cv.html"]').click();
    for (let i = 0; i < 12; i++) { await page.waitForTimeout(100); await record('soft navigation to the CV'); }
    await page.locator('.site-header .brand').click();
    for (let i = 0; i < 12; i++) { await page.waitForTimeout(100); await record('soft navigation home'); }

    const after = samples.filter(s => !s.open);
    const scrollbar = after[after.length - 1].window - after[after.length - 1].client;
    assert.ok(scrollbar > 0, `${label}: classic scrollbars are drawn (${scrollbar} px)`);
    for (const key of ['layout', 'nav', 'brand', 'sheet']) {
      const values = [...new Set(samples.map(s => s[key]))];
      assert.equal(values.length, 1, `${label}: ${key} stays put through the entrance, the opening and soft navigation (${values.join(', ')})`);
    }
    const names = [...new Set(samples.filter(s => s.name !== null).map(s => s.name))];
    assert.equal(names.length, 1, `${label}: the name stays put (${names.join(', ')})`);
    assert.equal(samples[0].layout, width - scrollbar, `${label}: the gutter is reserved from the first frame`);
    assert.equal([...new Set(after.map(s => s.client))].length, 1, `${label}: one client width once the lock lifts`);
    for (const s of samples.filter(s => s.open)) {
      assert.equal(s.ground, s.scene, `${label}: under the entrance the gutter takes the scene's night (${s.ground} vs ${s.scene})`);
      assert.ok(s.dialogRight >= s.layout - .5, `${label}: the scene reaches the gutter (${s.dialogRight})`);
    }
    for (const s of after.filter(s => s.skyRight !== null)) assert.ok(s.skyRight >= s.layout - .5, `${label}: the sky reaches the gutter (${s.skyRight})`);
    assert.ok(!samples.some(s => s.overflow), `${label}: no sideways scroll`);
    // The gutter's pixels under the entrance: the night, not the page ground (checked on a fresh entrance).
    const fresh = await context.newPage();
    await fresh.evaluate(() => sessionStorage.clear()).catch(() => {});
    await fresh.goto(`${base}/index.html`);
    await fresh.waitForFunction(() => document.querySelector('#cosmic-arrival')?.open && document.querySelector('#cosmic-arrival').dataset.state !== 'preparing', null, { timeout: 15000 }).catch(() => {});
    if (await fresh.evaluate(() => document.querySelector('#cosmic-arrival')?.open)) {
      const shot = await fresh.screenshot({ clip: { x: width - scrollbar, y: Math.round(height / 2), width: scrollbar, height: 1 }, scale: 'css' });
      const colour = await fresh.evaluate(async png => { const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = 1; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return [...g.getImageData(Math.floor(i.width / 2), 0, 1, 1).data.slice(0, 3)]; }, shot.toString('base64'));
      assert.ok(colour.every((v, k) => Math.abs(v - [5, 7, 12][k]) <= 3), `${label}: the gutter shows the entrance's night (rgb ${colour})`);
      await fresh.keyboard.press('Escape');
      await fresh.waitForFunction(() => !document.querySelector('#cosmic-arrival').open, null, { timeout: 5000 });
      assert.ok(await fresh.evaluate(() => document.documentElement.getAnimations().some(a => a.transitionProperty === 'scrollbar-color')), `${label}: the scrollbar fades in from the night after the close`);
    }
    // Once the lock lifts the scrollbar returns in the theme's colours (03-base.css, 2026-11-29): a track of the ground,
    // so in Space the strip keeps nearly the entrance's night and only the thumb is new, and a thumb in the control
    // border. Only the root's scrollbar (body resets it for the scrollers inside), and the system's in forced colours.
    // It fades in (2026-11-30): it returns in the gutter's night (states/overlays.css) and turns to those colours over
    // 700 ms, so the reading waits for that transition to end.
    await fresh.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await fresh.waitForTimeout(300);
    await fresh.waitForFunction(() => !document.documentElement.getAnimations().some(a => a.transitionProperty === 'scrollbar-color'), null, { timeout: 3000 });
    const theming = await fresh.evaluate(() => {
      const probe = document.createElement('i'); document.body.append(probe);
      const read = value => { probe.style.color = value; return getComputedStyle(probe).color; };
      const tokens = { paper: read('var(--obs-paper)'), border: read('var(--obs-control-border)') }; probe.remove();
      return { ...tokens, root: getComputedStyle(document.documentElement).scrollbarColor, body: getComputedStyle(document.body).scrollbarColor };
    });
    assert.equal(theming.root, `${theming.border} ${theming.paper}`, `${label}: the root's scrollbar takes the control border on the ground`);
    assert.equal(theming.body, 'auto', `${label}: scrollers inside keep the browser's scrollbar`);
    const strip = await fresh.screenshot({ clip: { x: width - scrollbar, y: 0, width: scrollbar, height } });
    const column = await fresh.evaluate(async png => { const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(Math.floor(i.width / 2), 0, 1, i.height).data; const rows = []; for (let y = 0; y < i.height; y++) rows.push([d[y * 4], d[y * 4 + 1], d[y * 4 + 2]]); return rows; }, strip.toString('base64'));
    const rgb = text => text.match(/\d+/g).slice(0, 3).map(Number);
    const distance = (a, b) => Math.max(...a.map((v, k) => Math.abs(v - b[k])));
    const lower = column.slice(Math.round(column.length * .6), Math.round(column.length * .9));
    const track = lower.sort((a, b) => a.reduce((s, v) => s + v, 0) - b.reduce((s, v) => s + v, 0))[lower.length >> 1];
    const thumb = Math.min(...column.map(px => distance(px, rgb(theming.border))));
    assert.ok(distance(track, rgb(theming.paper)) <= 3, `${label}: the scrollbar's track is the ground (rgb ${track} vs ${theming.paper})`);
    assert.ok(thumb <= 6, `${label}: the thumb is drawn in the control border (closest ${thumb} levels away)`);
    // (The entrance's night is near-black since 2026-12-06, so the Space track is no longer near it; the scrollbar's
    // fade from that night is checked above.)
    await fresh.emulateMedia({ forcedColors: 'active' });
    assert.equal(await fresh.evaluate(() => getComputedStyle(document.documentElement).scrollbarColor), 'auto', `${label}: forced colours keep the system's scrollbar`);
    await fresh.emulateMedia({ forcedColors: 'none' });
    await fresh.close();
    assert.deepEqual(errors, [], `${label}: page errors`);
    console.log(`${label}: scrollbar ${scrollbar} px, layout ${samples[0].layout} px throughout (${samples.length} samples), anchors: name ${names[0]}, nav ${samples[0].nav}, brand ${samples[0].brand}, sheet ${samples[0].sheet}`);
    await context.close();
  }

  // A tall window: short pages keep the scrollbar, so moving between them and long pages moves nothing.
  {
    const context = await browser.newContext({ viewport: { width: 1504, height: 1500 } });
    await context.addInitScript(() => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); } catch {} });
    const page = await context.newPage();
    await page.goto(`${base}/cv.html`);
    const seen = [];
    for (const href of ['contact.html', 'cv.html', 'contact.html']) {
      await page.locator(`.site-header .nav a[href="${href}"]`).click();
      await page.waitForURL(`**/${href}`);
      for (let i = 0; i < 6; i++) { await page.waitForTimeout(80); seen.push(await page.evaluate(() => [document.documentElement.getBoundingClientRect().width, Math.round(document.querySelector('.site-header .nav').getBoundingClientRect().left * 100) / 100, document.documentElement.scrollHeight <= innerHeight].join(' '))); }
    }
    const widths = new Set(seen.map(v => v.split(' ').slice(0, 2).join(' ')));
    assert.ok(seen.some(v => v.endsWith('true')), `tall window: Contact is no taller than the window (${[...new Set(seen)]})`);
    assert.equal(widths.size, 1, `tall window: short and long pages share one width (${[...widths]})`);
    await context.close();
  }

  // Phones: overlay scrollbars take no width; the page is the window's width throughout, with no sideways scroll.
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await phone.newPage();
  await page.goto(`${base}/index.html`, { waitUntil: 'domcontentloaded' });
  const widths = new Set();
  const started = Date.now();
  while (Date.now() - started < 9000) { const s = await page.evaluate(snapshot); widths.add(s.layout); assert.ok(!s.overflow, 'phone: no sideways scroll'); await page.waitForTimeout(100); }
  assert.deepEqual([...widths], [390], `phone: the page keeps the window's width (${[...widths]})`);
  await phone.close();
  console.log('Page width passed: the gutter is reserved, so nothing moves when the entrance closes or between pages; the empty gutter is night under the entrance and the scrollbar returns in the theme (a track of the ground); phones unchanged.');
} finally {
  await browser.close();
}
