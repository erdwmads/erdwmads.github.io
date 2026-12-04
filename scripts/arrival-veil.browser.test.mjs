// The entrance's words without a veil (owner, 2026-11-29: "behind the text on the left there is a black veil; did you
// leave it on purpose?"). The name, the imprint and the question lie straight on the scene: nothing under them draws a
// box or an edge, and the dust passes behind them; their own halo (--obs-arrival-shadow, hugging the glyphs) keeps them
// legible. With the clock paused at each phase in which the words show (the dust, its brightest pass behind the
// question, the Solar System, the hand-over to the Earth), the background under the glyphs (the frame with the words
// made transparent, their halo kept) is measured: the question and the imprint keep 4.5:1 and the name 3:1 against its
// 95th percentile. Over a flat grey ground (the scene hidden) nothing under the words changes the grey by more than
// 1.5/255 between neighbouring 4 px cells, so no layer under them has an edge (the veil of 2026-11-18 had a 32 px right
// edge and a 24 px top edge). Screenshots are analysed in a blank page of the same browser (a canvas).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });
// The name's gold grain (2026-12-04) is a mark, not a glyph: hidden with the words.
const hide = '.arrival-signature, .arrival-signature * { color: transparent !important; border-color: transparent !important; } .name-grain::before { visibility: hidden !important; }';

// In the blank page: decode PNGs (base64) into luminance and grey arrays.
const decoder = `window.decode = async (png) => {
  const image = new Image(); image.src = 'data:image/png;base64,' + png; await image.decode();
  const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height;
  const context = canvas.getContext('2d', { willReadFrequently: true }); context.drawImage(image, 0, 0);
  const data = context.getImageData(0, 0, image.width, image.height).data;
  const linear = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  const lum = new Float32Array(image.width * image.height), grey = new Float32Array(image.width * image.height);
  for (let i = 0, p = 0; i < data.length; i += 4, p++) { lum[p] = .2126 * linear(data[i]) + .7152 * linear(data[i + 1]) + .0722 * linear(data[i + 2]); grey[p] = (data[i] + data[i + 1] + data[i + 2]) / 3; }
  return { width: image.width, height: image.height, lum, grey };
};`;

// In the blank page: for each line, the contrast of its colour against the 95th percentile of the ground under its glyphs.
async function contrast({ shown, bare, lines }) {
  const [A, B] = [await window.decode(shown), await window.decode(bare)];
  const linear = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
  return lines.map(({ name, box, colour }) => {
    const under = [];
    for (let y = Math.max(0, box[1]); y < Math.min(B.height, box[3]); y++) for (let x = Math.max(0, box[0]); x < Math.min(B.width, box[2]); x++) {
      const i = y * B.width + x; if (Math.abs(A.lum[i] - B.lum[i]) > .05) under.push(B.lum[i]);
    }
    under.sort((p, q) => p - q);
    const ground = under[Math.floor(under.length * .95)] ?? 0;
    const [r, g, b] = colour.match(/[\d.]+/g).slice(0, 3).map(Number);
    const text = .2126 * linear(r) + .7152 * linear(g) + .0722 * linear(b);
    return { name, glyphs: under.length, ratio: (Math.max(text, ground) + .05) / (Math.min(text, ground) + .05) };
  });
}

// In the blank page: the largest grey step between neighbouring 4 px cells in a region.
async function largestStep({ png, region }) {
  const img = await window.decode(png);
  const cell = (x, y) => { let s = 0; for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) s += img.grey[(y + dy) * img.width + x + dx]; return s / 16; };
  const [x0, y0, x1, y1] = region; let step = 0, at = null;
  for (let y = y0; y + 8 <= Math.min(y1, img.height); y += 4) for (let x = x0; x + 8 <= Math.min(x1, img.width); x += 4) {
    const c = cell(x, y), d = Math.max(Math.abs(cell(x + 4, y) - c), Math.abs(cell(x, y + 4) - c));
    if (d > step) { step = d; at = [x, y]; }
  }
  return { step, at };
}

async function openEntrance(theme, width, height) {
  const phone = width < 700;
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone });
  await context.addInitScript(t => { try { localStorage.setItem('mads-theme', t); } catch {} }, theme);
  const lab = await context.newPage();
  await lab.evaluate(decoder);
  const page = await context.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.clock.install();
  await page.goto(`${base}/index.html`);
  await page.waitForFunction(() => document.querySelector('#cosmic-arrival')?.dataset.state === 'playing', null, { timeout: 20000 });
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
  return { context, page, lab, errors };
}

// Advance the paused clock until the entrance reaches the scene progress of time fraction t.
async function reach(page, t) {
  const target = t * t * (3 - 2 * t);
  for (let i = 0; i < 2000; i++) {
    if (await page.evaluate(() => Number(document.querySelector('#cosmic-arrival').dataset.progress)) >= target - 1e-4) break;
    await page.clock.runFor(16);
  }
  await page.waitForTimeout(120);
}

try {
  const report = [];
  for (const [theme, width, height] of [['space', 1504, 900], ['light', 1440, 900], ['space', 390, 844]]) {
    const { context, page, lab, errors } = await openEntrance(theme, width, height);
    // The halo is the words' own shadow; nothing else lies under them.
    const layers = await page.evaluate(() => ['::before', '::after'].map(p => getComputedStyle(document.querySelector('.arrival-signature'), p).content));
    assert.deepEqual(layers, ['none', 'none'], `${theme} ${width}: no layer under the words`);
    for (const t of [.12, .25, .28, .3, .32, .4, .5, .56]) {
      await reach(page, t);
      const geo = await page.evaluate(() => {
        const opacity = Number(getComputedStyle(document.querySelector('.arrival-signature')).opacity);
        return [['name', '.arrival-name', 3], ['imprint', '.arrival-imprint', 4.5], ['question', '#arrival-question', 4.5]].map(([name, sel, floor]) => {
          const el = document.querySelector(sel); const r = document.createRange(); r.selectNodeContents(el); const b = r.getBoundingClientRect();
          return { name, floor, box: [b.left, b.top, b.right, b.bottom].map(Math.round), colour: getComputedStyle(el).color, shown: opacity * Number(getComputedStyle(el).opacity) };
        });
      });
      const lines = geo.filter(line => line.shown >= .9);
      if (!lines.length) continue;
      const shown = (await page.screenshot()).toString('base64');
      const style = await page.addStyleTag({ content: hide });
      await page.waitForTimeout(60);
      const bare = (await page.screenshot()).toString('base64');
      await style.evaluate(el => el.remove());
      for (const result of await lab.evaluate(contrast, { shown, bare, lines })) {
        const floor = lines.find(line => line.name === result.name).floor;
        assert.ok(result.glyphs > 200, `${theme} ${width} t=${t}: ${result.name} glyphs found (${result.glyphs})`);
        assert.ok(result.ratio >= floor, `${theme} ${width} t=${t}: the ${result.name} keeps ${floor}:1 over the scene (${result.ratio.toFixed(2)}:1)`);
        report.push(`${theme} ${width} t=${t} ${result.name} ${result.ratio.toFixed(2)}:1`);
      }
    }
    // No edge: over a flat grey ground with the scene hidden, the words transparent and their halo off.
    await reach(page, .3);
    await page.addStyleTag({ content: `${hide} .arrival-signature { text-shadow: none !important; } #arrival-universe, .arrival-bottom, .celestial-labels { visibility: hidden !important; } #cosmic-arrival { background: rgb(128, 128, 128) !important; }` });
    await page.waitForTimeout(60);
    // The region: from the window's left edge to 200 px past the words (within the page, short of the scrollbar's gutter).
    const { sig, page: pageWidth } = await page.evaluate(() => { const r = document.querySelector('.arrival-signature').getBoundingClientRect(); return { sig: [r.left, r.top, r.right, r.bottom].map(Math.round), page: Math.floor(document.documentElement.getBoundingClientRect().width) }; });
    const region = [0, Math.max(0, sig[1] - 60), Math.min(sig[2] + 200, pageWidth), sig[3] + 160];
    const { step, at } = await lab.evaluate(largestStep, { png: (await page.screenshot()).toString('base64'), region });
    assert.ok(step <= 1.5, `${theme} ${width}: no edge under the words on a flat ground (largest step ${step.toFixed(2)}/255 at ${at})`);
    report.push(`${theme} ${width}: largest step on the flat ground ${step.toFixed(2)}/255`);
    assert.deepEqual(errors, [], `${theme} ${width}: page errors`);
    await context.close();
  }
  console.log(report.join('\n'));
  console.log('Arrival veil passed: no layer or edge under the entrance words, the dust passes behind them, and their halo keeps 4.5:1 (3:1 for the name) through every phase in which they show.');
} finally {
  await browser.close();
}
