// Hover and focus light fades (owner, 2026-11-29: "the oval highlight appears suddenly; can it fade in and fade out?").
// Every light pool, lit beam and glow that answers the pointer develops over 240 ms and leaves over 360 ms instead of
// switching: the controls draw them as layers that are always there, coloured by the registered --hl-* properties
// (00-tokens.css), or as pseudo-element layers whose opacity fades. For each control, in both themes: the moment the
// pointer arrives a CSS transition of the light's own property runs on the element or its layer, for 240 ms; the moment
// it leaves, one runs for 360 ms; and the light really changes (lit against rest). Keyboard focus lights the beam at once
// (no transition on the beam, only on its pool); reduced motion keeps at most a 120 ms fade; and no hover or focus rule
// in the stylesheet switches a gradient pool, except the entrance's immediate focus beam and the Research Log gate's
// word sweep (an animation). The transitions are read from the page's own animation list, so a slow frame in a headless
// browser cannot blur the result.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });

// What each control's light is: a registered colour on the element or a pseudo-element, an opacity, or a box-shadow.
const controls = [
  { page: 'index', selector: '.site-header .nav__links a:not([aria-current="page"])', read: 'opacity', pseudo: '::after', name: 'a header link' },
  { page: 'index', selector: '.site-header .theme-toggle', read: '--hl-pool', name: 'the theme toggle' },
  { page: 'index', selector: '.site-header .nav-log-gate', read: '--hl-pool', name: 'the Research Log gate' },
  { page: 'index', selector: '.obs-fx-settings', read: '--hl-pool', name: 'the effects button' },
  { page: 'index', selector: 'main .home-actions .button:not(.secondary)', read: '--hl-pool', name: 'Research' },
  { page: 'index', selector: 'main .home-actions .button.secondary', read: '--hl-pool', name: 'CV' },
  { page: 'research', selector: 'main .continue-reading a', read: '--hl-pool', name: 'a continue-reading link' },
  { page: 'contact', selector: '[data-email-compose]', read: '--hl-pool', name: 'Write an email' },
  { page: 'contact', selector: '[data-email-copy]', read: '--hl-pool', name: 'Copy address' },
  { page: 'contact', selector: '.contact-callout', read: '--hl-pool', name: 'the address callout' },
  { page: 'paper-shelf', selector: '.paper-filter[aria-pressed="false"]', read: '--hl-pool', name: 'a filter' },
  { page: 'paper-shelf', selector: '.paper-copy', read: '--hl-pool', name: 'Copy reference' },
  { page: 'paper-shelf', selector: '.paper-card', read: 'opacity', pseudo: '::after', name: 'a paper record' },
  { page: 'photography', selector: '.photo-layout-switch button[aria-pressed="false"]', read: '--hl-pool', name: 'Contact sheet' },
  { page: 'photography', selector: '.obs-present-launch', read: '--hl-pool', name: 'Present photographs' },
  { page: 'photography', selector: '.photo-tile', read: 'box-shadow', name: 'a photograph' },
  { page: 'research', selector: '.research-guide a:not([aria-current])', read: '--hl-pool', pseudo: '::before', name: 'a contents cell' },
  { page: 'cv', selector: '.cv-edu-card', read: 'opacity', pseudo: '::after', name: 'a CV record' },
  { page: '404', selector: '.archive-index', read: 'opacity', pseudo: '::after', target: '.archive-index .ledger__detail', name: 'the 404 index' }
];

// In the page: the CSS transitions now running on the control (or its layer), and its light as a value.
function lightOf({ selector, read, pseudo }) {
  const el = document.querySelector(selector);
  const transitions = el.getAnimations({ subtree: true })
    .filter(a => a instanceof CSSTransition && a.effect.target === el && (a.effect.pseudoElement || null) === (pseudo || null))
    .map(a => ({ property: a.transitionProperty, duration: Number(a.effect.getTiming().duration), state: a.playState }));
  const s = getComputedStyle(el, pseudo || null);
  const value = read === 'opacity' ? s.opacity : read === 'box-shadow' ? s.boxShadow : s.getPropertyValue(read).trim();
  return { transitions, value };
}

async function openPage(context, name) {
  const page = await context.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(`${base}/${name}.html`);
  await page.waitForLoadState('load');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
  return { page, errors };
}

// Pointer in, then out: the transition that starts on each move, and the light at rest, lit and after.
async function measure(page, control) {
  const target = page.locator(control.target || control.selector).first();
  await target.scrollIntoViewIfNeeded();
  await page.mouse.move(2, 2);
  await page.waitForTimeout(700);
  const rest = await page.evaluate(lightOf, control);
  const box = await target.boundingBox();
  await page.mouse.move(box.x + Math.min(box.width / 2, 60), box.y + box.height / 2);
  const into = await page.evaluate(lightOf, control);
  await page.waitForTimeout(650);
  const lit = await page.evaluate(lightOf, control);
  await page.mouse.move(2, 2);
  const out = await page.evaluate(lightOf, control);
  await page.waitForTimeout(800);
  const after = await page.evaluate(lightOf, control);
  const running = (state, property) => state.transitions.find(t => t.property === property && t.state === 'running');
  return { rest, lit, after, in: running(into, control.read), out: running(out, control.read) };
}

try {
  const results = [];
  for (const theme of ['space', 'light']) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await context.addInitScript(t => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); localStorage.setItem('mads-theme', t); } catch {} }, theme);
    const pages = {};
    for (const control of controls) {
      pages[control.page] ??= await openPage(context, control.page);
      const { page } = pages[control.page];
      const label = `${theme}: ${control.name}`;
      assert.ok(await page.locator(control.selector).count(), `${label}: present`);
      const m = await measure(page, control);
      assert.notEqual(m.lit.value, m.rest.value, `${label}: the pointer lights it (${m.rest.value} -> ${m.lit.value})`);
      assert.equal(m.after.value, m.rest.value, `${label}: and it returns to rest`);
      assert.equal(m.in?.duration, 240, `${label}: the light fades in over 240 ms (${JSON.stringify(m.in)})`);
      assert.equal(m.out?.duration, 360, `${label}: and fades out over 360 ms (${JSON.stringify(m.out)})`);
      results.push(`${label}: ${control.read}${control.pseudo || ''} in ${m.in.duration} ms, out ${m.out.duration} ms`);
    }
    for (const { errors } of Object.values(pages)) assert.deepEqual(errors, [], `${theme}: page errors`);

    // Keyboard focus: the beam lights at once (no transition on it), its pool develops over 240 ms.
    const { page } = pages.index;
    const button = 'main .home-actions .button:not(.secondary)';
    await page.mouse.move(2, 2);
    await page.locator(button).evaluate(el => el.blur());
    await page.waitForTimeout(700);
    const focus = await page.locator(button).evaluate(el => {
      el.focus({ focusVisible: true });
      const transitions = el.getAnimations().filter(a => a instanceof CSSTransition && a.playState === 'running').map(a => [a.transitionProperty, Number(a.effect.getTiming().duration)]);
      return { visible: el.matches(':focus-visible'), beam: getComputedStyle(el).getPropertyValue('--hl-a').trim(), transitions };
    });
    assert.ok(focus.visible, `${theme}: the button shows keyboard focus`);
    assert.ok(!focus.transitions.some(([property]) => ['--hl-a', '--hl-b', 'border-bottom-color'].includes(property)), `${theme}: the focus beam has no fade (${JSON.stringify(focus.transitions)})`);
    assert.notEqual(focus.beam, 'rgba(0, 0, 0, 0)', `${theme}: the focus beam is lit at once (${focus.beam})`);
    assert.ok(focus.transitions.some(([property, duration]) => property === '--hl-pool' && duration === 240), `${theme}: its pool fades in (${JSON.stringify(focus.transitions)})`);
    await page.locator(button).evaluate(el => el.blur());
    await context.close();
  }

  // Reduced motion: at most a 120 ms fade, and the light still answers.
  const reduced = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await reduced.addInitScript(() => { try { sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); } catch {} });
  const { page: calm } = await openPage(reduced, 'index');
  for (const control of controls.filter(c => c.page === 'index')) {
    const m = await measure(calm, control);
    for (const [move, t] of [['in', m.in], ['out', m.out]]) assert.ok(!t || t.duration <= 120, `reduced motion: ${control.name} fades ${move} within 120 ms (${JSON.stringify(t)})`);
    assert.notEqual(m.lit.value, m.rest.value, `reduced motion: ${control.name} still lights`);
  }
  // No hover or focus rule switches a gradient pool or beam outright.
  const switched = await calm.evaluate(() => {
    const out = [];
    const walk = rules => { for (const rule of rules) { if (rule.cssRules && !(rule instanceof CSSStyleRule)) walk(rule.cssRules); else if (rule instanceof CSSStyleRule && /:(hover|focus-visible)/.test(rule.selectorText.replace(/:not\([^)]*\)/g, ''))) { const s = rule.style; if (/gradient/.test(s.getPropertyValue('background-image') || s.getPropertyValue('background'))) out.push(rule.selectorText); } } };
    for (const sheet of document.styleSheets) { try { walk(sheet.cssRules); } catch {} }
    return out;
  });
  const allowed = [/^\.arrival-skip:focus-visible$/, /\.nav-log-gate__copy > strong$/];
  assert.deepEqual(switched.filter(selector => !allowed.some(re => re.test(selector))), [], 'hover and focus rules recolour layers instead of switching gradients');
  await reduced.close();

  // The entrance's Skip intro: its beam (::before) and its pool (::after) fade too.
  const entrance = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const { page: gate } = await openPage(entrance, 'index');
  assert.ok(await gate.locator('#cosmic-arrival[open]').count(), 'the entrance is open');
  for (const part of [{ read: 'opacity', pseudo: '::before', name: 'Skip intro beam' }, { read: '--hl-pool', pseudo: '::after', name: 'Skip intro pool' }]) {
    const m = await measure(gate, { selector: '#arrival-skip', ...part });
    assert.equal(m.in?.duration, 240, `${part.name} fades in over 240 ms (${JSON.stringify(m.in)})`);
    assert.equal(m.out?.duration, 360, `${part.name} fades out over 360 ms (${JSON.stringify(m.out)})`);
    results.push(`entrance: ${part.name}: in ${m.in.duration} ms, out ${m.out.duration} ms`);
  }
  await entrance.close();
  console.log(results.join('\n'));
  console.log('Hover fade passed: pools, beams and glows fade in over 240 ms and out over 360 ms in both themes; the focus beam is immediate; reduced motion keeps at most 120 ms; no hover rule switches a gradient.');
} finally {
  await browser.close();
}
