import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { readShell } from './lib/site-paths.mjs';

const source = fs.readFileSync(new URL('../public/assets/js/site-header.js', import.meta.url), 'utf8');
const read = (path) => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
function setup({ missingToggle = false, failInitialization = false, reduced = false, animations = null } = {}) {
  const listeners = new Map();
  const rootAttributes = new Map();
  const classes = new Set();
  const document = {
    activeElement: null,
    documentElement: {
      setAttribute: (key, value) => rootAttributes.set(key, value),
      removeAttribute: (key) => rootAttributes.delete(key),
      classList: {
        add: (name) => classes.add(name),
        contains: (name) => classes.has(name),
        remove: (name) => classes.delete(name),
        toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
      },
    },
    addEventListener: (name, callback) => listeners.set(`document:${name}`, callback),
  };
  const attributes = new Map();
  const toggle = {
    setAttribute: (key, value) => attributes.set(key, value),
    getAttribute: (key) => attributes.get(key),
    addEventListener: (name, callback) => listeners.set(`toggle:${name}`, callback),
    focus: () => { document.activeElement = toggle; },
  };
  const link = { getAttribute: () => null, hasAttribute: () => false };
  const navigation = {
    addEventListener: (name, callback) => listeners.set(`navigation:${name}`, callback),
    contains: (element) => element === link,
    inert: false,
    ...(animations ? { getAnimations: () => typeof animations === 'function' ? animations() : animations } : {}),
  };
  const media = { matches: true, addEventListener() { if (failInitialization) throw new Error('initialization interrupted'); } };
  document.querySelector = (selector) => selector === '[data-nav-toggle]' ? (missingToggle ? null : toggle) : navigation;
  const motion = { matches: reduced, addEventListener() {} };
  const window = { matchMedia: (query) => /reduce/.test(query) ? motion : media, addEventListener: (name, callback) => listeners.set(`window:${name}`, callback) };
  const timers = [];
  const context = vm.createContext({ document, window, AbortController, Promise, setTimeout: (callback) => timers.push(callback), getComputedStyle: (element) => ({ opacity: element.opacity }) });
  const run = () => vm.runInContext(source, context);
  let error;
  try { run(); } catch (caught) { error = caught; }
  const clickLink = (options = {}) => listeners.get('navigation:click')({ target: { closest: () => link }, button: 0, ...options });
  return { document, window, toggle, link, navigation, rootAttributes, error, run, clickLink, listeners, timers, open: () => listeners.get('toggle:click')(), isOpen: () => classes.has('mobile-nav-open'), isClosing: () => classes.has('mobile-nav-closing') };
}

test('navigation becomes collapsible only after successful initialization', () => {
  assert.equal(setup().rootAttributes.has('data-nav-ready'), true);
  assert.equal(setup({ missingToggle: true }).rootAttributes.has('data-nav-ready'), false);
  const interrupted = setup({ failInitialization: true });
  assert.match(interrupted.error.message, /initialization interrupted/);
  assert.equal(interrupted.rootAttributes.has('data-nav-ready'), false);
});

for (const options of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }, { defaultPrevented: true }]) {
  test(`a non-navigation click preserves the open menu: ${JSON.stringify(options)}`, () => {
    const header = setup();
    header.open();
    header.document.activeElement = header.link;
    header.clickLink(options);
    assert.equal(header.isOpen(), true);
    assert.equal(header.document.activeElement, header.link);
  });
}

test('closing a focused navigation link moves focus to the visible toggle', () => {
  const header = setup();
  header.open();
  header.document.activeElement = header.link;
  header.clickLink();
  assert.equal(header.isOpen(), false);
  assert.equal(header.document.activeElement, header.toggle);
});

test('Escape closes navigation and restores toggle focus', () => {
  const header = setup();
  header.open();
  header.listeners.get('document:keydown')({ key: 'Escape' });
  assert.equal(header.isOpen(), false);
  assert.equal(header.document.activeElement, header.toggle);
});

test('a second run replaces the first controller and leaves the navigation ready and closed', () => {
  const header = setup();
  const first = header.window.__madsSiteHeaderAbort;
  header.open();
  header.run();
  assert.equal(first.signal.aborted, true);
  assert.notEqual(header.window.__madsSiteHeaderAbort, first);
  assert.equal(header.window.__madsSiteHeaderAbort.signal.aborted, false);
  assert.equal(header.rootAttributes.has('data-nav-ready'), true);
  assert.equal(header.isOpen(), false);
});

// Closing (2026-12-02, the phone menu's items leave in turn, components/header.css): from the Menu button, Escape or a
// link, html.mobile-nav-closing keeps the sheet shown and inert until every nav-sheet-out animation has finished (or a
// second at most); reopening, any other close, reduced motion or a sheet without those animations folds it at once.
function leaving() {
  let finish;
  const finished = new Promise((resolve) => { finish = resolve; });
  return { animations: [{ animationName: 'nav-sheet-in', finished: new Promise(() => {}) }, { animationName: 'nav-sheet-out', finished }], finish: () => { finish(); return finished.then(() => new Promise((resolve) => setImmediate(resolve))); } };
}

test('the Menu button closes the sheet in turn: shown and inert until its items have left', async () => {
  const out = leaving();
  const header = setup({ animations: out.animations });
  header.open();
  assert.equal(header.isOpen(), true);
  header.open();
  assert.deepEqual([header.isOpen(), header.isClosing(), header.navigation.inert, header.toggle.getAttribute('aria-expanded')], [false, true, true, 'false']);
  await out.finish();
  assert.deepEqual([header.isClosing(), header.navigation.inert], [false, false]);
});

test('Escape and a link close in turn too; the fallback timer folds the sheet if the animations never finish', () => {
  for (const close of [(header) => header.listeners.get('document:keydown')({ key: 'Escape' }), (header) => header.clickLink()]) {
    const header = setup({ animations: [{ animationName: 'nav-sheet-out', finished: new Promise(() => {}) }] });
    header.open();
    close(header);
    assert.deepEqual([header.isOpen(), header.isClosing()], [false, true]);
    header.timers.forEach((timer) => timer());
    assert.deepEqual([header.isClosing(), header.navigation.inert], [false, false]);
  }
});

test('reopening while the items leave shows the sheet again, and the old close never folds it', async () => {
  const out = leaving();
  const header = setup({ animations: out.animations });
  header.open();
  header.open();
  header.open();
  assert.deepEqual([header.isOpen(), header.isClosing(), header.navigation.inert], [true, false, false]);
  await out.finish();
  header.timers.forEach((timer) => timer());
  assert.deepEqual([header.isOpen(), header.isClosing()], [true, false]);
});

test('a close, a reopen and a second close: the first close never folds the second', async () => {
  const first = leaving(), second = leaving(), queue = [first.animations, second.animations];
  const header = setup({ animations: () => queue[0] });
  header.open();
  header.open();
  const firstTimer = header.timers.length - 1;
  queue.shift();
  header.open();
  header.open();
  await first.finish();
  header.timers[firstTimer]();
  assert.deepEqual([header.isClosing(), header.navigation.inert], [true, true], 'the second close still runs');
  await second.finish();
  assert.deepEqual([header.isClosing(), header.navigation.inert], [false, false]);
});

test('a soft navigation from a sheet link lets the leave finish', async () => {
  const out = leaving();
  const header = setup({ animations: out.animations });
  header.open();
  header.clickLink();
  header.listeners.get('window:mads:soft-nav-ready')(new Event('mads:soft-nav-ready'));
  assert.equal(header.isClosing(), true);
  await out.finish();
  assert.equal(header.isClosing(), false);
});

test('an item still coming in leaves from where it is, and the next fold forgets it', async () => {
  const style = new Map(), item = { opacity: '0.4', style: { setProperty: (key, value) => style.set(key, value), removeProperty: (key) => style.delete(key) } };
  const out = leaving(), arriving = { animationName: 'nav-sheet-in', effect: { target: item }, finished: new Promise(() => {}) };
  // As in a browser, the entrance runs only while the open class is set: removing it cancels the animation.
  let header = null;
  header = setup({ animations: () => header?.isOpen() ? [arriving] : out.animations });
  header.open();
  header.open();
  assert.equal(style.get('--sheet-from'), '0.4');
  await out.finish();
  assert.equal(style.has('--sheet-from'), false);
});

test('reduced motion, a wider window, pageshow, a soft navigation and a sheet without the animations fold at once', () => {
  const cases = [
    [{ reduced: true, animations: leaving().animations }, (header) => header.open()],
    [{ animations: leaving().animations }, (header) => header.listeners.get('window:pageshow')({ persisted: true })],
    [{ animations: leaving().animations }, (header) => header.listeners.get('window:mads:soft-nav-ready')(new Event('mads:soft-nav-ready'))],
    [{}, (header) => header.open()],
  ];
  for (const [options, close] of cases) {
    const header = setup(options);
    header.open();
    close(header);
    assert.deepEqual([header.isOpen(), header.isClosing(), header.navigation.inert], [false, false, false], JSON.stringify(options));
  }
});

// The brand's entrance (brand-mark.js, 2026-12-02) is decided here, before the first paint: html.brand-landing only
// when it has not played this session, FX is not stored as off and motion is allowed; a storage error leaves it off.
function brandLanding({ landed = null, fx = null, reduced = false, storageThrows = false } = {}) {
  const classes = new Set();
  const element = { setAttribute() {}, removeAttribute() {}, classList: { add: (name) => classes.add(name), contains: (name) => classes.has(name), remove: (name) => classes.delete(name), toggle() {} } };
  const storage = (values) => ({ getItem: (key) => { if (storageThrows) throw new Error('blocked'); return values[key] ?? null; } });
  const context = vm.createContext({
    document: { documentElement: element, querySelector: () => null, addEventListener() {} },
    window: { matchMedia: (query) => ({ matches: reduced && /reduce/.test(query) }) },
    sessionStorage: storage({ 'mads-brand-landed-v1': landed }),
    localStorage: storage({ madsAmbientFxEnabled: fx }),
    AbortController
  });
  vm.runInContext(source, context);
  return classes.has('brand-landing');
}

test('the brand entrance waits before the first paint only when it will play', () => {
  assert.equal(brandLanding(), true, 'first page of the session');
  assert.equal(brandLanding({ fx: '1' }), true, 'FX stored as on');
  assert.equal(brandLanding({ landed: 'done' }), false, 'already played this session');
  assert.equal(brandLanding({ fx: '0' }), false, 'FX stored as off');
  assert.equal(brandLanding({ reduced: true }), false, 'reduced motion');
  assert.equal(brandLanding({ storageThrows: true }), false, 'storage blocked');
});

test('the header controller is inlined right after the header and runs once per page load', () => {
  const shell = readShell();
  assert.match(shell, /import siteHeaderSource from "\.\.\/\.\.\/public\/assets\/js\/site-header\.js\?raw";/);
  assert.match(shell, /<\/header>\s*<script is:inline data-site-header set:html=\{siteHeaderSource\}><\/script>\s*<main\b/);
  const navigation = read('../public/assets/js/legacy-navigation.js');
  // Soft navigation re-runs only data-page-script scripts; the inline header controller never carries the attribute.
  assert.ok(navigation.includes(`nextDoc.querySelectorAll('body script[data-page-script], body script[type="module"][src]')`),'soft navigation must not re-run the header controller or the entrance opener');
  assert.doesNotMatch(shell, /data-site-header[^>]*data-page-script|data-page-script[^>]*data-site-header/);
  assert.equal(navigation.includes('assets/js/site-header.js'), false, 'site-header.js is no longer a soft-navigation script');
  assert.equal(read('../src/data/site.ts').includes('assets/js/site-header.js'), false, 'site-header.js must not also load as an external script');
});
