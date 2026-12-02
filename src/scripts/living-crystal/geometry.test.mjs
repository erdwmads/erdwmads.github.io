// The living crystal's geometry (geometry.js): dolomite's cleavage angles, an elongated fragment that never reads as a
// box, a twin plane through its centre that contains c, and an entrance order that draws every edge once.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ACUTE, ALPHA, LENGTHS, OBTUSE, ORDER, TWIN_AXIS, dihedral, domain, dot, fragment, restingDrawing, sub } from './geometry.js';

const near = (a, b, tolerance, message) => assert.ok(Math.abs(a - b) <= tolerance, `${message}: ${a.toFixed(3)} vs ${b}`);
const solid = fragment();

test('the cleavage faces meet at 73.75° and 106.25°, six edges each, from a rhombohedral angle of about 102.6°', () => {
  near(ACUTE, 73.75, 1e-9, 'acute cleavage angle');
  near(ALPHA, 102.63, .01, 'rhombohedral angle');
  assert.equal(solid.vertices.length, 8);
  assert.equal(solid.faces.length, 6);
  assert.equal(solid.edges.length, 12);
  const angles = solid.edges.map((edge) => dihedral(solid, edge));
  assert.equal(angles.filter((angle) => Math.abs(angle - ACUTE) < 1e-6).length, 6);
  assert.equal(angles.filter((angle) => Math.abs(angle - OBTUSE) < 1e-6).length, 6);
});

test('the fragment is elongated: one edge at least one and a half times the others', () => {
  const lengths = solid.edges.map((edge) => Math.hypot(...sub(solid.vertices[edge.a], solid.vertices[edge.b])));
  assert.ok(Math.max(...lengths) / Math.min(...lengths) >= 1.5);
  assert.deepEqual(LENGTHS.slice(1), [1, 1]);
});

test('every outward normal points away from the centre and each face is a parallelogram', () => {
  for (const face of solid.faces) {
    const centre = face.v.map((i) => solid.vertices[i]).reduce((p, q) => p.map((x, k) => x + q[k] / 4), [0, 0, 0]);
    assert.ok(dot(face.n, centre) > 0);
    const [a, b, c, d] = face.v.map((i) => solid.vertices[i]);
    sub(b, a).forEach((x, k) => near(x, sub(c, d)[k], 1e-9, 'opposite sides of a face'));
  }
});

test('the twin plane contains c and cuts the fragment across its length into two congruent domains, each closed by a cap', () => {
  assert.equal(TWIN_AXIS[1], 0, 'the plane contains c (+y)');
  const near0 = domain(solid, -1), far = domain(solid, 1);
  for (const half of [near0, far]) {
    const caps = half.faces.filter((face) => face.cap);
    assert.equal(caps.length, 1);
    for (const i of caps[0].v) near(dot(half.vertices[i], TWIN_AXIS), 0, 1e-9, 'cap vertex on the plane');
    assert.ok(half.edges.some((edge) => edge.seam));
    assert.equal(half.edges.length, 12);
  }
  // Inversion through the centre maps one domain onto the other.
  for (const v of near0.vertices) assert.ok(far.vertices.some((w) => w.every((x, k) => Math.abs(x + v[k]) < 1e-9)));
});

test('the entrance draws each of the twelve edges once, in the order of three ridges, the girdle, three ridges', () => {
  assert.equal(ORDER.length, 12);
  const keys = ORDER.map(([a, b]) => (a < b ? `${a}-${b}` : `${b}-${a}`));
  assert.equal(new Set(keys).size, 12);
  assert.deepEqual(new Set(keys), new Set(solid.edges.map(({ a, b }) => (a < b ? `${a}-${b}` : `${b}-${a}`))));
  assert.ok(ORDER.slice(0, 3).every(([a]) => a === 7) && ORDER.slice(9).every(([, b]) => b === 0));
  for (let k = 1; k < ORDER.length; k++) assert.ok(ORDER[k][2] >= ORDER[k - 1][2], 'start times never go back');
});

test('the resting view never reads as a box: the end shows as a diamond, a long face as a steep slant, no face as a rectangle', () => {
  const drawing = restingDrawing();
  assert.equal(drawing.edges.filter((edge) => edge.visible).length, 9, 'three faces turned to the viewer');
  // Each face turned to the viewer, with its corners as drawn (degrees).
  const shown = solid.faces.map((face, index) => ({ face, front: drawing.faces[index].front })).filter(({ front }) => front > 0).map(({ face }) => {
    const p = face.v.map((i) => drawing.points[i]);
    const corners = p.map((o, j) => {
      const a = p[(j + 3) % 4], b = p[(j + 1) % 4], u = [a[0] - o[0], a[1] - o[1]], w = [b[0] - o[0], b[1] - o[1]];
      return Math.acos((u[0] * w[0] + u[1] * w[1]) / Math.hypot(...u) / Math.hypot(...w)) * 180 / Math.PI;
    });
    return { v: face.v, corners };
  });
  assert.equal(shown.length, 3);
  // The end face spanned by the two short edges (the corners 4 to 7, where the long edge ends).
  const end = shown.find(({ v }) => v.every((i) => i >= 4));
  assert.ok(end && Math.min(...end.corners) <= 60, `the end face shows as a diamond (${end && Math.min(...end.corners).toFixed(1)}°)`);
  assert.ok(shown.filter(({ corners }) => Math.min(...corners) <= 50).length >= 2, 'two faces show sharp, slanted corners');
  for (const { v, corners } of shown) assert.ok(Math.max(...corners.map((angle) => Math.abs(angle - 90))) >= 12, `face ${v} is not drawn as a rectangle`);
});
