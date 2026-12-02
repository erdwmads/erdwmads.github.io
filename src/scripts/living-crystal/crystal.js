// The living crystal (Home, beside Current Focus; owner approval "都照建議", 2026-12-02): a cleavage rhomb of dolomite
// drawn as fine gold edges in 3-D (geometry and pose in ./geometry.js; the resting drawing that shows without this
// script is written at build time by src/components/LivingCrystal.astro). Loaded by src/scripts/feature-loader.js on a
// page with [data-living-crystal]. A drawing, not a measurement: its caption says so.
// - Entrance: when the drawing has come into view (half of it, and after home-path.js has let its part out of the
//   dark), eight motes drift in and become the corners, the edges draw one by one (the three ridges from the upper
//   apex, the girdle as one pen stroke, the three ridges into the lower apex) as the rhomb turns 40° into its pose, the
//   faces fill in and a glint marks the apex. Then it rests completely still: no sway, no frame is drawn.
// - Twin: on hover (a mouse or pen over it), a tap, or keyboard focus inside Current Focus, the rhomb parts on a twin
//   plane across its length into two domains, which turn 3.5° apart about c, the far domain taking a warmer tone, and
//   rejoin; the seam glows once as they close. 1.5 s, once per hover.
// - Light: under a fine pointer the light on the faces and edges follows the pointer, eased, and stops when it settles.
// - Quiet: under reduced motion, FX off or low power it draws the resting state at once, never moves, takes no pointer
//   light, and hover or focus only changes the tone of one domain (the seam drawn) while it lasts.
// data-crystal on the root says where it is: "waiting" (taken over, not yet seen), "assembling", "rest";
// data-twin is "open" while the domains part, "tone" while a quiet tone change shows.
import { DEG, ORDER, TWIN_AXIS, VIEW, add, apply, domain, dot, fragment, mul, norm, project, rx, ry, rz, scale, sub } from './geometry.js';

const NS = 'http://www.w3.org/2000/svg';
const root = document.documentElement;
const WHOLE = fragment(), NEAR = domain(WHOLE, -1), FAR = domain(WHOLE, 1);
const RV = mul(rz(VIEW.roll), rx(VIEW.tilt));
const EYE = [0, 0, VIEW.eye];
const LIGHT = norm([-0.55, 0.7, 0.75]);
const keyOf = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const orderOf = new Map(ORDER.map((row, k) => [keyOf(row[0], row[1]), k]));
const C_HALF = Math.max(...WHOLE.vertices.map((v) => Math.abs(v[1]))) + .32;
const LEAD = .25, ENTRANCE = 2.7, GROW_END = 2.15, TWIN = 1.5, TURN = 3.5 * DEG, GAP = .06, ARRIVE = 40 * DEG;
const MOTES = [7, 3, 5, 6, 4, 2, 1, 0].map((n, k) => ({ n, a: (k * 137.5 + 40) * DEG, r: 30 + (k * 29 % 5) * 5, arrive: .36 + k * .035, sw: (k % 2 ? 1 : -1) * (.9 + (k % 3) * .25) }));

const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeInOut = (t) => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const f2 = (x) => x.toFixed(2);
const spinAt = (t) => VIEW.spin - ARRIVE * (1 - easeOut(t / 2.6));
function twinAt(u) {
  if (u < 0 || u > TWIN) return { s: 0, flash: 0 };
  const s = u < .45 ? easeInOut(u / .45) : u < .62 ? 1 : 1 - easeInOut((u - .62) / .46);
  return { s, flash: u < 1.04 ? 0 : Math.exp(-(u - 1.04) * 5.5) * sstep(1.04, 1.08, u) };
}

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
const mix = (a, b, t) => `rgb(${Math.round(a[0] + (b[0] - a[0]) * t)},${Math.round(a[1] + (b[1] - a[1]) * t)},${Math.round(a[2] + (b[2] - a[2]) * t)})`;

function mount(figure) {
  const svg = figure.querySelector('svg');
  if (!svg) return () => {};
  const section = figure.closest('section') || figure;
  const events = new AbortController(), { signal } = events;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const quiet = () => !motion.matches || root.classList.contains('ambient-fx-disabled') || root.classList.contains('mads-power-low');
  let visible = false;

  const el =(tag, parent, attrs = {}) => { const node = document.createElementNS(NS, tag); for (const k in attrs) node.setAttribute(k, attrs[k]); parent.appendChild(node); return node; };
  svg.querySelector('.living-crystal__still')?.remove();
  svg.querySelector('.living-crystal__live')?.remove();
  const live = el('g', svg, { class: 'living-crystal__live', fill: 'none', 'stroke-linecap': 'round' });
  const gFaces = el('g', live), gGlow = el('g', live, { filter: 'url(#living-crystal-soft)' }), gHidden = el('g', live), gEdges = el('g', live), gFx = el('g', live);
  const lines = Array.from({ length: 32 }, () => ({ glow: el('line', gGlow), hid: el('line', gHidden, { 'stroke-dasharray': '1.4 1.8', 'stroke-width': .7 }), vis: el('line', gEdges) }));
  const caps = [el('polygon', gFaces), el('polygon', gFaces)];
  const polys = Array.from({ length: 14 }, () => el('polygon', gFaces));
  const trails = Array.from({ length: 8 }, () => el('line', gFx, { 'stroke-width': .7, opacity: 0 }));
  const motes = Array.from({ length: 8 }, () => el('circle', gFx, { r: .9, opacity: 0 }));
  const tips = Array.from({ length: 12 }, () => el('circle', gFx, { r: 1.25, opacity: 0 }));
  const axis = el('line', gFx, { 'stroke-width': 1, 'stroke-dasharray': '.01 2.3', opacity: 0 });
  const glint = el('g', gFx, { opacity: 0 });
  const glintParts = [el('line', glint, { x1: -5.5, y1: 0, x2: 5.5, y2: 0, 'stroke-width': .7 }), el('line', glint, { x1: 0, y1: -3.8, x2: 0, y2: 3.8, 'stroke-width': .7 }), el('circle', glint, { r: 1.15 })];

  let pal;
  function readPalette() {
    const style = getComputedStyle(svg), space = /dark/.test(style.colorScheme);
    const edge = rgbOf(style.getPropertyValue('--obs-accent').trim(), [210, 187, 143]);
    const hot = rgbOf(style.getPropertyValue('--obs-art-hot').trim(), space ? [255, 246, 226] : [58, 40, 10]);
    const sheen = rgbOf(style.getPropertyValue('--obs-art-sheen').trim(), space ? [255, 238, 200] : [255, 254, 251]);
    pal = { space, edge, hot, sheen, cap: space ? sheen.map((x, i) => (x + edge[i]) / 2) : edge.map((x, i) => x + (sheen[i] - x) * .2), tip: space ? hot : edge };
    gGlow.style.display = space ? '' : 'none';
    const tip = mix(pal.tip, pal.tip, 0);
    glintParts.forEach((part, i) => part.setAttribute(i < 2 ? 'stroke' : 'fill', tip));
    axis.setAttribute('stroke', tip);
    motes.forEach((m) => m.setAttribute('fill', tip));
    trails.forEach((m) => m.setAttribute('stroke', tip));
    tips.forEach((m) => m.setAttribute('fill', tip));
  }
  readPalette();

  // ---- drawing
  let light = LIGHT.slice(), lightGoal = LIGHT.slice();
  function place(solid, spin, delta, gap) {
    const M = mul(RV, ry(spin + delta)), off = apply(mul(RV, ry(spin)), scale(TWIN_AXIS, gap));
    const W = solid.vertices.map((v) => add(apply(M, v), off)), P = W.map((w) => project(w));
    const faces = solid.faces.map((face) => {
      const n = apply(M, face.n), c = scale(face.v.map((i) => W[i]).reduce(add, [0, 0, 0]), 1 / face.v.length);
      const view = norm(sub(EYE, c)), half = norm(add(light, view));
      return { v: face.v, cap: face.cap, front: dot(n, view), spec: Math.pow(Math.max(0, dot(n, half)), 12), diff: Math.max(0, dot(n, light)) };
    });
    return { P, W, faces, solid };
  }
  const pts = (pl, v) => v.map((i) => `${f2(pl.P[i][0])},${f2(pl.P[i][1])}`).join(' ');

  let usedLines = 0, usedPolys = 0, lastLines = lines.length, lastPolys = polys.length, tipsOn = true;
  function drawFaces(pl, alpha, capAlpha, tint) {
    for (const f of pl.faces) {
      if (f.cap) {
        const cf = caps[pl.solid === FAR ? 0 : 1], a = capAlpha * sstep(0, .3, f.front);
        if (a > .002) { cf.setAttribute('points', pts(pl, f.v)); cf.setAttribute('fill', mix(pal.cap, pal.cap, 0)); cf.setAttribute('opacity', (a * (pal.space ? .2 : .14)).toFixed(3)); }
        else cf.setAttribute('opacity', 0);
        continue;
      }
      const p = polys[usedPolys++], vis = sstep(-.02, .12, f.front);
      let o, col;
      if (pal.space) { o = alpha * vis * (.03 + .05 * f.diff + .2 * f.spec + .05 * tint); col = mix(pal.edge, pal.sheen, Math.min(1, f.spec + .4 * tint)); }
      else {
        const shade = alpha * vis * (.03 + .14 * (1 - f.diff) + .1 * tint), sheen = alpha * vis * .95 * f.spec * (1 - tint);
        if (sheen > shade) { o = sheen; col = mix(pal.sheen, pal.sheen, 0); } else { o = shade; col = mix(pal.edge, pal.edge, 0); }
      }
      p.setAttribute('points', pts(pl, f.v)); p.setAttribute('fill', col); p.setAttribute('opacity', o.toFixed(3));
    }
  }
  function drawEdges(pl, opt) {
    for (const e of pl.solid.edges) {
      if (opt.onlySeam && !e.seam) continue;
      const L = lines[usedLines++], fa = pl.faces[e.f[0]], fb = pl.faces[e.f[1]];
      const outer = fa.cap ? [fb] : fb.cap ? [fa] : [fa, fb];
      let fmax = -9, fmin = 9;
      for (const f of outer) { fmax = Math.max(fmax, f.front); fmin = Math.min(fmin, f.front); }
      let vis = sstep(-.05, .05, fmax);
      const sil = e.seam ? 0 : vis * sstep(.05, -.05, fmin);
      // Light on the wire: the faces it bounds, and the edge itself as a thin cylinder (its tangent against the light).
      let bright = 0;
      for (const f of outer) bright = Math.max(bright, .65 * f.spec * sstep(0, .2, f.front));
      const tan = norm(sub(pl.W[e.b], pl.W[e.a])), th = dot(tan, norm([light[0], light[1], light[2] + 1]));
      bright = Math.max(bright, .75 * Math.pow(Math.max(0, 1 - th * th), 40));
      let a = pl.P[e.a], b = pl.P[e.b], g = 1, gate = 1;
      if (opt.grow) {
        const k = orderOf.get(keyOf(e.a, e.b)), row = ORDER[k];
        g = easeOut((opt.t - row[2]) / row[3]);
        if (row[0] !== e.a) [a, b] = [b, a];
        const tip = tips[k];
        if (g > 0 && g < 1) {
          tip.setAttribute('cx', f2(a[0] + (b[0] - a[0]) * g)); tip.setAttribute('cy', f2(a[1] + (b[1] - a[1]) * g));
          tip.setAttribute('opacity', (Math.sin(Math.PI * g) * (pal.space ? .95 : .8)).toFixed(3));
        } else tip.setAttribute('opacity', 0);
      }
      if (e.seam) {
        const capFace = fa.cap ? fa : fb;
        if (opt.onlySeam) vis = sstep(-.05, .05, fmax);
        gate = opt.seam;
        bright = Math.max(bright, opt.flash, .55 * opt.s * sstep(0, .3, capFace.front));
        if (!opt.onlySeam) vis = Math.max(vis, opt.flash, opt.s * sstep(0, .3, capFace.front));
      }
      const x2 = a[0] + (b[0] - a[0]) * g, y2 = a[1] + (b[1] - a[1]) * g, on = g > 0 ? gate : 0;
      for (const ln of [L.glow, L.hid, L.vis]) { ln.setAttribute('x1', f2(a[0])); ln.setAttribute('y1', f2(a[1])); ln.setAttribute('x2', f2(x2)); ln.setAttribute('y2', f2(y2)); }
      const tone = pal.space ? Math.max(bright * .9, opt.tone || 0) : Math.max(bright * .6, (opt.tone || 0) * .5);
      L.vis.setAttribute('stroke', mix(pal.edge, pal.hot, tone));
      L.vis.setAttribute('stroke-width', f2((pal.space ? 1.05 : 1) + .45 * sil + .2 * bright));
      L.vis.setAttribute('opacity', (on * vis * (pal.space ? .82 + .18 * bright : .9 + .1 * bright)).toFixed(3));
      L.hid.setAttribute('stroke', mix(pal.edge, pal.edge, 0));
      L.hid.setAttribute('opacity', (opt.onlySeam ? 0 : on * (1 - vis) * (pal.space ? .42 : .5) * (1 - opt.s)).toFixed(3));
      if (pal.space) {
        L.glow.setAttribute('stroke', mix(pal.edge, pal.hot, bright));
        L.glow.setAttribute('stroke-width', f2(2.2 + bright));
        L.glow.setAttribute('opacity', (on * vis * (.08 + .4 * bright)).toFixed(3));
      }
    }
  }
  // One frame: st = { t (entrance time), spin, s (twin separation 0..1), tone (far domain's tone 0..1), flash, faces, grow }.
  function render(st) {
    usedLines = 0; usedPolys = 0;
    let P;
    if (st.s < .0005 && st.tone < .0005) {
      const w = place(WHOLE, st.spin, 0, 0);
      drawFaces(w, st.faces, 0, 0);
      caps.forEach((c) => c.setAttribute('opacity', 0));
      axis.setAttribute('opacity', 0);
      drawEdges(w, { grow: st.grow, t: st.t, seam: 0, flash: 0, s: 0 });
      // The domains have closed: the seam of the twin plane glows on the whole crystal and fades.
      if (st.flash > .002) drawEdges(place(FAR, st.spin, 0, 0), { onlySeam: true, seam: st.flash, flash: st.flash, s: 0 });
      P = w.P;
    } else {
      const turn = TURN * st.s, gap = GAP * st.s, seamOn = Math.max(st.s, st.flash, st.tone);
      const near = place(NEAR, st.spin, -turn, -gap), far = place(FAR, st.spin, turn, gap);
      drawFaces(near, st.faces, Math.max(st.s, st.tone * .6), 0);
      drawFaces(far, st.faces, Math.max(st.s, st.tone * .6), st.tone);
      const opt = { seam: seamOn, flash: st.flash, s: Math.max(st.s, st.tone * .5) };
      drawEdges(near, opt);
      drawEdges(far, { ...opt, tone: .45 * st.tone });
      P = near.P;
      const M = mul(RV, ry(st.spin)), A = project(apply(M, [0, C_HALF, 0])), B = project(apply(M, [0, -C_HALF, 0]));
      axis.setAttribute('x1', f2(A[0])); axis.setAttribute('y1', f2(A[1])); axis.setAttribute('x2', f2(B[0])); axis.setAttribute('y2', f2(B[1]));
      axis.setAttribute('opacity', (sstep(0, .6, st.s) * (pal.space ? .85 : .8)).toFixed(3));
    }
    for (let k = usedPolys; k < lastPolys; k++) polys[k].setAttribute('opacity', 0);
    for (let k = usedLines; k < lastLines; k++) { lines[k].vis.setAttribute('opacity', 0); lines[k].hid.setAttribute('opacity', 0); lines[k].glow.setAttribute('opacity', 0); }
    lastPolys = usedPolys; lastLines = usedLines;
    if (!st.grow && tipsOn) { tips.forEach((tip) => tip.setAttribute('opacity', 0)); tipsOn = false; }
    return P;
  }
  function motePos(m, end, t) {
    const e = easeOut(t / m.arrive), ang = m.a + m.sw * (1 - e), rad = m.r * (1 - e);
    return [end[0] + Math.cos(ang) * rad, end[1] + Math.sin(ang) * rad * .55, e];
  }
  function drawMotes(t, P) {
    MOTES.forEach((m, k) => {
      const p = motePos(m, P[m.n], t), q = motePos(m, P[m.n], Math.max(0, t - .09));
      const o = sstep(0, .1, t) * (1 - sstep(1.7, 2.1, t)) * (pal.space ? .9 : .75);
      motes[k].setAttribute('cx', f2(p[0])); motes[k].setAttribute('cy', f2(p[1])); motes[k].setAttribute('r', f2(.65 + .45 * p[2])); motes[k].setAttribute('opacity', o.toFixed(3));
      const tr = trails[k];
      tr.setAttribute('x1', f2(p[0])); tr.setAttribute('y1', f2(p[1])); tr.setAttribute('x2', f2(q[0])); tr.setAttribute('y2', f2(q[1]));
      tr.setAttribute('opacity', (o * .45 * (1 - p[2])).toFixed(3));
    });
  }
  const clearFx = () => { [...motes, ...trails].forEach((m) => m.setAttribute('opacity', 0)); glint.setAttribute('opacity', 0); };
  const REST = { t: 99, spin: VIEW.spin, s: 0, tone: 0, flash: 0, faces: 1, grow: false };

  // ---- the clock
  let t0 = 0, twinStart = -1, raf = 0, seen = false, toneOn = false;
  const phase = (value) => { if (value) figure.dataset.crystal = value; };
  const lightMoving = () => Math.abs(light[0] - lightGoal[0]) + Math.abs(light[1] - lightGoal[1]) + Math.abs(light[2] - lightGoal[2]) > .002;
  function frame(now) {
    raf = 0;
    const assembling = figure.dataset.crystal === 'assembling';
    const t = assembling ? (now - t0) / 1000 : 99;
    const u = twinStart < 0 ? -1 : (now - twinStart) / 1000;
    for (let q = 0; q < 3; q++) light[q] += (lightGoal[q] - light[q]) * .14;
    light = norm(light);
    const tw = twinAt(u);
    if (u > TWIN) { twinStart = -1; delete figure.dataset.twin; }
    if (t < 0) { render({ ...REST, t, spin: spinAt(0), faces: 0, grow: true }); raf = requestAnimationFrame(frame); return; }
    const P = render({ t, spin: assembling ? spinAt(t) : VIEW.spin, s: tw.s, tone: tw.s, flash: tw.flash, faces: assembling ? sstep(1.3, 2.35, t) : 1, grow: assembling && t < GROW_END });
    if (assembling) {
      if (t < 2.3) drawMotes(t, P); else [...motes, ...trails].forEach((m) => m.setAttribute('opacity', 0));
      const gu = (t - 1.98) / .7;
      if (gu > 0 && gu < 1) {
        const p = P[7], k = Math.sin(Math.PI * gu);
        glint.setAttribute('transform', `translate(${f2(p[0])} ${f2(p[1])}) scale(${(.3 + .9 * k).toFixed(3)}) rotate(${(gu * 30).toFixed(1)})`);
        glint.setAttribute('opacity', (k * (pal.space ? 1 : .85)).toFixed(3));
      } else glint.setAttribute('opacity', 0);
      if (t >= ENTRANCE) { clearFx(); phase('rest'); }
    }
    const busy = figure.dataset.crystal === 'assembling' || twinStart >= 0 || lightMoving();
    if (busy && visible) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
  function settle() {
    cancelAnimationFrame(raf); raf = 0; twinStart = -1; light = LIGHT.slice(); lightGoal = LIGHT.slice();
    delete figure.dataset.twin;
    clearFx(); phase('rest');
    render(toneOn ? { ...REST, tone: 1 } : REST);
  }
  function start() {
    if (figure.dataset.crystal !== 'waiting') return;
    if (quiet()) { settle(); return; }
    t0 = performance.now() + LEAD * 1000;
    phase('assembling');
    wake();
  }

  // ---- the twin: hover, tap or keyboard focus
  function twin() {
    if (figure.dataset.crystal === 'waiting') return;
    if (quiet()) { toneOn = true; settle(); figure.dataset.twin = 'tone'; return; }
    const now = performance.now();
    if (figure.dataset.crystal === 'assembling' && (now - t0) / 1000 < GROW_END) return;
    if (twinStart >= 0) return;
    twinStart = now; figure.dataset.twin = 'open'; wake();
  }
  // A quiet tap (touch, or a click without a hovering pointer) has no pointerleave to end its tone: it ends on a timer.
  let toneTimer = 0;
  function untwin() {
    clearTimeout(toneTimer); toneTimer = 0;
    if (!toneOn) return;
    toneOn = false; delete figure.dataset.twin;
    if (figure.dataset.crystal === 'rest') render(REST);
  }
  figure.addEventListener('pointerenter', (event) => { if (event.pointerType !== 'touch') twin(); }, { signal });
  figure.addEventListener('pointerleave', (event) => { if (event.pointerType !== 'touch') untwin(); }, { signal });
  figure.addEventListener('click', (event) => {
    twin();
    if (toneOn && event.pointerType !== 'mouse' && event.pointerType !== 'pen') { clearTimeout(toneTimer); toneTimer = setTimeout(untwin, TWIN * 1000); }
  }, { signal });
  section.addEventListener('focusin', (event) => { if (event.target.matches?.(':focus-visible')) twin(); }, { signal });
  section.addEventListener('focusout', (event) => { if (!section.contains(event.relatedTarget)) untwin(); }, { signal });

  // ---- pointer light: fine pointers only, never quiet
  const pointerLight = (event) => {
    if (!fine.matches || quiet() || !visible) return;
    const r = svg.getBoundingClientRect(), dx = clamp((event.clientX - (r.left + r.width / 2)) / 160, -2.2, 2.2), dy = clamp((r.top + r.height / 2 - event.clientY) / 110, -1.6, 1.6);
    lightGoal = norm([dx, dy, .85]);
    wake();
  };
  addEventListener('pointermove', pointerLight, { passive: true, signal });
  root.addEventListener('pointerleave', () => { lightGoal = LIGHT.slice(); wake(); }, { signal });

  // ---- seen: start once half of it shows and home-path.js has let it out of the dark
  const tryStart = () => { if (seen && figure.dataset.pathPart !== 'wait') start(); };
  const io = new IntersectionObserver((entries) => {
    const entry = entries[entries.length - 1];
    visible = entry.isIntersecting;
    if (entry.intersectionRatio >= .5) { seen = true; tryStart(); }
    if (visible) wake(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }, { threshold: [0, .5] });
  io.observe(svg);
  const parts = new MutationObserver(tryStart);
  parts.observe(figure, { attributes: true, attributeFilter: ['data-path-part'] });
  // The theme decides the palette: redraw the still picture in the other one.
  const themes = new MutationObserver(() => { readPalette(); if (!raf) render(figure.dataset.crystal === 'waiting' ? { ...REST, faces: 0, grow: true, t: -1 } : toneOn ? { ...REST, tone: 1 } : REST); });
  themes.observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-theme-space'] });
  // FX off, low power or reduced motion while it moves: at rest at once.
  const calm = () => { if (quiet() && (figure.dataset.crystal !== 'rest' || twinStart >= 0 || raf)) settle(); };
  addEventListener('mads:fx-state', calm, { signal });
  addEventListener('mads:power-state', calm, { signal });
  motion.addEventListener('change', calm, { signal });
  document.addEventListener('visibilitychange', wake, { signal });
  // Printed, it is the resting crystal, assembled or not.
  addEventListener('beforeprint', () => { if (figure.dataset.crystal !== 'rest' || twinStart >= 0) settle(); }, { signal });

  // Already assembled (back from the page cache) or quiet: at rest now. Otherwise nothing shows until it is seen.
  if (figure.dataset.crystal === 'rest' || figure.dataset.crystal === 'assembling' || quiet()) settle();
  else { figure.dataset.crystal = 'waiting'; render({ ...REST, t: -1, faces: 0, grow: true }); }

  return () => {
    events.abort(); io.disconnect(); parts.disconnect(); themes.disconnect(); clearTimeout(toneTimer);
    cancelAnimationFrame(raf); raf = 0;
    if (figure.dataset.crystal === 'assembling') settle();
  };
}

let active, dispose;
function enter() {
  const figure = document.querySelector('[data-living-crystal]');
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
