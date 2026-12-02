// Accretion (Origins, at the opening of the study; owner approval "都照建議", 2026-12-02): fine gold dust drifts in on a
// flattened spiral, like a disc, settles core first into a small body and compacts into it, once per visit to the page.
// Loaded by src/scripts/feature-loader.js on a page with [data-accretion]; the body and its outline are shared with the
// resting drawing in src/pages/origins-study.astro (./accretion-body.js). An illustration, not a measurement: its caption
// says so. It never touches the Origins scene or its loader.
// - Once the stage is half in view, the page has loaded and the scene beside it is ready (or 4 s after load), the dust
//   gathers (about 2 s); then the canvas is cleared and nothing is drawn: the resting body is the SVG under it, which
//   takes the theme by itself. Until then the body waits unseen (the reveal circle at 0).
// - A mouse or pen over it, or a tap, loosens ten grains from its upper surface, a little larger than the dust; they lift,
//   drift and fall back into their pits within about a second, and drawing stops again.
// - Reduced motion, FX off or low power: the resting body at once, no dust, no loosening.
// data-accretion on the root: "waiting" (taken over, not yet seen), "gathering", "rest"; data-loose while grains are out.
import { BODY, STAGE, outline, seeded, shade } from './accretion-body.js';

const root = document.documentElement;
const SVG_NS = 'http://www.w3.org/2000/svg';
const LEAD = .2, F0 = 1.5, F1 = 2.05, END = 2.3, MAX_GRAINS = 2400, LOOSE = 10;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = (u) => (u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

const probe = document.createElement('canvas').getContext('2d');
function rgbOf(value, fallback) {
  if (!probe || !value) return fallback;
  probe.fillStyle = '#000';
  probe.fillStyle = value;
  const v = probe.fillStyle;
  if (v[0] === '#') return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16));
  const m = v.match(/[\d.]+/g);
  return m ? m.slice(0, 3).map(Number) : fallback;
}

function mount(figure) {
  const stage = figure.querySelector('.accretion__stage'), canvas = figure.querySelector('canvas'), svg = figure.querySelector('svg');
  const reveal = svg?.querySelector('.accretion__reveal'), pits = svg?.querySelector('.accretion__pits');
  if (!stage || !canvas || !reveal || !pits) return () => {};
  const events = new AbortController(), { signal } = events;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const quiet = () => !motion.matches || root.classList.contains('ambient-fx-disabled') || root.classList.contains('mads-power-low');
  const ctx = canvas.getContext('2d');
  let raf = 0, visible = false, seen = false, G = null;
  const phase = (value) => { figure.dataset.accretion = value; };
  const showBody = (r) => reveal.setAttribute('r', r);
  const clear = () => { if (G) ctx.clearRect(0, 0, G.W, G.H); };

  // Geometry at the stage's present size: every inked pixel of the body is a grain's home (at most MAX_GRAINS of them).
  function build() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const DPR = Math.min(2, Math.max(1, devicePixelRatio || 1));
    const W = Math.round(rect.width * DPR), H = Math.round(rect.height * DPR), k = W / STAGE.w;
    canvas.width = W; canvas.height = H;
    const off = document.createElement('canvas'); off.width = W; off.height = H;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.beginPath();
    outline().forEach(([x, y], i) => (i ? o.lineTo(x * k, y * k) : o.moveTo(x * k, y * k)));
    o.closePath(); o.fill();
    const ink = o.getImageData(0, 0, W, H).data, homes = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = ink[(y * W + x) * 4 + 3]; if (a > 12) homes.push([x, y, a / 255]); }
    // A random draw of the homes, not every n-th, so the settled dust never lines up in rows.
    const rnd = seeded(), N = Math.min(homes.length, MAX_GRAINS), weight = Math.min(2.2, homes.length / Math.max(1, N));
    for (let i = 0; i < N; i++) { const j = i + Math.floor(rnd() * (homes.length - i)); [homes[i], homes[j]] = [homes[j], homes[i]]; }
    const g = { W, H, k, DPR, N, weight, rnd, hx: new Float32Array(N), hy: new Float32Array(N), ha: new Float32Array(N), hh: new Float32Array(N),
      sx: new Float32Array(N), sy: new Float32Array(N), t0: new Float32Array(N), du: new Float32Array(N), th: new Float32Array(N), af: new Float32Array(N), br: new Uint8Array(N),
      A: new Float32Array(W * H), B: new Float32Array(W * H), img: ctx.createImageData(W, H) };
    const cx = BODY.cx * k, cy = BODY.cy * k, rim = BODY.r * k * 1.25, laneX = cx + 26 * k, laneY = cy - 4 * k, tilt = -.16;
    for (let i = 0; i < N; i++) {
      const [x, y, a] = homes[i];
      g.hx[i] = x; g.hy[i] = y; g.ha[i] = a; g.hh[i] = shade(x / k, y / k);
      let px, py, guard = 0;
      do {
        if (rnd() < .78) {
          const u = gauss(rnd) * 30 * k, v = gauss(rnd) * 6 * k;
          px = laneX + u * Math.cos(tilt) - v * Math.sin(tilt); py = laneY + u * Math.sin(tilt) + v * Math.cos(tilt);
        } else { px = (6 + rnd() * (STAGE.w - 12)) * k; py = (5 + rnd() * (STAGE.h - 10)) * k; }
      } while ((px < 4 * k || px > W - 4 * k || py < 4 * k || py > H - 4 * k) && guard++ < 20);
      g.sx[i] = px; g.sy[i] = py;
      const order = Math.min(1, Math.hypot(x - cx, y - cy) / rim);   // the core first, the surface last
      g.t0[i] = .08 + order * .45 + rnd() * .3;
      g.du[i] = .75 + rnd() * .35;
      g.th[i] = 1.1 + rnd() * .8;
      g.af[i] = .3 + rnd() * .6;
      g.br[i] = rnd() < .06 ? 1 : 0;
    }
    g.surface = outline(48).map(([x, y]) => [x * k, y * k]).filter(([x, y]) => y < cy + 2 * k);
    return g;
  }
  function gauss(rnd) { const u = rnd() || 1e-6, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2831853 * v); }

  let colours;
  function readColours() {
    const style = getComputedStyle(canvas);
    colours = { space: /dark/.test(style.colorScheme), acc: rgbOf(style.getPropertyValue('--obs-accent').trim(), [210, 187, 143]), hi: rgbOf(style.getPropertyValue('--obs-art-lift').trim(), [241, 223, 184]) };
  }
  function splat(x, y, a, h) {
    const { W, H, A, B } = G, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    if (x0 < 0 || y0 < 0 || x0 >= W - 1 || y0 >= H - 1) return;
    const i = y0 * W + x0;
    let w = (1 - fx) * (1 - fy) * a; A[i] += w; B[i] += w * h;
    w = fx * (1 - fy) * a; A[i + 1] += w; B[i + 1] += w * h;
    w = (1 - fx) * fy * a; A[i + W] += w; B[i + W] += w * h;
    w = fx * fy * a; A[i + W + 1] += w; B[i + W + 1] += w * h;
  }
  function disc(x, y, r, a, h) {
    const { W, H, A, B } = G;
    for (let yy = Math.max(0, Math.floor(y - r - 1)); yy <= Math.min(H - 1, Math.ceil(y + r + 1)); yy++) {
      for (let xx = Math.max(0, Math.floor(x - r - 1)); xx <= Math.min(W - 1, Math.ceil(x + r + 1)); xx++) {
        const w = clamp(r + .5 - Math.hypot(xx + .5 - x, yy + .5 - y), 0, 1) * a;
        if (w > 0) { const i = yy * W + xx; A[i] += w; B[i] += w * h; }
      }
    }
  }
  function flush() {
    const { A, B, img } = G, px = img.data, { acc, hi } = colours;
    for (let i = 0, j = 0; i < A.length; i++, j += 4) {
      let a = A[i];
      if (a < .004) { px[j + 3] = 0; continue; }
      const h = Math.min(1, B[i] / a);
      if (a > 1) a = 1;
      px[j] = acc[0] + (hi[0] - acc[0]) * h; px[j + 1] = acc[1] + (hi[1] - acc[1]) * h; px[j + 2] = acc[2] + (hi[2] - acc[2]) * h; px[j + 3] = a * 255;
    }
    ctx.putImageData(img, 0, 0);
    A.fill(0); B.fill(0);
  }
  // The alpha a settled grain keeps: in Space the lit side brighter; in Light the shadow side carries more ink.
  const restAlpha = (a, h) => a * (colours.space ? .38 + .62 * h : .9 - .35 * h);

  // ---- the gathering, on its own clock: a frame advances it by at most 50 ms, so a long task elsewhere on the page
  // pauses the dust rather than skipping part of it.
  let clock = 0, last = 0;
  function gather(now) {
    raf = 0;
    clock += last ? Math.min(50, now - last) : 0;
    last = now;
    const t = clock / 1000 - LEAD;
    if (t >= END) { finish(); return; }
    if (t >= 0) {
      const { N, k, DPR, hx, hy, ha, hh, sx, sy, t0, du, th, af, br, weight } = G;
      const fade = smooth(0, .3, t), entry = 30 * DPR * Math.exp(-t / .42), FLAT = .34;
      const Rv = BODY.r * 1.35 * ease(clamp((t - F0) / (F1 - F0), 0, 1));
      showBody(Rv.toFixed(2));
      const cx = BODY.cx * k, cy = BODY.cy * k, edge = Rv * k;
      for (let i = 0; i < N; i++) {
        const u = clamp((t - t0[i]) / du[i], 0, 1), e = ease(u), drift = Math.min(t, t0[i]) * 6 * DPR - entry;
        const rx = sx[i] - drift - hx[i], ry = (sy[i] - hy[i]) / FLAT, ang = -th[i] * e, f = 1 - e, c = Math.cos(ang), s = Math.sin(ang);
        const x = hx[i] + (rx * c - ry * s) * f, y = hy[i] + (rx * s + ry * c) * f * FLAT;
        let a = af[i] + (restAlpha(ha[i], hh[i]) - af[i]) * smooth(.65, 1, u), h = br[i] ? 1 - smooth(.6, 1, u) : hh[i] * smooth(.5, 1, u);
        if (u >= 1 && edge > 0) a *= smooth(edge - 2.5 * DPR, edge + 1.5 * DPR, Math.hypot(hx[i] - cx, hy[i] - cy));
        a *= fade * (u >= 1 ? weight : 1);
        if (a <= .003) continue;
        if (br[i] && u < .95) disc(x, y, .65 * DPR, a * .85, 1); else splat(x, y, a, h);
      }
      flush();
      // The faint glow of the dust lane, behind the grains, gathering toward the body as it forms.
      const haze = (colours.space ? .09 : .06) * fade * (1 - smooth(1.1, 1.8, t));
      if (haze > .002) {
        const P = ease(smooth(.2, 1.6, t)), hxc = cx + (26 * k + entry) * (1 - P), hyc = cy - 4 * k * (1 - P), rr = (46 - 22 * P) * k;
        const grad = ctx.createRadialGradient(hxc, hyc, 0, hxc, hyc, rr), [r, g, b] = colours.acc;
        grad.addColorStop(0, `rgba(${r},${g},${b},${haze})`); grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.translate(hxc, hyc); ctx.scale(1, .36); ctx.translate(-hxc, -hyc);
        ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(hxc, hyc, rr, 0, 6.2832); ctx.fill(); ctx.restore();
      }
      // A soft light on the lit limb as the body closes (Space only).
      if (colours.space && t > F1 - .15) {
        const q = (t - F1 + .15) / (END - F1 + .15), lx = (BODY.cx - BODY.r * .45) * k, ly = (BODY.cy - BODY.r * .45) * k, rr = (5 + 9 * q) * k;
        const grad = ctx.createRadialGradient(lx, ly, 0, lx, ly, rr), [r, g, b] = colours.hi, a = .45 * Math.sin(Math.PI * Math.min(1, q * 1.6)) * (1 - q);
        grad.addColorStop(0, `rgba(${r},${g},${b},${a})`); grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(lx, ly, rr, 0, 6.2832); ctx.fill();
      }
    }
    // Out of view the gather ends at once (a figure scrolled away never waits half drawn).
    if (visible) raf = requestAnimationFrame(gather); else if (figure.dataset.accretion === 'gathering') finish();
  }
  function finish() {
    cancelAnimationFrame(raf); raf = 0;
    clear(); showBody(60); phase('rest');
  }
  // The scene beside it compiles its shaders after the page loads, in long tasks that would stutter the dust: it waits
  // until the scene is ready (or has failed), or 4 s after load at most.
  const study = figure.closest('.origins-study');
  let patience = false, patienceTimer = 0, idleWait = 0;
  const sceneSettled = () => patience || !study || /^(ready|error)$/.test(study.dataset.renderState || '');
  function begin() {
    if (figure.dataset.accretion !== 'waiting' || !seen || document.readyState !== 'complete') return;
    if (!patienceTimer) patienceTimer = setTimeout(() => { patience = true; begin(); }, 4000);
    if (!sceneSettled() || idleWait) return;
    clearTimeout(patienceTimer);
    if (quiet()) { finish(); return; }
    // Then the first quiet moment, so the scene's first frames are drawn before the dust starts.
    const go = () => {
      idleWait = 0;
      if (figure.dataset.accretion !== 'waiting') return;
      if (quiet()) { finish(); return; }
      // Scrolled away while it waited: it stays waiting, and plays when it is half in view again (the observer).
      if (!visible) return;
      G = build();
      if (!G) { finish(); return; }
      readColours();
      clock = 0; last = 0; phase('gathering');
      raf = requestAnimationFrame(gather);
    };
    idleWait = window.requestIdleCallback ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 200);
  }
  const stopWaiting = () => { if (!idleWait) return; if (window.cancelIdleCallback) cancelIdleCallback(idleWait); else clearTimeout(idleWait); idleWait = 0; };

  // ---- loosening on hover or a tap: fewer, slightly larger grains, then still again
  let loose = null, looseStart = 0;
  function loosen(clientX) {
    if (figure.dataset.accretion !== 'rest' || loose || quiet()) return;
    if (!G || G.W !== Math.round(canvas.getBoundingClientRect().width * Math.min(2, Math.max(1, devicePixelRatio || 1)))) G = build();
    if (!G) return;
    readColours();
    const { k, DPR, rnd, surface } = G, rect = canvas.getBoundingClientRect(), pointer = clientX == null ? null : (clientX - rect.left) * DPR;
    const picks = [];
    for (let tries = 0; picks.length < LOOSE && tries < 400; tries++) {
      const [x, y] = surface[Math.floor(rnd() * surface.length)];
      if (pointer != null) { const d = (x - pointer) / (22 * k); if (rnd() > Math.exp(-d * d)) continue; }
      if (picks.some((p) => Math.abs(p.x - x) + Math.abs(p.y - y) < 3 * k)) continue;
      const out = [x - BODY.cx * k, y - BODY.cy * k], len = Math.hypot(...out) || 1, high = rnd();
      const p = { x: x - out[0] / len * 1.2 * k, y: y - out[1] / len * 1.2 * k, d: rnd() * rnd() * .3, T: .8 + rnd() * .35,
        lift: (3 + high * high * 7) * k, dx: out[0] / len * (1.5 + rnd() * 4) * k, r: (.8 + rnd() * .4) * DPR, a: .8 + rnd() * .2 };
      p.pit = document.createElementNS(SVG_NS, 'circle');
      p.pit.setAttribute('cx', (p.x / k).toFixed(2)); p.pit.setAttribute('cy', (p.y / k).toFixed(2));
      p.pit.setAttribute('r', (p.r / k + .25).toFixed(2)); p.pit.setAttribute('opacity', '0');
      pits.appendChild(p.pit);
      picks.push(p);
    }
    if (!picks.length) return;
    loose = picks; looseStart = performance.now(); figure.dataset.loose = '';
    raf = requestAnimationFrame(drift);
  }
  function drift(now) {
    raf = 0;
    const t = (now - looseStart) / 1000;
    let alive = false;
    for (const p of loose) {
      const u = (t - p.d) / p.T;
      if (u > 1) { p.pit.setAttribute('opacity', '0'); continue; }
      alive = true;
      if (u < 0) continue;
      const up = Math.sin(Math.PI * Math.pow(u, .6));
      disc(p.x + p.dx * Math.sin(Math.PI * Math.pow(u, .75)), p.y - p.lift * up, p.r, p.a * (1 - smooth(.9, 1, u)), .9 * (1 - smooth(.55, .95, u)));
      p.pit.setAttribute('opacity', (.55 * smooth(0, .12, u) * (1 - smooth(.8, .97, u))).toFixed(3));
    }
    flush();
    if (alive && visible) raf = requestAnimationFrame(drift);
    else endLoose();
  }
  function endLoose() {
    cancelAnimationFrame(raf); raf = 0;
    clear(); loose = null; pits.textContent = ''; delete figure.dataset.loose;
  }
  stage.addEventListener('pointerenter', (event) => { if (event.pointerType !== 'touch') loosen(event.clientX); }, { signal });
  stage.addEventListener('click', (event) => loosen(event.clientX), { signal });

  // ---- seen once half of it shows, after the page has loaded
  const io = new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    visible = entry.isIntersecting;
    if (entry.intersectionRatio >= .5) { seen = true; begin(); }
    if (!visible && raf) {
      // Out of view: what was moving is done.
      if (figure.dataset.accretion === 'gathering') finish(); else if (loose) endLoose();
    }
  }, { threshold: [0, .5] });
  io.observe(stage);
  addEventListener('load', begin, { signal });
  const scene = new MutationObserver(begin);
  if (study) scene.observe(study, { attributes: true, attributeFilter: ['data-render-state'] });
  const calm = () => { if (!quiet()) return; if (figure.dataset.accretion !== 'rest') finish(); if (loose) endLoose(); };
  addEventListener('mads:fx-state', calm, { signal });
  addEventListener('mads:power-state', calm, { signal });
  motion.addEventListener('change', calm, { signal });
  // Printed, it is the resting body, gathered or not.
  addEventListener('beforeprint', () => { stopWaiting(); if (figure.dataset.accretion !== 'rest') finish(); if (loose) endLoose(); }, { signal });

  // Back from the page cache, or quiet: the resting body. Otherwise it waits, unseen, until it is reached.
  if (figure.dataset.accretion === 'rest' || figure.dataset.accretion === 'gathering' || quiet()) finish();
  else { phase('waiting'); showBody(0); }

  return () => {
    events.abort(); io.disconnect(); scene.disconnect(); clearTimeout(patienceTimer); stopWaiting();
    if (figure.dataset.accretion === 'gathering') finish();
    if (loose) endLoose();
    cancelAnimationFrame(raf); raf = 0;
  };
}

let active, dispose;
function enter() {
  const figure = document.querySelector('[data-accretion]');
  if (!figure || figure === active) return;
  leave();
  active = figure;
  dispose = mount(figure);
}
function leave() { dispose?.(); dispose = undefined; active = undefined; }
window.addEventListener('mads:soft-nav-before-swap', leave);
window.addEventListener('mads:soft-nav-end', enter);
window.addEventListener('pagehide', leave);
window.addEventListener('pageshow', enter);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', enter, { once: true }); else enter();
