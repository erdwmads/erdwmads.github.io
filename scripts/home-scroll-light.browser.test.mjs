// Home's brightness answers the scroll (owner, 2026-11-29: "as I scroll down it first lights up, then fades, then
// lights up again"; then, on the first fix, which set the blocks in early so the fade was over before anyone saw it:
// "there must be no pre-appearance at all: the name and the photo start dark and come out of the dark once"). The
// path's words and pictures (public/assets/js/home-path.js) wait at 0 below the window and each rises from 0 once as
// it is reached; the who block's shade pool and the other grounds come in with the scroll. Scrolling slowly down past
// the opening and back up twice with wheel steps, at 1504 x 900 (DPR 1.5) and 1440 x 900 in both themes:
// - every part of the who block and Current Focus is first seen dark (at most 5 %), only ever gets brighter while any
//   of it is in the window, and has come out to full once it has passed the line;
// - the opening's lockup, which fades with the scroll, has the same opacity at the same scroll going down and up (the
//   sky eases toward its scroll value since 2026-12-02, so a fast scroll never cuts it: home-sky-ease.browser);
// - a film of the window (every painted frame with its scroll offset, the effects field off so no dust moves) shows
//   the name, the affiliations and the portrait starting dark on the first pass (their contrast with the ground at most
//   35 % of its later value at the same scroll), never above that later value, and on the later passes at one
//   contrast per scroll position, with no dip at a constant scroll anywhere.
// Once more with the entrance playing first, as the owner saw it.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const sharp = require('sharp');
const base = process.env.SITE_TEST_URL || 'http://127.0.0.1:4322';
const browser = await chromium.launch({ headless: true, ...(process.env.EDGE_EXECUTABLE ? { executablePath: process.env.EDGE_EXECUTABLE } : {}) });

const PARTS = '.home-title .kicker, .home-title .masthead__meta, .home-lead, .home-interests, .home-actions, .identity-links, .home-portrait, .home-affiliation, .current-focus-section > :not(dl), .focus-list > div';

// In the page: the effective opacity of each part (its own, animations included, times its ancestors'), where it lies,
// the sky's and the lockup's opacity, and the scroll.
function sampleLight(selector) {
  const effective = el => { let o = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) o *= Number(getComputedStyle(e).opacity); return o; };
  const parts = [...document.querySelectorAll(selector)].map((el, i) => { const r = el.getBoundingClientRect(); return { i, seen: r.bottom > 0 && r.top < innerHeight && r.height > 0, passed: r.top < innerHeight * .8, opacity: +effective(el).toFixed(3) }; });
  const sky = document.querySelector('.home-opening__sky'), lockup = document.querySelector('.home-opening__lockup');
  return { y: Math.round(scrollY), parts, sky: +Number(getComputedStyle(sky).opacity).toFixed(3), lockup: +effective(lockup).toFixed(3) };
}

async function wheelPasses(page, height, onStep) {
  const openH = await page.evaluate(() => document.querySelector('.home-opening').getBoundingClientRect().height);
  const target = Math.round(openH + 500);
  await page.mouse.move(400, height / 2);
  for (let pass = 0; pass < 2; pass++) {
    while (await page.evaluate(() => scrollY) < target) { await page.mouse.wheel(0, 100); await onStep(); }
    await onStep(); await onStep();
    while (await page.evaluate(() => scrollY) > 0) { await page.mouse.wheel(0, -100); await onStep(); }
    await onStep(); await onStep();
  }
}

// From a film: per region, its contrast per 25 px scroll bin on the later passes (segments after the first down pass),
// their largest spread, the first pass against them (the first ratio, the largest excess), and the largest drop and
// recovery while the scroll stands still.
function filmLight(rows, key) {
  let prev = null, dir = 1, segment = 0;
  for (const r of rows) { if (prev !== null && r.y !== prev) { const d = Math.sign(r.y - prev); if (d !== dir) { dir = d; segment++; } } prev = r.y; r.segment = segment; }
  // Each frame's time since its scroll offset began. The first 80 ms at an offset are left out everywhere: a screencast
  // frame can carry the new offset before its picture does, and the scroll-driven sky and lockup follow a wheel step a
  // frame or two later.
  for (let i = 0, start = 0; i < rows.length; i++) { if (i && rows[i].y !== rows[i - 1].y) start = i; rows[i].settled = rows[i].t >= rows[start].t + 80; }
  const median = a => [...a].sort((p, q) => p - q)[Math.floor(a.length / 2)];
  const bins = new Map();
  for (const r of rows) { if (r[key] == null || !r.settled) continue; const b = Math.round(r.y / 25), e = bins.get(b) || new Map(); (e.get(r.segment) || e.set(r.segment, []).get(r.segment)).push(r[key]); bins.set(b, e); }
  let spread = 0, at = null; const rest = new Map();
  for (const [b, e] of bins) {
    const later = [...e.entries()].filter(([s]) => s >= 1).map(([, a]) => median(a));
    if (later.length) rest.set(b, median(later));
    if (later.length < 2) continue;
    const s = (Math.max(...later) - Math.min(...later)) / Math.max(1e-4, Math.max(...later));
    if (s > spread) { spread = s; at = b * 25; }
  }
  const firstRows = rows.filter(r => r.segment === 0 && r.settled && r[key] != null && rest.get(Math.round(r.y / 25)) > 0);
  const first = firstRows.map(r => r[key] / rest.get(Math.round(r.y / 25)));
  const worst = first.indexOf(Math.max(...first));
  const excessAt = firstRows[worst] && { y: firstRows[worst].y, ratios: firstRows.filter(r => r.y === firstRows[worst].y).map(r => +(r[key] / rest.get(Math.round(r.y / 25))).toFixed(3)) };
  // Dips are looked for in each run of frames at one scroll offset, on the median of each three frames: a lone frame
  // (the words' rise on the first pass moves their glyphs across pixel rows) is not a dip; a bright-dark-bright change
  // lasts many frames.
  let dip = 0, dipAt = null;
  for (let start = 0; start < rows.length;) {
    let end = start; while (end + 1 < rows.length && rows[end + 1].y === rows[start].y) end++;
    const run = rows.slice(start, end + 1).filter(r => r.settled).map(r => r[key]);
    const smooth = run.every(v => v != null) ? run.map((v, i) => i === 0 || i === run.length - 1 ? v : [run[i - 1], v, run[i + 1]].sort((p, q) => p - q)[1]) : [];
    for (let i = 0; i < smooth.length; i++) { let low = smooth[i]; for (let j = i + 1; j < smooth.length; j++) { low = Math.min(low, smooth[j]); const d = (smooth[i] - low) / Math.max(1e-4, smooth[i]); if (smooth[j] >= smooth[i] * .99 && d > dip) { dip = d; dipAt = { y: rows[start].y, pass: rows[start].segment, run: run.map(v => +(v * 1000).toFixed(2)) }; } } }
    start = end + 1;
  }
  return { spread, at, firstRatio: first[0], excess: Math.max(0, ...first.map(r => r - 1)), excessAt, dip, dipAt };
}

try {
  const summary = [];
  for (const [theme, width, height, dpr, entrance] of [['space', 1504, 900, 1.5, true], ['light', 1504, 900, 1.5, false], ['space', 1440, 900, 1, false], ['light', 1440, 900, 1, false]]) {
    const label = `${theme} ${width}@${dpr}${entrance ? ' after the entrance' : ''}`;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr });
    await context.addInitScript(({ t, entrance }) => { try { localStorage.setItem('mads-theme', t); if (!entrance) sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); } catch {} }, { t: theme, entrance });
    const page = await context.newPage();
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${base}/index.html`);
    await page.waitForFunction(() => { const g = document.querySelector('#cosmic-arrival'); return !g || g.dataset.state === 'complete'; }, null, { timeout: 20000 });
    await page.waitForTimeout(1600);
    const samples = [];
    await wheelPasses(page, height, async () => { for (let k = 0; k < 4; k++) { samples.push(await page.evaluate(sampleLight, PARTS)); await page.waitForTimeout(45); } });
    // Each part is first seen dark, never dims while in view, and has come out to full once it has passed the line.
    const last = new Map(), firstSeen = new Map(), passed = new Set();
    for (const s of samples) for (const p of s.parts) {
      if (p.passed) passed.add(p.i);
      if (!p.seen) continue;
      if (!firstSeen.has(p.i)) firstSeen.set(p.i, { opacity: p.opacity, y: s.y });
      const before = last.get(p.i);
      assert.ok(before === undefined || p.opacity >= before - .01, `${label}: part ${p.i} of the path dims while in view (${before} -> ${p.opacity} at scroll ${s.y})`);
      last.set(p.i, p.opacity);
    }
    for (const [i, seen] of firstSeen) assert.ok(seen.opacity <= .05, `${label}: part ${i} is first seen dark, not already showing (${seen.opacity} at scroll ${seen.y})`);
    for (const i of passed) assert.equal(last.get(i), 1, `${label}: part ${i} has come out to full`);
    // The scroll-linked layer: one opacity per scroll position (the sky eases instead: home-sky-ease.browser).
    for (const key of ['lockup']) {
      const at = new Map();
      for (const s of samples) { const v = at.get(s.y); if (v === undefined) at.set(s.y, s[key]); else assert.ok(Math.abs(v - s[key]) <= .02, `${label}: the ${key} has one opacity at scroll ${s.y} (${v} and ${s[key]})`); }
    }
    assert.deepEqual(errors, [], `${label}: page errors`);
    summary.push(`${label}: ${samples.length} samples, ${firstSeen.size} parts first seen dark, none dimmed, ${passed.size} out to full; the lockup follows the scroll`);
    await context.close();
  }

  // The film: every painted frame with its scroll offset, the effects field off (no dust, no drift).
  for (const [theme, width, height, dpr] of [['space', 1504, 900, 1.5], ['light', 1440, 900, 1]]) {
    const label = `film ${theme} ${width}@${dpr}`;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr });
    // FX stays on (the hold and the rise need it); what moves on its own is hidden or paused, so nothing moves in the
    // picture but the scroll and the path: the dust and meteors, the orrery's tracks, the sky's slow breathing, and the
    // header's gold orbit trace (components/header.css, a 12 s loop along the bar's foot, which at 1504 x 900 crosses
    // the name's top rows near scroll 900: by itself a 6 % spread between passes, 2026-12-09).
    await context.addInitScript(t => { try { localStorage.setItem('mads-theme', t); sessionStorage.setItem('mads-cosmic-arrival-v1', 'done'); } catch {} }, theme);
    const page = await context.newPage();
    await page.goto(`${base}/index.html`);
    // The plate develops over 1.8 s once it is whole (html[data-home-print]), the page's picture once the page is idle
    // (html.backdrop-ready): film after both.
    await page.waitForFunction(() => document.documentElement.dataset.homePrint && document.documentElement.classList.contains('backdrop-ready'), null, { timeout: 15000 });
    await page.waitForTimeout(2200);
    await page.addStyleTag({ content: '.ambient-space-layer, .ambient-meteor, .ui2046-system-orbit, .site-header::after { visibility: hidden !important; } .home-opening__sky { animation-play-state: paused, running, running !important; }' });
    // The film measures the path, so the ground under it must depend on the scroll alone: the sky goes back to its
    // scroll-linked fade (the easing that follows it a moment late, home-sky-ease.browser, stops).
    await page.evaluate(() => window.madsHomePath?.skyStop?.());
    // Regions at rest (below the window nothing is moving): the caption with the name line, the affiliations and the
    // portrait, each with the 18 px of its rise below it.
    const geo = await page.evaluate(() => {
      const r = sel => { const b = document.querySelector(sel).getBoundingClientRect(); return [b.left, b.top + scrollY, b.width, b.height]; };
      const [kx, ky, kw] = r('.home-title .kicker'), [mx, my, mw, mh] = r('.home-title .masthead__meta'), lead = r('.home-lead'), photo = r('.home-portrait img');
      return { name: [Math.min(kx, mx), ky, Math.max(kx + kw, mx + mw) - Math.min(kx, mx), my + mh + 20 - ky].map(Math.round), lead: [lead[0], lead[1], lead[2], lead[3] + 20].map(Math.round), photo: [photo[0], photo[1], photo[2], photo[3] + 20].map(Math.round) };
    });
    const cdp = await context.newCDPSession(page);
    const frames = [];
    cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => { frames.push({ y: Math.round(metadata.scrollOffsetY), t: metadata.timestamp * 1000, data }); cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {}); });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 85, maxWidth: width, maxHeight: height, everyNthFrame: 1 });
    await wheelPasses(page, height, () => page.waitForTimeout(180));
    await cdp.send('Page.stopScreencast');
    // On a busy machine the frames are delivered out of order (some 5 % of them, 2026-12-23), which read as the page
    // turning back and put the first pass among the later ones; their own times give the order they were painted in.
    frames.sort((p, q) => p.t - q.t);
    // The contrast of each region with its ground in each frame (the mean absolute deviation of its linear luminance
    // from its median), over the part of the region inside the window (at least 15 % of it): at one scroll offset that
    // part is the same on every pass, so the passes compare like with like.
    const linear = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; };
    const rows = [];
    for (const f of frames) {
      const image = sharp(Buffer.from(f.data, 'base64')); const { width: iw, height: ih } = await image.metadata();
      const scale = iw / width; const row = { y: f.y, t: f.t };
      for (const [key, [x, y, w, h]] of Object.entries(geo)) {
        const top = Math.round((y - f.y) * scale), left = Math.round(x * scale), ww = Math.round(w * scale), hh = Math.round(h * scale);
        const y0 = Math.max(0, top), y1 = Math.min(ih, top + hh);
        if (y1 - y0 < Math.max(12 * scale, hh * .15) || left + ww > iw) { row[key] = null; continue; }
        const { data, info } = await image.clone().extract({ left, top: y0, width: ww, height: y1 - y0 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        const L = []; for (let i = 0; i < data.length; i += info.channels) L.push(.2126 * linear(data[i]) + .7152 * linear(data[i + 1]) + .0722 * linear(data[i + 2]));
        const mid = [...L].sort((p, q) => p - q)[Math.floor(L.length / 2)];
        row[key] = L.reduce((m, v) => m + Math.abs(v - mid), 0) / L.length;
      }
      rows.push(row);
    }
    for (const key of ['name', 'lead', 'photo']) {
      const { spread, at, firstRatio, excess, excessAt, dip, dipAt } = filmLight(rows, key);
      assert.ok(firstRatio !== undefined && firstRatio <= .35, `${label}: the ${key} starts dark on the first pass (${firstRatio === undefined ? 'never measured' : (firstRatio * 100).toFixed(1) + ' % of its later contrast'})`);
      // Within what the later passes allow between themselves (the spread below, a few per cent from the frames' own
      // noise); a pre-appearance (the fault: full, then 35 %, then full) is many times that.
      assert.ok(excess <= .05, `${label}: the ${key} never shows brighter on the first pass than afterwards (${(excess * 100).toFixed(1)} % above, ${JSON.stringify(excessAt)})`);
      assert.ok(spread <= .05, `${label}: the ${key} has one contrast at one scroll on the later passes (spread ${(spread * 100).toFixed(1)} % at ${at})`);
      assert.ok(dip <= .03, `${label}: the ${key} never dips and recovers at a constant scroll (${(dip * 100).toFixed(1)} % ${JSON.stringify(dipAt)})`);
      summary.push(`${label}: ${key} first ${(firstRatio * 100).toFixed(1)} %, excess ${(excess * 100).toFixed(1)} %, later spread ${(spread * 100).toFixed(1)} %, dip ${(dip * 100).toFixed(1)} % (${rows.length} frames)`);
    }
    await context.close();
  }
  console.log(summary.join('\n'));
  console.log('Home scroll light passed: the path is first seen dark and comes out once; nothing seen dims as Home scrolls; the opening follows the scroll.');
} finally {
  await browser.close();
}
