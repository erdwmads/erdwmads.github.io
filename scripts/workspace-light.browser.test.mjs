// The old site's workspace light, restored (second effects pass, owner 2026-11-18: "all of my previous effects"):
// the planetary explorer's metal faces, steel hover edge and brass-glowing focus; the glazed Planetary CI panel; the
// sample missions' glass controls and brass wash; the Origins study's sliding switch, metal hover, brass track, dark
// sources screen and legible scene hint; the contents bar's filled cells and brass bar; the Analytical Pathway's
// turning chevron; the image inspector's brass accents and gold beam; the phone drop shadows. Each is checked where it
// runs and where it must not: FX off, reduced motion, forced colours and phones. Both themes.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
const base = process.env.SITE_TEST_URL || process.env.TEST_BASE_URL || 'http://127.0.0.1:52523';
const errors = [];

async function open(theme, { width = 1440, height = 900, fx = true, path = 'ryugu-bennu.html', ...options } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, ...options });
  await context.addInitScript(([t, on]) => {
    try {
      sessionStorage.setItem('mads-cosmic-arrival-v1', 'done');
      localStorage.setItem('mads-theme', t);
      localStorage.setItem('madsAmbientFxEnabled', on ? '1' : '0');
    } catch {}
  }, [theme, fx]);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', error => errors.push(`${theme} ${width} ${path}: ${error.message}`));
  await page.goto(`${base}/${path}`, { waitUntil: 'load' });
  await page.waitForTimeout(900);
  return { context, page };
}

// Runs in the page: a custom property resolved through a given property.
const resolve = (page, name, property = 'color') => page.evaluate(([name, property]) => {
  const probe = document.createElement('i');
  probe.style.setProperty(property, `var(${name})`);
  document.body.append(probe);
  const value = getComputedStyle(probe).getPropertyValue(property);
  probe.remove();
  return value;
}, [name, property]);
const style = (page, selector, props, pseudo = null) => page.evaluate(([selector, props, pseudo]) => {
  const el = document.querySelector(selector);
  if (!el) return null;
  const cs = getComputedStyle(el, pseudo);
  return Object.fromEntries(props.map(prop => [prop, cs.getPropertyValue(prop)]));
}, [selector, props, pseudo]);
// In page coordinates, so scrolling a control into view does not count as moving it.
const rect = (page, selector) => page.locator(selector).first().evaluate(el => { const r = el.getBoundingClientRect(); return [r.x + scrollX, r.y + scrollY, r.width, r.height].map(Math.round).join(','); });
async function hover(page, selector) {
  const target = page.locator(selector).first();
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(400);
  // The light fades in over 240 ms (2026-11-29) from the frame the hover takes effect, which a busy main thread (the
  // explorer compiling its scene) can delay: read the lit state once the control's own fades have run.
  await target.evaluate(el => Promise.race([Promise.all(el.getAnimations().map(a => a.finished.catch(() => {}))), new Promise(r => setTimeout(r, 3000))]));
}
const beamTop = page => style(page, '.inspector-regions', ['top', 'transition-duration', 'display', 'opacity'], '::after');

try {
  for (const theme of ['space', 'light']) {
    const accent = await (async () => { const { context, page } = await open(theme, { path: 'research.html' }); const value = await resolve(page, '--obs-accent'); await context.close(); return value; })();

    // Ryugu & Bennu, desktop, effects on.
    const { context, page } = await open(theme);
    const face = await resolve(page, '--obs-control-face', 'background-image');
    const active = await resolve(page, '--obs-control-active-face', 'background-image');
    const glass = await resolve(page, '--obs-glass-face', 'background-image');

    // E033 (text controls since 2026-11-26): the brushed faces as resting pools, the chosen one's active face under
    // brass as a warm pool over a 2 px brass beam, the steel edge under the pointer as the beam lit brass to steel;
    // nothing moves.
    const rest = await style(page, '.planetary-materials > [aria-pressed="false"]', ['background-image', 'transition', 'border-top-width', 'border-radius']);
    // Since 2026-11-29 the beam and the hover pool are layers that are always there, transparent at rest (they fade);
    // the resting pool is the last layer.
    assert.match(rest['background-image'], /radial-gradient\(closest-side, (?!rgba\(0, 0, 0, 0\))[^)]+\), (rgba\(0, 0, 0, 0\)|transparent)\)$/, `${theme}: material controls rest on a pool (${rest['background-image']})`);
    assert.deepEqual([rest['border-top-width'], rest['border-radius']], ['1px', '0px'], `${theme}: no box (a transparent edge, square)`);
    assert.match(rest.transition, /--hl-pool 0\.36s.*border-color 0\.36s|border-color 0\.36s.*--hl-pool 0\.36s/, `${theme}: the beam, pool and glow fade with every control's light (out over 360 ms, in over 240 ms): ${rest.transition.slice(0, 120)}`);
    const pressed = await style(page, '.planetary-materials > [aria-pressed="true"]', ['background-image', 'border-bottom-color', 'box-shadow', 'color']);
    assert.deepEqual([pressed['border-bottom-color'], pressed['box-shadow'], pressed.color], [accent, `${accent} 0px -1px 0px 0px inset`, accent], `${theme}: the chosen material holds a 2 px brass beam under brass words`);
    assert.match(pressed['background-image'], /radial-gradient\(closest-side, (?!rgba\(0, 0, 0, 0\))[^)]+\), (rgba\(0, 0, 0, 0\)|transparent)\)$/, `${theme}: on a warm pool`);
    assert.match((await style(page, '.planetary-tools > .icon-button', ['background-image']))['background-image'], /radial-gradient\(closest-side, (?!rgba\(0, 0, 0, 0\))[^)]+\), (rgba\(0, 0, 0, 0\)|transparent)\)$/, `${theme}: the camera tools rest on a pool`);
    const before = await rect(page, '.planetary-materials > [aria-pressed="false"]');
    await hover(page, '.planetary-materials > [aria-pressed="false"]');
    const hovered = await style(page, '.planetary-materials > [aria-pressed="false"]', ['background-image', 'border-bottom-color']);
    assert.ok(hovered['background-image'].startsWith(`linear-gradient(90deg, ${accent}, ${await resolve(page, '--obs-edge-cool')})`), `${theme}: a hovered material lights its beam brass to steel (${hovered['background-image']})`);
    assert.equal(await rect(page, '.planetary-materials > [aria-pressed="false"]'), before, `${theme}: hover moves nothing`);
    await page.mouse.move(2, 2);

    // E034: with the effects on, the chosen mineral tab glows steel and the chosen label brass.
    assert.equal(await page.locator('.planetary').getAttribute('data-focus-fx'), 'on', `${theme}: focus light is on`);
    const steps = page.locator('.planetary-steps > button');
    for (let i = 0; i < await steps.count(); i++) if (/mineral/i.test(await steps.nth(i).textContent())) await steps.nth(i).click();
    await page.waitForTimeout(500);
    assert.match((await style(page, '.planetary-mineral-tabs > [aria-pressed="true"]', ['box-shadow']))['box-shadow'], /inset.*0px 7px 14px -7px/, `${theme}: the chosen mineral tab's beam glows`);
    await steps.first().click();
    await page.waitForFunction(() => document.querySelector('.planetary').dataset.renderState === 'ready', null, { timeout: 30000 });
    const label = page.locator('button.planetary-label:not([hidden])').first();
    await label.waitFor({ state: 'attached' });
    await label.click({ force: true });
    await page.waitForTimeout(300);
    // Since 2026-11-28 the chosen label has no frame: its brass is the site's 2 px beam under the words, and its glow lies
    // under that beam.
    const lit = await style(page, '.planetary-label[aria-pressed="true"]', ['box-shadow', 'border-bottom-color', 'border-top-color']);
    assert.match(lit['box-shadow'], /inset.*0px 6px 12px -4px/, `${theme}: the chosen label glows brass under its beam: ${lit['box-shadow']}`);
    assert.equal(lit['border-top-color'], 'rgba(0, 0, 0, 0)', `${theme}: the chosen label draws no frame`);
    // The stage is a night plate, so its brass is the Space accent in either theme.
    const plateAccent = await page.locator('.planetary-label[aria-pressed="true"]').evaluate(el => { const probe = document.createElement('i'); probe.style.color = 'var(--obs-accent)'; el.parentElement.append(probe); const value = getComputedStyle(probe).color; probe.remove(); return value; });
    assert.equal(lit['border-bottom-color'], plateAccent, `${theme}: the chosen label's brass beam`);

    // E042: the Planetary CI panel keeps its glaze (its night colours) on a layer feathered at every edge, no border.
    const ci = await style(page, '.planetary-ci', ['background-image', 'border-top-width'], '::before');
    assert.match(ci['background-image'], /^linear-gradient\(135deg/, `${theme}: the CI panel is glazed`);
    assert.equal((await style(page, '.planetary-ci', ['border-top-width']))['border-top-width'], '0px', `${theme}: without a border`);
    assert.match(await page.locator('.planetary-ci').evaluate(el => getComputedStyle(el, '::before').maskImage), /linear-gradient/, `${theme}: its glaze feathered at the edges`);

    // E035 (2026-11-26): the glass of the tabs and secondary controls as resting pools; the chosen mission's brass wash
    // as a warm pool and its whole brass edge as a 2 px brass beam; the player without a frame or face; the current
    // chapter's brass wash as a warm pool.
    const tab = await style(page, '.mission-selector [aria-selected="true"]', ['background-image', 'border-bottom-color', 'border-top-color', 'box-shadow']);
    assert.match(tab['background-image'], /radial-gradient\(closest-side, (?!rgba\(0, 0, 0, 0\))[^)]+\), (rgba\(0, 0, 0, 0\)|transparent)\)$/, `${theme}: the chosen mission's warm pool (its last layer; the beam and hover pool above it are transparent at rest since 2026-11-29)`);
    assert.deepEqual([tab['border-bottom-color'], tab['border-top-color'], tab['box-shadow']], [accent, 'rgba(0, 0, 0, 0)', `${accent} 0px -1px 0px 0px inset`], `${theme}: the chosen mission's 2 px brass beam, no frame: ${JSON.stringify(tab)}`);
    assert.match((await style(page, '.mission-selector [aria-selected="false"]', ['background-image']))['background-image'], /radial-gradient\(closest-side, (?!rgba\(0, 0, 0, 0\))[^)]+\), (rgba\(0, 0, 0, 0\)|transparent)\)$/, `${theme}: the other mission on its resting pool`);
    const player = await style(page, '#mission-player', ['background-image', 'border-top-width']);
    assert.deepEqual([player['background-image'], player['border-top-width']], ['none', '0px'], `${theme}: the player has no face or frame`);
    assert.notEqual((await style(page, '.mission-scene', ['box-shadow']))['box-shadow'], 'none', `${theme}: its scene is a mounted print`);
    assert.match((await style(page, '.mission-transport .icon-button', ['background-image']))['background-image'], /radial-gradient\(closest-side, (?!rgba\(0, 0, 0, 0\))[^)]+\), (rgba\(0, 0, 0, 0\)|transparent)\)$/, `${theme}: the player's step controls on pools`);
    assert.match((await style(page, '.mission-chapters [aria-current="step"]', ['background-image']))['background-image'], /radial-gradient\(closest-side, (?!rgba\(0, 0, 0, 0\))[^)]+\), (rgba\(0, 0, 0, 0\)|transparent)\)$/, `${theme}: the current chapter's warm pool`);

    // E041 and E108: brass accents and the sliding gold beam on the region list.
    await page.locator('.inspector-regions').scrollIntoViewIfNeeded();
    await page.locator('.inspector-regions > button').first().waitFor({ state: 'visible' });
    let beam = await beamTop(page);
    assert.deepEqual([beam.top, beam.opacity], ['0px', '1'], `${theme}: the beam stands at Full figure`);
    assert.equal(beam['transition-duration'], '0.24s, 0.24s', `${theme}: the beam slides in 240 ms`);
    await page.locator('.inspector-regions > button').nth(3).click();
    await page.waitForTimeout(90);
    const mid = parseFloat((await beamTop(page)).top);
    assert.ok(mid > 0 && mid < 132, `${theme}: the beam is on its way (${mid} px)`);
    await page.waitForTimeout(450);
    beam = await beamTop(page);
    assert.equal(beam.top, '132px', `${theme}: the beam reaches the fourth region`);
    const chosen = await style(page, '.inspector-regions > button:nth-child(4)', ['color', 'border-left-color', 'background-image']);
    assert.equal(chosen.color, accent, `${theme}: the chosen region reads in brass`);
    assert.equal(chosen['border-left-color'], 'rgba(0, 0, 0, 0)', `${theme}: the beam stands in place of the ink rule`);
    assert.match(chosen['background-image'], /radial-gradient/, `${theme}: the chosen region lies on a warm pool`);
    await hover(page, '.inspector-regions > button:nth-child(2)');
    assert.match((await style(page, '.inspector-regions > button:nth-child(2)', ['background-image']))['background-image'], /radial-gradient/, `${theme}: a hovered region lights a pool (its old brass edge)`);
    await page.locator('.inspector-regions > button').first().click();
    await context.close();

    // Origins: the sliding switch, the metal hover, the brass track, the hint shadow, the dark screen.
    const origins = await open(theme, { path: 'origins-study.html' });
    await origins.page.waitForFunction(() => !document.querySelector('#phase-mode').disabled, null, { timeout: 30000 });
    const widths = await origins.page.$$eval('.segmented button', list => list.map(b => Math.round(b.getBoundingClientRect().width)));
    assert.ok(Math.abs(widths[0] - widths[1]) <= 1, `${theme}: the two options are equal, so the block covers one: ${widths}`);
    assert.equal((await style(origins.page, '.segmented', ['transform', 'transition'], '::before')).transform, 'none', `${theme}: the block rests under Material`);
    await origins.page.locator('#phase-mode').click();
    await origins.page.waitForTimeout(80);
    const sliding = (await style(origins.page, '.segmented', ['transform'], '::before')).transform;
    await origins.page.waitForTimeout(400);
    const slid = (await style(origins.page, '.segmented', ['transform'], '::before')).transform;
    assert.match(slid, new RegExp(`matrix\\(1, 0, 0, 1, ${widths[0]}`), `${theme}: the block slides under Process: ${slid}`);
    assert.notEqual(sliding, slid, `${theme}: the block slides rather than jumps`);
    assert.equal((await style(origins.page, '#phase-mode', ['color']))['color'], accent, `${theme}: the chosen option reads in brass`);
    assert.equal((await style(origins.page, '.segmented', ['background-image']))['background-image'].startsWith('linear-gradient('), true, `${theme}: the options stand over their control line`);
    assert.deepEqual(Object.values(await style(origins.page, '.segmented', ['height', 'background-color'], '::before')), ['2px', accent], `${theme}: the old block is a 2 px brass beam`);
    await hover(origins.page, '.camera-tools > .icon-button');
    assert.match((await style(origins.page, '.camera-tools > .icon-button', ['background-image']))['background-image'], /radial-gradient/, `${theme}: a hovered icon button takes the warm pool (its old metal face)`);
    await origins.page.mouse.move(2, 2);
    const track = await style(origins.page, '#progress', ['background-image', 'appearance']);
    assert.ok(track['background-image'].startsWith(`linear-gradient(to right, ${accent}`), `${theme}: the track fills with brass`);
    assert.equal(track.appearance, 'none', `${theme}: the track is drawn`);
    assert.match((await style(origins.page, '#scene-hint', ['text-shadow']))['text-shadow'], /rgb\(0, 0, 0\) 0px 1px 5px/, `${theme}: the scene hint keeps its legibility shadow`);
    await origins.page.locator('#evidence').click();
    await origins.page.waitForTimeout(300);
    assert.equal(await origins.page.evaluate(() => getComputedStyle(document.querySelector('.sources-dialog'), '::backdrop').backgroundColor), 'rgba(3, 6, 15, 0.72)', `${theme}: the sources open over the old dark screen`);
    await origins.context.close();

    // Research: the contents bar's cells and brass bar; the pathway chevron.
    const research = await open(theme, { path: 'research.html' });
    const current = await style(research.page, '.research-guide a[aria-current]', ['color']);
    const fill = await style(research.page, '.research-guide a[aria-current]', ['background-image', 'z-index'], '::before');
    const bar = await style(research.page, '.research-guide a[aria-current]', ['width', 'border-top-color', 'box-shadow'], '::after');
    assert.equal(current.color, accent, `${theme}: the current section reads in brass`);
    assert.match(fill['background-image'], /^radial-gradient/, `${theme}: the current cell lies on a warm pool (its old fill)`);
    assert.deepEqual([bar.width, bar['border-top-color']], ['32px', accent], `${theme}: the short brass bar`);
    assert.match(bar['box-shadow'], /0px 0px 9px/, `${theme}: with its glow`);
    await hover(research.page, '.research-guide a:not([aria-current])');
    assert.match((await style(research.page, '.research-guide a:not([aria-current])', ['background-image'], '::before'))['background-image'], /^radial-gradient/, `${theme}: a hovered cell lights a soft pool`);
    await research.page.mouse.move(2, 2);
    const summary = research.page.locator('.pathway-detail > summary').first();
    await summary.scrollIntoViewIfNeeded();
    const closed = await style(research.page, '.pathway-detail > summary', ['content', 'transform', 'transition'], '::after');
    assert.deepEqual([closed.content, closed.transform], ['""', 'matrix(0.707107, -0.707107, 0.707107, 0.707107, 0, 0)'], `${theme}: the chevron points along the row`);
    const box = await rect(research.page, '.pathway-detail > summary');
    await summary.click();
    await research.page.waitForTimeout(400);
    assert.equal((await style(research.page, '.pathway-detail > summary', ['transform'], '::after')).transform, 'matrix(0.707107, 0.707107, -0.707107, 0.707107, 0, -2)', `${theme}: open, it turns down with its 2 px nudge`);
    assert.equal(await rect(research.page, '.pathway-detail > summary'), box, `${theme}: the chevron moves nothing`);
    await research.context.close();

    // FX off: the beam stands still, the focus light is off.
    const off = await open(theme, { fx: false });
    assert.equal(await off.page.locator('.planetary').getAttribute('data-focus-fx'), 'off', `${theme}: FX off turns the focus light off`);
    assert.equal((await beamTop(off.page))['transition-duration'], '0s', `${theme}: FX off, the beam does not slide`);
    await off.context.close();

    // Reduced motion: nothing slides or turns.
    const still = await open(theme, { reducedMotion: 'reduce', path: 'origins-study.html' });
    assert.equal((await style(still.page, '.segmented', ['transition-duration'], '::before'))['transition-duration'], '0s', `${theme}: reduced motion, the block does not slide`);
    await still.context.close();
    const stillScale = await open(theme, { reducedMotion: 'reduce' });
    assert.equal((await beamTop(stillScale.page))['transition-duration'], '0s', `${theme}: reduced motion, the beam does not slide`);
    assert.equal((await stillScale.page.evaluate(() => document.querySelector('.planetary').dataset.focusFx)), 'off', `${theme}: reduced motion turns the focus light off`);
    await stillScale.context.close();

    // Forced colours: no face, block, beam, cell fill or hint shadow; the chevron stays, as the disclosure's mark.
    const forced = await open(theme, { forcedColors: 'active' });
    assert.equal((await style(forced.page, '.planetary-materials > .button', ['background-image']))['background-image'], 'none', `${theme}: forced colours, no metal face`);
    assert.equal((await style(forced.page, '.mission-selector [aria-selected="true"]', ['background-image']))['background-image'], 'none', `${theme}: forced colours, no glass`);
    assert.equal((await beamTop(forced.page)).display, 'none', `${theme}: forced colours, no beam`);
    await forced.context.close();
    const forcedOrigins = await open(theme, { forcedColors: 'active', path: 'origins-study.html' });
    assert.equal((await style(forcedOrigins.page, '.segmented', ['display'], '::before')).display, 'none', `${theme}: forced colours, no sliding block`);
    assert.equal((await style(forcedOrigins.page, '#scene-hint', ['text-shadow']))['text-shadow'], 'none', `${theme}: forced colours, no hint shadow`);
    assert.equal((await style(forcedOrigins.page, '#progress', ['appearance']))['appearance'], 'auto', `${theme}: forced colours, the native slider`);
    await forcedOrigins.context.close();
    const forcedResearch = await open(theme, { forcedColors: 'active', path: 'research.html' });
    assert.equal((await style(forcedResearch.page, '.research-guide a[aria-current]', ['display'], '::before')).display, 'none', `${theme}: forced colours, no cell fill`);
    assert.equal((await style(forcedResearch.page, '.pathway-detail > summary', ['content'], '::after')).content, '""', `${theme}: forced colours keep the chevron`);
    await forcedResearch.context.close();

    // Phones: the contents toggle and Explore sit on the old soft drop shadow; no focus light.
    const phone = await open(theme, { width: 390, height: 844, isMobile: true, hasTouch: true, path: 'research.html' });
    const touch = await resolve(phone.page, '--obs-touch-shadow', 'box-shadow');
    // The toggle's old soft drop shadow (E043) is a 16 px shade under the contents band's foot (2026-11-26).
    const shade = await style(phone.page, '.research-guide[data-ready]', ['height', 'background-image', 'top'], '::after');
    assert.equal(shade.height, '16px', `${theme}: the shade under the phone contents band (${JSON.stringify(shade)})`);
    assert.match(shade['background-image'], /^linear-gradient\(rgba\((0, 0, 0, 0\.16|52, 42, 28, 0\.08)\)/, `${theme}: at the old shadow's alpha`);
    await phone.context.close();
    const phoneOrigins = await open(theme, { width: 390, height: 844, isMobile: true, hasTouch: true, path: 'origins-study.html' });
    assert.equal((await style(phoneOrigins.page, '#explore', ['box-shadow']))['box-shadow'], touch, `${theme}: Explore's shadow on phones`);
    await phoneOrigins.context.close();
  }
  assert.deepEqual(errors, []);
  console.log('Workspace light passed: planetary metal faces, steel hover, focus glow and glazed CI panel; sample-mission glass and brass wash; Origins sliding switch, metal hover, brass track, hint shadow and dark screen; contents bar cells and brass bar; pathway chevron; inspector accents and gold beam; FX off, reduced motion, forced colours and phones; both themes.');
} finally {
  await browser.close();
}
