// Geometry of the two method illustrations in the Analytical Pathway on Research (MethodFigure.astro, 2026-12-02):
// beside the EBSD step a Kikuchi pattern on a round phosphor screen, beside the single-grain XRD step a section of a
// reciprocal lattice. Both are computed here at build time, so the page carries each finished drawing and shows it
// without a script; src/scripts/method-illustrations.js only animates what is already there.
//
// Illustrations of the methods, not measurements: the bands and spots belong to a schematic test crystal (cubic for
// the Kikuchi pattern, a hexagonal net for the lattice), not to dolomite and not to any of the owner's data.
//
// Every drawing is a 120 x 120 view centred on (60, 60); hairlines are drawn with vector-effect: non-scaling-stroke at
// stroke-width 1, so they stay 1 px at any displayed size. Numbers are rounded to two decimals to keep the markup small.

export const VIEW = 120;
export const CENTRE = 60;

/** The illustrations the pathway may carry, by `illustration.kind` in src/data/project.mjs. */
export const illustrationKinds = Object.freeze(['kikuchi', 'reciprocal-lattice']);

const r2 = (x) => Math.round(x * 100) / 100;
const r1 = (x) => Math.round(x * 10) / 10;
const point = (x, y) => `${r1(x)} ${r1(y)}`;
const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const m = Math.hypot(...v); return v.map((x) => x / m); };
const apply = (m, v) => m.map((row) => dot(row, v));
const multiply = (a, b) => a.map((row) => [0, 1, 2].map((j) => row[0] * b[0][j] + row[1] * b[1][j] + row[2] * b[2][j]));
const rotX = (t) => [[1, 0, 0], [0, Math.cos(t), -Math.sin(t)], [0, Math.sin(t), Math.cos(t)]];
const rotY = (t) => [[Math.cos(t), 0, Math.sin(t)], [0, 1, 0], [-Math.sin(t), 0, Math.cos(t)]];
const rotZ = (t) => [[Math.cos(t), -Math.sin(t), 0], [Math.sin(t), Math.cos(t), 0], [0, 0, 1]];
const DEG = Math.PI / 180;

// Rodrigues: the rotation that turns unit vector a onto unit vector b.
function align(a, b) {
  const v = cross(a, b), s = Math.hypot(...v), c = dot(a, b);
  if (s < 1e-9) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const k = v.map((x) => x / s), K = [[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]];
  const K2 = multiply(K, K);
  return [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) + s * K[i][j] + (1 - c) * K2[i][j]));
}

// A small deterministic generator, so every build draws the same picture.
function prng(seed) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The Kikuchi pattern: each band is a set of lattice planes, its centre line the plane's trace on a flat screen (a
 * gnomonic projection from the source point) and its edges the two Kossel cones at the Bragg angle, which the screen
 * cuts in hyperbolae, so a band widens away from the pattern centre. A cubic test crystal is turned so that a
 * three-fold zone axis lies a few degrees off the centre; zone axes, where three or more bands cross, are 1 to 2 px
 * points. `reach` is each element's distance from the pattern centre as a share of the screen radius, which the
 * script turns into the concentric sweep in.
 */
export function kikuchiPattern() {
  const L = 44; // detector distance, in view units
  const R = 54; // screen radius
  const orientation = multiply(rotZ(16 * DEG), multiply(rotX(4.5 * DEG), multiply(rotY(-5.5 * DEG), align(unit([1, 1, 1]), [0, 0, 1]))));
  // Reflecting plane families with their visual weight (stronger families draw darker edges and a denser fill).
  const families = [
    { hkl: [1, 1, 1], weight: 1 },
    { hkl: [2, 0, 0], weight: 0.8 },
    { hkl: [2, 2, 0], weight: 0.9 }
  ];
  const planes = [];
  const seen = new Set();
  for (const { hkl, weight } of families) {
    const [a, b, c] = hkl;
    const perms = [[a, b, c], [a, c, b], [b, a, c], [b, c, a], [c, a, b], [c, b, a]];
    for (const p of perms) for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) {
      const h = [p[0] * sx, p[1] * sy, p[2] * sz];
      // A plane and its negative are one band: keep the representative whose first non-zero index is positive.
      const first = h.find((x) => x !== 0);
      if (first < 0) continue;
      const key = h.join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      planes.push({ hkl: h, weight, g: Math.hypot(...h) });
    }
  }
  const bands = [];
  for (const plane of planes) {
    const n = apply(orientation, unit(plane.hkl));
    const a = Math.hypot(n[0], n[1]);
    if (a < 1e-6) continue;
    const u = [n[0] / a, n[1] / a], d = [-u[1], u[0]];
    const pu = (-n[2] * L) / a; // signed distance of the centre line from the pattern centre
    if (Math.abs(pu) > R - 3) continue;
    const s = Math.sin(1.45 * DEG * plane.g); // the Bragg half-angle grows with the reflection's order
    // The band runs 10 units past the screen on both sides, so its closing ends lie outside the screen's mask and
    // one path draws both the band (its fill) and its two edges (its stroke).
    const chord = Math.sqrt(R * R - pu * pu) + 10;
    const plus = [], minus = [];
    const N = 12;
    for (let i = 0; i <= N; i++) {
      const t = -chord + (2 * chord * i) / N;
      const p = [pu * u[0] + t * d[0], pu * u[1] + t * d[1]];
      const P2 = p[0] * p[0] + p[1] * p[1] + L * L;
      const A = a * a - s * s, B = -2 * s * s * pu, Cq = -s * s * P2;
      const root = Math.sqrt(B * B - 4 * A * Cq);
      const w1 = (-B + root) / (2 * A), w2 = (-B - root) / (2 * A);
      plus.push([CENTRE + p[0] + w1 * u[0], CENTRE + p[1] + w1 * u[1]]);
      minus.push([CENTRE + p[0] + w2 * u[0], CENTRE + p[1] + w2 * u[1]]);
    }
    const outline = [...plus, ...minus.reverse()];
    bands.push({
      hkl: plane.hkl.join(' '),
      weight: plane.weight,
      n,
      reach: r2(Math.abs(pu) / R),
      path: outline.map((q, i) => (i ? 'L' : 'M') + `${r1(q[0])} ${r1(q[1])}`).join('') + 'Z',
      fill: r2(0.35 + 0.65 * plane.weight),
      edge: r2(0.3 + 0.62 * plane.weight)
    });
  }
  // The weaker families first, the strongest on top.
  bands.sort((x, y) => x.weight - y.weight);
  // Zone axes: crossings of three or more bands inside the screen, merged where they coincide.
  const crossings = [];
  for (let i = 0; i < bands.length; i++) for (let j = i + 1; j < bands.length; j++) {
    let z = cross(bands[i].n, bands[j].n);
    if (z[2] < 0) z = z.map((x) => -x);
    if (z[2] < 1e-3) continue;
    const x = (L * z[0]) / z[2], y = (L * z[1]) / z[2];
    if (Math.hypot(x, y) > R * 0.86) continue;
    const near = crossings.find((c) => Math.hypot(c.x - x, c.y - y) < 0.9);
    if (near) near.bands.add(i).add(j);
    else crossings.push({ x, y, bands: new Set([i, j]) });
  }
  const zones = crossings
    .filter((c) => c.bands.size >= 3)
    .map((c) => {
      const reach = Math.hypot(c.x, c.y) / R;
      return { cx: r2(CENTRE + c.x), cy: r2(CENTRE + c.y), r: c.bands.size >= 4 || reach < 0.2 ? 1 : 0.8, reach: r2(reach) };
    })
    .sort((p, q) => p.reach - q.reach);
  return { radius: R, bands: bands.map(({ n, ...band }) => band), zones };
}

/**
 * A reciprocal-lattice section as a single-grain diffraction frame records it: a hexagonal net of reflections around
 * the direct beam (000), strong reflections on a coarser net (with a gentle three-fold modulation) and faint ones
 * between them, all fading toward the resolution limit; beside it one arc of a spotty powder ring, the record many
 * small grains would give instead. `at` is the time (ms, on detector frames of 1/12 s) at which a reflection
 * registers in the sweep in: strong ones from the inner shells outward, faint ones scattered. Reflections that
 * register on the same frame share a group.
 */
export function reciprocalLattice() {
  const rnd = prng(1864);
  const a = 9; // reflection spacing
  const limit = 50; // resolution limit
  const frame = 1000 / 12;
  const onFrame = (t) => Math.round(Math.ceil(t / frame) * frame);
  const strong = new Map(), faint = new Map();
  const add = (map, key, spot) => { if (!map.has(key)) map.set(key, []); map.get(key).push(spot); };
  for (let h = -8; h <= 8; h++) for (let k = -8; k <= 8; k++) {
    if (!h && !k) continue; // the direct beam: no reflection, only the reticle
    const x = h * a + (k * a) / 2, y = (k * a * Math.sqrt(3)) / 2;
    const r = Math.hypot(x, y);
    if (r > limit) continue;
    const fall = 1 - smooth(0.42, 1, r / limit);
    const phi = Math.atan2(y, x);
    if ((((h - k) % 3) + 3) % 3 === 0) {
      const I = (0.5 + 0.5 * rnd()) * (0.4 + 0.6 * fall) * (0.8 + 0.2 * Math.cos(3 * phi));
      const at = onFrame(640 + 820 * (r / limit) + (rnd() * 2 - 1) * 100);
      add(strong, at, { cx: r1(CENTRE + x), cy: r1(CENTRE + y), r: r1(1.05 + 1.2 * I), halo: r1(3.2 + 2.8 * I), o: r2(0.5 + 0.5 * I) });
    } else {
      const v = rnd();
      if (v < 0.08) { rnd(); continue; } // a few reflections too weak to see
      const I = (0.25 + 0.75 * v * v) * fall * (1 - 0.2 * (r / limit));
      if (I < 0.05) { rnd(); continue; }
      const at = onFrame(100 + 1400 * rnd());
      add(faint, at, { cx: r1(CENTRE + x), cy: r1(CENTRE + y), r: r1(0.5 + 0.42 * I), o: r2(0.38 + 0.62 * I) });
    }
  }
  const groups = (map) => [...map.entries()].sort((p, q) => p[0] - q[0]).map(([at, spots]) => ({ at, spots }));
  // One arc of a Debye-Scherrer ring between two shells of the net: a faint hairline made of fading segments and the
  // many small crystallites on it. It stays still while the grain turns.
  const RP = 34.2, from = 150 * DEG, to = 335 * DEG;
  const fade = (f) => smooth(0, 0.24, f) * (1 - smooth(0.72, 1, f));
  const arc = [];
  const SEG = 14;
  for (let i = 0; i < SEG; i++) {
    const f0 = i / SEG, f1 = (i + 1) / SEG, a0 = from + (to - from) * f0, a1 = from + (to - from) * f1;
    const o = r2(0.42 * fade((f0 + f1) / 2));
    if (o < 0.02) continue;
    arc.push({ d: `M${point(CENTRE + RP * Math.cos(a0), CENTRE + RP * Math.sin(a0))}A${RP} ${RP} 0 0 1 ${point(CENTRE + RP * Math.cos(a1), CENTRE + RP * Math.sin(a1))}`, o });
  }
  const grains = [];
  for (let j = 0; j < 56; j++) {
    const f = rnd(), w = rnd(), jitter = rnd() - 0.5;
    const o = r2((0.18 + 0.82 * w * w * w) * fade(f) * 0.8);
    if (o < 0.04) continue;
    const t = from + (to - from) * f, rr = RP + jitter * 0.9;
    grains.push({ cx: r1(CENTRE + rr * Math.cos(t)), cy: r1(CENTRE + rr * Math.sin(t)), r: r1(0.45 + 0.45 * w), o });
  }
  return { limit, strong: groups(strong), faint: groups(faint), arc, grains };
}

/** The corner brackets of an illustrative model (the mark of the site's model plates), 2 units in, 8 long. */
export const modelBrackets = 'M2 10V2h8M110 2h8v8M118 110v8h-8M10 118H2v-8';

/** The direct-beam reticle at (000): four short ticks around a gap. */
export const reticle = `M${CENTRE - 4} ${CENTRE}h2.4M${CENTRE + 1.6} ${CENTRE}h2.4M${CENTRE} ${CENTRE - 4}v2.4M${CENTRE} ${CENTRE + 1.6}v2.4`;
