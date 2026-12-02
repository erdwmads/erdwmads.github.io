// The living crystal's geometry (Home, beside Current Focus; 2026-12-02): a cleavage rhomb of dolomite as a convex solid,
// shared by the resting drawing that src/components/LivingCrystal.astro writes at build time and by the animation in
// ./crystal.js. A drawing, not a measurement.
//
// Dolomite breaks along its three {10-14} cleavage planes, which meet at about 73.75° and 106.25° (the cleavage angle
// 73°45'). A cleavage fragment is a parallelepiped bounded by those planes; its edges need not be equal, and here one is
// longer, so the rhomb reads as an elongated fragment and never as a box. The three edge directions are equally
// inclined to c, the threefold axis (+y in model space), at the rhombohedral angle alpha between each pair:
// cos(106.25°) = cos(alpha) / (1 + cos(alpha)).
// For the twin, the fragment is cut across its length on a plane through its centre that contains c, a {10-10} plane
// (one of the planes dolomite twins on, besides {0001} and {11-20}), into two domains, which the animation turns a few
// degrees apart about c and rejoins. The plane's normal is the long edge's direction across c (+z in model space).

export const DEG = Math.PI / 180;
export const OBTUSE = 106.25;
export const ACUTE = 180 - OBTUSE;
const cosObtuse = Math.cos(OBTUSE * DEG);
export const ALPHA = Math.acos(cosObtuse / (1 - cosObtuse)) / DEG;
// The fragment's edge lengths along the three cleavage directions: one long, two short (model units).
export const LENGTHS = [1.7, 1, 1];
// The twin plane's normal in model space: across c, along the long edge's horizontal direction.
export const TWIN_AXIS = [0, 0, 1];

export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// 3 x 3 rotations, row-major.
export const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
export const ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
export const rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
export function mul(A, B) {
  const R = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
  return R;
}
export const apply = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

// The three unit cleavage-edge directions, about c at 90°, 210° and 330°.
export function edgeDirections() {
  const cosBeta = Math.sqrt((1 + 2 * Math.cos(ALPHA * DEG)) / 3), sinBeta = Math.sqrt(1 - cosBeta * cosBeta);
  return [90, 210, 330].map((phi) => [sinBeta * Math.cos(phi * DEG), cosBeta, sinBeta * Math.sin(phi * DEG)]);
}

// A convex solid: vertices, faces (vertex indices counter-clockwise seen from outside, the outward normal, cap marks a
// face on the cut plane) and edges (two vertices, the two faces that meet there, seam marks an edge of the cut).
function edgesOf(solid) {
  const map = new Map();
  solid.faces.forEach((face, fi) => face.v.forEach((a, q) => {
    const b = face.v[(q + 1) % face.v.length], key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (!map.has(key)) map.set(key, { a, b, f: [] });
    map.get(key).f.push(fi);
  }));
  solid.edges = [...map.values()].map((edge) => ({ ...edge, seam: edge.f.some((fi) => solid.faces[fi].cap) }));
  return solid;
}

function faceNormal(points, centre) {
  const n = [0, 0, 0];
  points.forEach((p, q) => {
    const r = points[(q + 1) % points.length];
    n[0] += (p[1] - r[1]) * (p[2] + r[2]); n[1] += (p[2] - r[2]) * (p[0] + r[0]); n[2] += (p[0] - r[0]) * (p[1] + r[1]);
  });
  const c = scale(points.reduce(add, [0, 0, 0]), 1 / points.length);
  const unit = norm(n);
  return dot(unit, sub(c, centre)) < 0 ? scale(unit, -1) : unit;
}

// The whole fragment, centred on the origin. Vertex index = 4a + 2b + c for the corner a·e1 + b·e2 + c·e3 (each 0 or 1),
// so 7 is the upper threefold apex, 0 the lower one.
export function fragment(lengths = LENGTHS) {
  const e = edgeDirections().map((u, i) => scale(u, lengths[i]));
  const vertices = [];
  for (let k = 0; k < 8; k++) {
    const bits = [(k >> 2) & 1, (k >> 1) & 1, k & 1];
    vertices.push(bits.reduce((p, bit, i) => add(p, scale(e[i], bit - .5)), [0, 0, 0]));
  }
  const quads = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]];
  const faces = quads.map((v) => {
    const p = v.map((i) => vertices[i]), n = faceNormal(p, [0, 0, 0]);
    // Counter-clockwise seen from outside: the winding's own normal points out.
    return { v: dot(cross(sub(p[1], p[0]), sub(p[2], p[0])), n) > 0 ? v : v.slice().reverse(), n, cap: false };
  });
  return edgesOf({ vertices, faces });
}

// One domain of the twin: the part of `solid` on the side `side` (+1 or -1) of the plane through the origin normal to
// `axis`, with the cut closed by a cap face.
export function domain(solid, side, axis = TWIN_AXIS) {
  const vertices = [], keys = new Map();
  const put = (p) => {
    const key = p.map((x) => x.toFixed(6)).join(',');
    if (!keys.has(key)) { keys.set(key, vertices.length); vertices.push(p); }
    return keys.get(key);
  };
  const height = (p) => side * dot(axis, p);
  const onPlane = new Set();
  const faces = [];
  for (const face of solid.faces) {
    const pts = face.v.map((i) => solid.vertices[i]), out = [];
    pts.forEach((p, q) => {
      const r = pts[(q + 1) % pts.length], hp = height(p), hr = height(r);
      if (hp >= -1e-9) { const i = put(p); out.push(i); if (Math.abs(hp) < 1e-9) onPlane.add(i); }
      if ((hp > 1e-9 && hr < -1e-9) || (hp < -1e-9 && hr > 1e-9)) {
        const t = hp / (hp - hr), i = put(add(p, scale(sub(r, p), t)));
        out.push(i); onPlane.add(i);
      }
    });
    const unique = out.filter((i, q) => i !== out[(q + 1) % out.length]);
    if (unique.length >= 3) faces.push({ v: unique, n: face.n, cap: false });
  }
  // The cap: the points on the plane, in order around their centre, facing out of this domain (along -side · axis).
  const ring = [...onPlane];
  const centre = scale(ring.map((i) => vertices[i]).reduce(add, [0, 0, 0]), 1 / ring.length);
  const n = scale(norm(axis), -side);
  const u = norm(sub(vertices[ring[0]], centre)), w = cross(n, u);
  ring.sort((p, q) => {
    const a = sub(vertices[p], centre), b = sub(vertices[q], centre);
    return Math.atan2(dot(a, w), dot(a, u)) - Math.atan2(dot(b, w), dot(b, u));
  });
  faces.push({ v: ring, n, cap: true });
  return edgesOf({ vertices, faces });
}

// The interior angle between two faces of a solid along their shared edge, in degrees.
export function dihedral(solid, edge) {
  const [f, g] = edge.f.map((fi) => solid.faces[fi].n);
  return 180 - Math.acos(Math.max(-1, Math.min(1, dot(f, g)))) / DEG;
}

// The entrance order of the whole fragment's twelve edges: three ridges from the upper apex, the zigzag girdle as one
// pen stroke, three ridges into the lower apex. Each row: from, to, start (s), duration (s).
export const ORDER = [
  [7, 3, .38, .32], [7, 5, .49, .32], [7, 6, .6, .32],
  ...[3, 2, 6, 4, 5, 1, 3].slice(0, 6).map((a, i, zig) => [a, [2, 6, 4, 5, 1, 3][i], .86 + i * .125, .15]),
  [4, 0, 1.5, .3], [2, 0, 1.6, .3], [1, 0, 1.7, .3]
];

// The view (model to world, then a perspective onto the drawing plane). Model: c is +y. The pose lays the long edge
// across the picture, falling a little to the right, and tips c toward the viewer, so the end face shows as a narrow
// rhomb and the long faces as slanted parallelograms: no corner reads as a right angle (a box or a parcel).
export const VIEW = { spin: -74 * DEG, tilt: 20 * DEG, roll: -3 * DEG, eye: 6.5, size: 40 };
// The drawing's frame in view units (the SVG viewBox), wide enough for the motes that drift in.
export const FRAME = { x: -64, y: -44, w: 128, h: 88 };
export const viewMatrix = (spin = VIEW.spin, view = VIEW) => mul(mul(rz(view.roll), rx(view.tilt)), ry(spin));
export function project(w, view = VIEW) {
  const k = view.eye / (view.eye - w[2]);
  return [w[0] * view.size * k, -w[1] * view.size * k];
}

// The resting drawing: each edge projected, marked visible or hidden, and each face with how squarely it faces the
// viewer (for the build-time drawing and the reduced-motion state).
export function restingDrawing(solid = fragment(), view = VIEW) {
  const M = viewMatrix(view.spin, view), eye = [0, 0, view.eye];
  const W = solid.vertices.map((v) => apply(M, v)), P = W.map((w) => project(w, view));
  const faces = solid.faces.map((face) => {
    const c = scale(face.v.map((i) => W[i]).reduce(add, [0, 0, 0]), 1 / face.v.length);
    return { v: face.v, front: dot(apply(M, face.n), norm(sub(eye, c))) };
  });
  const edges = solid.edges.map((edge) => ({ a: P[edge.a], b: P[edge.b], visible: edge.f.some((fi) => faces[fi].front > 0) }));
  return { points: P, faces, edges };
}
