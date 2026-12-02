// The accretion's small body (accretion-body.js): inside its stage with room for the dust, a body rather than a disc,
// lit from the upper left, and the same dust on every visit.
import assert from 'node:assert/strict';
import test from 'node:test';
import { BODY, STAGE, bodyPath, outline, seeded, shade } from './accretion-body.js';

test('the body stands inside its stage, with a margin, and leaves room on the right for the dust lane', () => {
  const points = outline();
  const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
  assert.ok(Math.min(...xs) > 8 && Math.min(...ys) > 4 && Math.max(...ys) < STAGE.h - 4);
  assert.ok(STAGE.w - Math.max(...xs) > 40, 'the lane drifts in from the right');
  assert.match(bodyPath(), /^M[\d. L-]+Z$/);
});

test('it reads as a small body, not a disc: its radius varies by more than a tenth and it is longer than it is wide', () => {
  const radii = outline(180).map(([x, y]) => Math.hypot(x - BODY.cx, y - BODY.cy));
  assert.ok((Math.max(...radii) - Math.min(...radii)) / BODY.r > .1);
  assert.ok(BODY.along > BODY.across);
});

test('the light falls from the upper left: the lit side brighter than the shadow side, always between 0 and 1', () => {
  const lit = shade(BODY.cx - BODY.r * .4, BODY.cy - BODY.r * .4), dark = shade(BODY.cx + BODY.r * .6, BODY.cy + BODY.r * .5);
  assert.ok(lit > .8 && dark < .3 && lit > dark);
  for (const [x, y] of outline(24)) { const value = shade(x, y); assert.ok(value >= 0 && value <= 1); }
});

test('the dust is seeded: the same story on every visit', () => {
  const a = seeded(), b = seeded();
  const draws = Array.from({ length: 5 }, () => [a(), b()]);
  assert.ok(draws.every(([x, y]) => x === y && x >= 0 && x < 1));
});
