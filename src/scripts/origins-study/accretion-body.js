// The small body the Origins opening's dust settles into (2026-12-02), shared by the resting drawing written at build
// time (src/pages/origins-study.astro) and the animation in ./accretion.js. An illustration, not a measurement: a
// lumpy, slightly elongated body lit from the upper left, in the stage's own units (the SVG viewBox).

export const STAGE = { w: 144, h: 64 };
// Centre, mean radius, stretch along and across its long axis, and the tilt of that axis (radians).
export const BODY = { cx: 62, cy: 33, r: 22, along: 1.12, across: .9, tilt: -.32 };
// The light: from the upper left and a little in front.
export const LIGHT = (() => { const v = [-.55, -.5, .67], l = Math.hypot(...v); return v.map((x) => x / l); })();

// Its radius at angle a (before stretch and tilt): a few gentle lobes, so it reads as a body, not a disc.
const lobes = [[2, .07, .6], [3, .05, 2.1], [5, .028, .9], [7, .014, 4]];
export const radiusAt = (a) => 1 + lobes.reduce((sum, [k, amp, phase]) => sum + amp * Math.sin(k * a + phase), 0);

// The outline as n points in stage units.
export function outline(n = 96, body = BODY) {
  const c = Math.cos(body.tilt), s = Math.sin(body.tilt), points = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, r = body.r * radiusAt(a);
    const x = Math.cos(a) * r * body.along, y = Math.sin(a) * r * body.across;
    points.push([body.cx + x * c - y * s, body.cy + x * s + y * c]);
  }
  return points;
}

// The outline as an SVG path (stage units), a closed polygon fine enough to read as a curve.
export const bodyPath = (body = BODY) => `M${outline(96, body).map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`;

// How brightly the light falls on the body at a point inside it (0 in shadow to 1), as on a sphere of the same size.
export function shade(x, y, body = BODY) {
  const nx = (x - body.cx) / (body.r * 1.08), ny = (y - body.cy) / (body.r * 1.08), q = 1 - nx * nx - ny * ny;
  const nz = Math.sqrt(Math.max(0, q));
  return Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]);
}

// A small seeded random source, so the same dust tells the same story on every visit.
export function seeded(seed = 18640514) {
  let state = seed >>> 0;
  return () => { state = (state * 1664525 + 1013904223) >>> 0; return state / 4294967296; };
}
