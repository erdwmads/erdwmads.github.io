// Where a reader lands (owner, 2026-11-30, after the whole-site review): a reload keeps the reading position; a link to a
// section of another page hands the keyboard focus to that section; robots and structured data follow the page as a
// direct load has them; the header's Paper Shelf opens the whole shelf after a search; and the 404 page, which answers
// at any depth, still loads its styles and leads home (public/assets/js/legacy-navigation.js, src/lib/rooted.ts).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ignoreDefaultArgs: ['--hide-scrollbars'], ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
const open = async (viewport = { width: 1440, height: 900 }, extra = {}) => {
  const context = await browser.newContext({ viewport, ...extra });
  await context.addInitScript(() => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); } catch {} });
  const page = await context.newPage();
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  return { context, page, errors };
};
const softNav = page => page.evaluate(() => new Promise(resolve => window.addEventListener('mads:soft-nav-end', resolve, { once: true })));

try {
  // 1. A reload keeps the reading position (phones, three long pages).
  for (const path of ['paper-shelf.html', 'research.html', 'cv.html']) {
    const { context, page, errors } = await open({ width: 390, height: 844 }, { isMobile: true, hasTouch: true });
    await page.goto(`${base}/${path}`, { waitUntil: 'load' });
    await page.evaluate(() => window.scrollTo({ top: 1850, behavior: 'instant' }));
    await page.waitForTimeout(400);
    const before = await page.evaluate(() => Math.round(scrollY));
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(600);
    const after = await page.evaluate(() => Math.round(scrollY));
    assert.ok(before > 1500, `${path}: the page is long enough to test (${before})`);
    assert.ok(Math.abs(after - before) <= 4, `${path}: a reload keeps the reading position (${before} -> ${after})`);
    assert.deepEqual(errors, [], `${path}: no page errors`);
    await context.close();
  }

  // 2. Returned samples -> the research question on Research: the focus is on that section's heading, and Tab goes on
  //    from it. (Paper Shelf's link to the Analytical Pathway left with the owner's slimming, 2026-12-08.)
  {
    const { context, page } = await open();
    await page.goto(`${base}/ryugu-bennu.html`, { waitUntil: 'load' });
    const link = page.locator('main a[href="research.html#research-focus-title"]').first();
    await link.focus();
    const arrived = softNav(page);
    await page.keyboard.press('Enter');
    await arrived;
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'research-focus-title', 'the focus is on the linked section heading');
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => { const target = document.getElementById('research-focus-title'), now = document.activeElement; return Boolean(now && now !== document.body && (target.compareDocumentPosition(now) & Node.DOCUMENT_POSITION_FOLLOWING)); }), 'the next Tab follows the section, not the page top');
    // A plain arrival still focuses the page's h1.
    const back = softNav(page);
    await page.locator('.site-header a[href="cv.html"]').click();
    await back;
    assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'H1', 'a plain arrival focuses the h1');
    await context.close();
  }

  // 3. Robots and structured data follow the page: Home -> Research -> CV. No page opened in place is noindex since the
  //    Research Log left (2026-12-04), so Research is given one here to show that CV does not inherit it.
  {
    const { context, page } = await open();
    await page.goto(`${base}/index.html`, { waitUntil: 'load' });
    const head = () => page.evaluate(() => ({ robots: document.head.querySelector('meta[name="robots"]')?.content || null, ld: document.head.querySelectorAll('script[type="application/ld+json"]').length }));
    assert.equal((await head()).ld, 1, 'Home carries its structured data');
    let step = softNav(page); await page.locator('.site-header a[href="research.html"]').first().click(); await step;
    assert.deepEqual(await head(), { robots: null, ld: 0 }, 'Research does not keep Home\'s structured data');
    await page.evaluate(() => document.head.append(Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex, nofollow' })));
    step = softNav(page); await page.locator('.site-header a[href="cv.html"]').click(); await step;
    assert.deepEqual(await head(), { robots: null, ld: 0 }, 'CV does not inherit the noindex');
    await context.close();
  }

  // The visible heading must be a real focus target even before paper-shelf.js has loaded.
  {
    const { context, page } = await open({width:1024,height:768},{reducedMotion:'reduce'});
    await page.goto(base+'/research.html');
    const methods=page.locator('.research-methods-reading a');
    await methods.focus();
    const done=softNav(page);await page.keyboard.press('Enter');await done;
    await page.waitForSelector('[data-paper-filter="methods"][aria-pressed="true"]');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'paper-tools');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'paper-search');
    await context.close();
  }
  // Start from another page so the shell is listening before the shelf script.
  {
    const { context, page } = await open({width:1024,height:768},{reducedMotion:'reduce'});
    await page.goto(base+'/research.html');
    const done=softNav(page);await page.locator('.site-header a[href="paper-shelf.html"]').click();await done;
    const last=page.locator('a.paper-back:visible').last();
    await last.focus();
    await page.waitForFunction(()=>scrollY>innerHeight*2 && history.state?.madsScrollY===scrollY);
    const before=await page.evaluate(()=>scrollY);
    await page.keyboard.press('Enter');
    await page.waitForURL('**/paper-shelf.html#paper-tools');
    await page.locator('#paper-search').fill('zzznothinginanyrecord');
    await page.waitForSelector('[data-paper-empty]:visible');
    await page.goBack();
    await page.waitForFunction(()=>!document.querySelector('#paper-search').value);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    const after=await page.evaluate(()=>scrollY);
    assert.ok(Math.abs(before-after)<=4,'Back restores full shelf before position '+before+' -> '+after);
    await context.close();
  }
  // 4. Paper Shelf: after a search, the header's Paper Shelf opens the whole shelf.
  {
    const { context, page } = await open();
    await page.goto(`${base}/paper-shelf.html`, { waitUntil: 'load' });
    const visible = () => page.evaluate(() => [...document.querySelectorAll('main article, main [data-paper]')].filter(node => node.offsetParent).length);
    const all = await visible();
    await page.fill('#paper-search', 'dolomite');
    await page.waitForTimeout(400);
    const some = await visible();
    assert.ok(some < all, `the search narrows the shelf (${all} -> ${some})`);
    const step = softNav(page); await page.locator('.site-header a[href="paper-shelf.html"]').click(); await step;
    await page.waitForTimeout(300);
    assert.equal(new URL(page.url()).search, '', 'the address names the whole shelf');
    assert.equal(await page.inputValue('#paper-search'), '', 'the search is cleared');
    assert.equal(await visible(), all, 'every paper shows again');
    await context.close();
  }

  // 5. The 404 page at depth: styled, and its header and footer lead to real pages.
  {
    const { context, page } = await open();
    const response = await page.goto(`${base}/archive/deeper/missing-page.html`, { waitUntil: 'load' });
    assert.equal(response.status(), 404, 'a missing address answers 404');
    const facts = await page.evaluate(() => ({
      sheet: [...document.styleSheets].some(sheet => (sheet.href || '').includes('/assets/css/site.css') && sheet.cssRules.length > 100),
      home: document.querySelector('.site-header a.brand')?.href,
      nav: [...document.querySelectorAll('.site-header nav a[href]')].map(a => a.href),
      orcid: document.querySelector('.site-footer img')?.getAttribute('src'),
      skip: document.querySelector('.site-skip-link')?.getAttribute('href'),
    }));
    assert.ok(facts.sheet, 'the stylesheet loads at depth');
    assert.equal(new URL(facts.home).pathname, '/index.html', 'the header brand leads to the real Home');
    for (const href of [facts.home, ...facts.nav]) assert.equal((await page.request.get(href)).status(), 200, `${href} exists`);
    assert.equal((await page.request.get(new URL(facts.orcid, page.url()).href)).status(), 200, 'the footer ORCID icon loads');
    assert.equal(facts.skip, '#main-content', 'the skip link stays on the page');
    await context.close();
  }
  // 6. A shared mission link on a phone opens on its chapter: the Wild 2 flyby heading under the header, the model in
  //    view, paused at 50 %. In-page links and Back keep their behaviour (2026-11-30, Codex's second review).
  {
    const { context, page, errors } = await open({ width: 390, height: 844 }, { isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await page.goto(`${base}/ryugu-bennu.html#mission-view=1&mission=stardust&chapter=wild-2-flyby&progress=0.5`, { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('[data-sample-missions]')?.dataset.ready === 'true', null, { timeout: 60000 });
    await page.waitForTimeout(800);
    const first = await page.evaluate(() => {
      // The phone header scrolls away with the page; only the part still on screen counts.
      const header = Math.max(0, document.querySelector('.site-header').getBoundingClientRect().bottom);
      const heading = document.querySelector('.mission-stage-heading').getBoundingClientRect();
      const stage = document.querySelector('[data-mission-viewport]').getBoundingClientRect();
      const shown = Math.max(0, Math.min(stage.bottom, innerHeight) - Math.max(stage.top, header));
      return { header, headingTop: heading.top, headingText: document.querySelector('.mission-stage-heading').textContent.replace(/\s+/g, ' ').trim(), stageShown: shown / stage.height, state: window.sampleMissions?.state };
    });
    assert.ok(first.headingTop >= first.header - 2 && first.headingTop <= first.header + 120, `the chapter heading is the first thing under the header (${Math.round(first.headingTop)} px, header ${Math.round(first.header)})`);
    assert.match(first.headingText, /Wild 2/i, `the heading names the Wild 2 flyby (${first.headingText})`);
    assert.ok(first.stageShown >= .6, `the model is in the first view (${Math.round(first.stageShown * 100)} %)`);
    assert.ok(first.state && Math.abs(first.state.progress - .5) < .001 && !first.state.playing, `the player waits at 50 % (${JSON.stringify(first.state && { progress: first.state.progress, playing: first.state.playing })})`);
    // An in-page link still goes to its section.
    await page.evaluate(() => document.querySelector('main a[href="#planetary-title"]').click());
    await page.waitForTimeout(400);
    assert.ok(await page.evaluate(() => { const r = document.getElementById('planetary-title').getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; }), 'an in-page link reaches its section');
    // Back after a soft navigation returns to what was being read, not to the chapter heading again. The mission
    // section settles its height after it re-enters and the browser keeps the visible text in place, so the check is
    // the text at the middle of the screen, not a pixel offset.
    // The reader stops on the first line of text past 2500 px, set at the middle of the screen (a fixed offset moved
    // onto a control when the page shortened on 2026-12-08).
    await page.evaluate(() => {
      for (const node of document.querySelectorAll('main p')) {
        const box = node.getBoundingClientRect();
        if (box.height < 12 || box.top + scrollY <= 2500 || node.textContent.trim().length <= 10) continue;
        window.scrollTo({ top: box.top + scrollY - innerHeight / 2 + 8, behavior: 'instant' });
        if (node.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2))) return;
      }
    });
    await page.waitForTimeout(400);
    const reading = await page.evaluate(() => { const node = document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('p, h2, h3, li, figcaption'); return node?.textContent.replace(/\s+/g, ' ').trim().slice(0, 60) || ''; });
    assert.ok(reading.length > 10, 'some text is being read below the mission');
    const away = softNav(page); await page.evaluate(() => document.querySelector('.site-header a[href="cv.html"]').click()); await away;
    const back = softNav(page); await page.goBack(); await back;
    await page.waitForTimeout(2000);
    const stillThere = await page.evaluate(text => [...document.querySelectorAll('main p, main h2, main h3, main li, main figcaption')].some(node => { if (!node.textContent.replace(/\s+/g, ' ').trim().startsWith(text)) return false; const r = node.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }), reading);
    assert.ok(stillThere, `Back returns to the text being read ("${reading}")`);
    assert.ok(await page.evaluate(() => document.querySelector('.mission-stage-heading').getBoundingClientRect().bottom < 0), 'Back does not jump to the chapter heading');
    assert.deepEqual(errors, [], 'no page errors on the mission link');
    await context.close();
  }
  console.log('navigation-state: reload keeps the place, section links take the focus, head tags follow the page, the shelf reopens whole, the deep 404 works, a mission link opens on its chapter');
} finally {
  await browser.close();
}
