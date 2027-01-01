// Workstation clusters. Each arrangement is a small plan: worktops, seats and screens in plan coordinates.
// The same plan makes the detailed furniture, its collision boxes, and the miniature in the tower view.
import * as THREE from 'three';
import { Assembly, box, contactShadow, cyl, rng } from '../core/kit.js';
import { screenMode } from '../core/materials.js';
import { addCup, addFolders, addNotepad, addPenHolder } from './deskItems.js';
import { addMachine } from './imac.js';
import { addPlant } from './plants.js';
import { addSwivelChair } from './seating.js';
import { addPedestal } from './storage.js';

const { PI, sin, cos } = Math;
/** Local offset (x, z) of something turned by a, at (px, pz). */
export const turned = (px, pz, a, x, z) => [px + x * cos(a) + z * sin(a), pz - x * sin(a) + z * cos(a)];
const top = (x, z, turn, w, d, more) => ({ x, z, turn, w, d, ...more });
const panel = (x, z, turn, w, h = 0.42, y = 0.68) => ({ x, z, turn, w, h, y });

/** Y-shaped tops: three arms at 120°, with a curved notch for each person. */
const ARM = 1.35, HALF = 0.7;
const yArms = (cx, cz, a0) => [0, 1, 2].map((k) => a0 + (k * 2 * PI) / 3);
function yPlan(cx, cz, a0) {
  const arms = yArms(cx, cz, a0), at = (a, r) => [cx + cos(a) * r, cz + sin(a) * r];
  return {
    outline: (s) => arms.forEach((a, k) => {
      const p = (b, side) => [cx + cos(b) * ARM - sin(b) * HALF * side, cz + sin(b) * ARM + cos(b) * HALF * side], next = arms[(k + 1) % 3], mid = a + PI / 3;
      if (!k) s.moveTo(...p(a, -1)); s.lineTo(...p(a, 1)); s.quadraticCurveTo(cx + cos(mid) * 0.6, cz + sin(mid) * 0.6, ...p(next, -1));
    }),
    tops: arms.map((a) => top(...at(a, ARM * 0.55), -a, ARM * 0.9, HALF * 1.9, { bare: true })),
    seats: arms.map((a) => { const b = a + PI / 3; return top(...at(b, 0.59), PI / 2 - b, 0.9, 0.7); }),
    screens: arms.map((a) => panel(...at(a, 0.72), -a, 1.16)),
  };
}

export const PLANS = {
  /** Straight rows. Runs along x, n seats long, one or two sides. */
  bench({ n = 3, sides = 2, w = 1.4, d = 0.72, screens = true, end }) {
    const tops = [], X = (i) => (i - (n - 1) / 2) * w, off = sides === 2 ? d / 2 : 0;
    for (const s of sides === 2 ? [1, -1] : [1]) for (let i = 0; i < n; i++) tops.push(top(X(i), s * off, s > 0 ? 0 : PI, w, d));
    return { tops, screens: screens ? Array.from({ length: n }, (_, i) => panel(X(i), sides === 2 ? 0 : -d / 2 + 0.02, 0, w - 0.04)) : [], end: end && { x: (n * w) / 2 + 0.24, w: 0.44, d: sides === 2 ? d * 2 : d } };
  },
  /** One continuous shared table with a storage unit at its end. */
  teamtable({ n = 3, w = 1.25, d = 0.72, end = true }) { const p = PLANS.bench({ n, w, d, screens: false, end }); return { ...p, slab: [n * w, d * 2] }; },
  /** Four desks turning round a cross of screens. */
  pinwheel() {
    const tops = [], screens = [];
    for (let k = 0; k < 4; k++) { const a = (k * PI) / 2; tops.push(top(...turned(0, 0, a, 0.95, 0.44), a, 1.65, 0.8)); screens.push(panel(...turned(0, 0, a, 0.78, 0), a, 1.5, 0.52, 0.62)); }
    return { tops, screens };
  },
  /** Four desks crossing at 45°. */
  xcluster() { return { tops: [0, 1, 2, 3].map((k) => { const a = PI / 4 + (k * PI) / 2; return top(...turned(0, 0, a, 1.22, 0), a, 1.6, 0.74); }), screens: [], hub: 0.46 }; },
  /** Two facing desks closed by a third, with a planter at the open end. */
  ucluster() { return { tops: [top(-0.42, -0.39, PI, 1.6, 0.75), top(-0.42, 0.39, 0, 1.6, 0.75), top(0.78, 0, PI / 2, 1.6, 0.75)], screens: [panel(-0.42, 0, 0, 1.56, 0.34)], planter: [-1.48, 0, PI / 2, 1.5] }; },
  /** Three people round one Y-shaped top. */
  trio() { const y = yPlan(0, 0, PI / 6); return { ...y, outlines: [y.outline] }; },
  /** Two Y tops joined by a straight double desk: eight seats. */
  dogbone() {
    const X = ARM + 0.7, l = yPlan(-X, 0, 0), r = yPlan(X, 0, PI);
    return { outlines: [l.outline, r.outline], tops: [...l.tops, ...r.tops, top(0, -0.35, PI, 1.4, 0.7, { bare: true }), top(0, 0.35, 0, 1.4, 0.7, { bare: true })], link: [1.4, 1.4], seats: [...l.seats, ...r.seats, top(0, 0.35, 0, 1.4, 0.7), top(0, -0.35, PI, 1.4, 0.7)], screens: [...l.screens, ...r.screens, panel(0, 0, 0, 1.3)] };
  },
  /** Diagonal back-to-back pairs marching along x. */
  zigzag({ n = 3 }) {
    const tops = [], screens = [], a = PI / 4;
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 1.95; tops.push(top(...turned(x, 0, a, 0, 0.39), a, 1.2, 0.76), top(...turned(x, 0, a, 0, -0.39), a + PI, 1.2, 0.76)); screens.push(panel(x, 0, a, 1.2), panel(...turned(x, 0, a, 0.62, 0), a + PI / 2, 1.6, 1.0, 0.1)); if (!i) screens.push(panel(...turned(x, 0, a, -0.62, 0), a + PI / 2, 1.6, 1.0, 0.1)); }
    return { tops, screens };
  },
  /** Two L-shaped desks in tall upholstered bays. */
  lpair() {
    return { tops: [top(-0.9, -0.72, 0, 1.7, 0.74), top(0.9, -0.72, 0, 1.7, 0.74), top(-1.47, 0.02, 0, 0.56, 0.74, { bare: true }), top(1.47, 0.02, 0, 0.56, 0.74, { bare: true })], seats: [top(-0.72, -0.72, 0, 1.7, 0.74), top(0.72, -0.72, 0, 1.7, 0.74)],
      screens: [panel(-0.9, -1.13, 0, 1.76, 1.25, 0.05), panel(0.9, -1.13, 0, 1.76, 1.25, 0.05), panel(0, -0.4, PI / 2, 1.44, 1.25, 0.05), panel(-1.79, -0.37, PI / 2, 1.5, 1.25, 0.05), panel(1.79, -0.37, PI / 2, 1.5, 1.25, 0.05)] };
  },
  /** Screened bays along a wall. Origin: the wall behind the middle bay. */
  cubicles({ n = 3, w = 1.55 }) {
    const X = (i) => (i - (n - 1) / 2) * w; return { tops: Array.from({ length: n }, (_, i) => top(X(i), 0.42, 0, w - 0.06, 0.74)), screens: Array.from({ length: n + 1 }, (_, i) => panel(X(i - 0.5), 0.82, PI / 2, 1.6, 1.3, 0.05)) };
  },
  /** Desks on an arc, everyone facing its centre, as in a control room. */
  crescent({ n = 4, r = 4, w = 1.5, d = 0.78 }) { const step = (w + 0.12) / r; return { tops: Array.from({ length: n }, (_, i) => { const a = (i - (n - 1) / 2) * step; return top(sin(a) * r, cos(a) * r - r + 0.3, a, w, d); }), screens: [] }; },
  /** Round shared table with an open middle. */
  ring({ n = 6, r = 1.75 }) { return { ring: [r - 0.78, r], tops: Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; return top(sin(a) * (r - 0.39), cos(a) * (r - 0.39), a, 1.1, 0.78, { bare: true }); }), seats: Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; return top(sin(a) * (r - 0.36), cos(a) * (r - 0.36), a, 1.1, 0.7); }), screens: [] }; },
  /** Round screened pod: three people facing outward, entrance at the front. */
  pod({ r = 1.85 }) {
    const as = [-1.35, 0, 1.35].map((a) => a + PI), m = r - 0.36;
    return { arc: { r, inner: r - 0.68, from: -PI / 2 - 2.25, to: -PI / 2 + 2.25 }, tops: [-2, -1, 0, 1, 2].map((k) => { const a = PI + k * 0.88; return top(sin(a) * m, cos(a) * m, a, 1.15, 0.6, { bare: true }); }), seats: as.map((a) => top(sin(a) * m, cos(a) * m, a + PI, 1.1, 0.64)), screens: [] };
  },
  /** Tilted drawing boards with high stools, side by side. */
  drafting({ n = 3, w = 1.75 }) { return { board: true, tops: Array.from({ length: n }, (_, i) => top((i - (n - 1) / 2) * w, -0.15, 0, 1.4, 0.95)), screens: [] }; },
  /** Laboratory bench with a service spine. */
  labbench({ n = 2, w = 1.7 }) { const X = (i) => (i - (n - 1) / 2) * w; return { lab: n * w, tops: [1, -1].flatMap((s) => Array.from({ length: n }, (_, i) => top(X(i), s * 0.42, s > 0 ? 0 : PI, w, 0.78))), screens: [] }; },
};

/* ---------- Building ---------- */

const cache = new WeakMap(), part = (m, key, make) => { if (!cache.has(m)) cache.set(m, {}); return (cache.get(m)[key] ??= make()).clone(true); };

/** Worktop on legs, centred. Styles: frame (steel), trestle (splayed timber), panel (slab ends), lift (sit-stand columns). */
function worktop(m, w, d, T, legs) {
  const a = new Assembly('desk').add(m.oak, box(w - 0.01, 0.032, d - 0.01, { r: 0.006 }), [0, T - 0.016, 0]);
  if (legs === 'trestle') for (const s of [-1, 1]) for (const k of [-1, 1]) a.add(m.oak, cyl(0.026, 0.017, T - 0.03, 8), [s * (w / 2 - 0.13), (T - 0.03) / 2, k * (d / 2 - 0.12)], [k * 0.13, 0, -s * 0.13]);
  else if (legs === 'panel') for (const s of [-1, 1]) a.add(m.white, box(0.03, T - 0.032, d - 0.06, { r: 0 }), [s * (w / 2 - 0.03), (T - 0.032) / 2, 0]);
  else if (legs === 'lift') for (const s of [-1, 1]) a.add(m.black, box(0.07, T - 0.05, 0.09, { r: 0 }), [s * (w / 2 - 0.25), (T - 0.05) / 2, 0]).add(m.black, box(0.07, 0.03, d - 0.08, { r: 0.008 }), [s * (w / 2 - 0.25), 0.015, 0]);
  else for (const s of [-1, 1]) { for (const k of [-1, 1]) a.add(m.black, box(0.045, T - 0.032, 0.045, { r: 0 }), [s * (w / 2 - 0.05), (T - 0.032) / 2, k * (d / 2 - 0.05)]); a.add(m.black, box(0.04, 0.035, d - 0.1, { r: 0 }), [s * (w / 2 - 0.05), T - 0.05, 0]); }
  return a.build();
}
function draftingBoard(m, w, d) {
  const a = new Assembly('drafting-table').add(m.oak, box(w, 0.03, d, { r: 0.005 }), [0, 0.93, 0], [0.3, 0, 0]).add(m.paper, box(w * 0.78, 0.003, d * 0.72, { r: 0 }), [0, 0.95, 0], [0.3, 0, 0]).add(m.black, box(w - 0.1, 0.02, 0.03, { r: 0 }), [0, 0.81, d / 2 - 0.05], [0.3, 0, 0]);
  for (let i = 0; i < 5; i++) a.add(i % 2 ? m.cobalt : m.navy, box([0.5, 0.01, 0.36, 0.008, 0.24][i], 0.001, [0.008, 0.4, 0.008, 0.3, 0.008][i], { r: 0 }), [[0, -0.25, 0.05, 0.25, -0.08][i], 0.9528 - [-0.18, 0, 0.1, 0.02, 0.2][i] * 0.31, [-0.18, 0, 0.1, 0.02, 0.2][i]], [0.3, 0, 0]);
  for (const s of [-1, 1]) a.add(m.oak, box(0.045, 0.9, 0.045, { r: 0 }), [s * (w / 2 - 0.16), 0.44, -0.18], [0.16, 0, 0]).add(m.oak, box(0.045, 0.82, 0.045, { r: 0 }), [s * (w / 2 - 0.16), 0.4, 0.18], [-0.2, 0, 0]);
  return a.add(m.oak, box(w - 0.3, 0.04, 0.03, { r: 0 }), [0, 0.26, 0]).build();
}
function labKit(m, v) {
  const a = new Assembly('lab-kit');
  if (v % 2) a.add(m.white, box(0.16, 0.05, 0.22, { r: 0.01 }), [0, 0.025, 0]).add(m.white, box(0.05, 0.3, 0.06, { r: 0.01 }), [0, 0.18, -0.08]).add(m.black, cyl(0.018, 0.022, 0.14, 12), [0, 0.3, 0.02], [0.5, 0, 0]).add(m.chrome, cyl(0.03, 0.03, 0.05, 12), [0, 0.15, 0.02]).add(m.black, box(0.11, 0.012, 0.11, { r: 0 }), [0, 0.1, 0.02]);
  else for (let i = 0; i < 6; i++) a.add([m.water, m.glass, m.teal][i % 3], cyl(0.014, 0.014, 0.13, 10), [(i - 2.5) * 0.045, 0.075, 0]).add(m.white, box(0.3, 0.012, 0.06, { r: 0 }), [0, 0.006 + (i % 2) * 0.05, 0]);
  return a.build();
}
function deskLamp(m) {
  return new Assembly('desk-lamp').add(m.black, cyl(0.06, 0.065, 0.015, 20), [0, 0.0075, 0]).add(m.black, cyl(0.006, 0.006, 0.36, 8), [0, 0.18, -0.05], [-0.28, 0, 0]).add(m.black, cyl(0.006, 0.006, 0.26, 8), [0, 0.37, 0.01], [1.25, 0, 0]).add(m.accent, cyl(0.03, 0.065, 0.07, 20), [0, 0.39, 0.13], [0.25, 0, 0]).add(m.glow, cyl(0.05, 0.05, 0.004, 16), [0, 0.355, 0.122], [0.25, 0, 0]).build();
}
export function addDeskLamp(ctx, parent, { id, at, turn = 0, facts }) { const g = part(ctx.mats, 'lamp', () => deskLamp(ctx.mats)); g.name = id; g.position.set(...at); g.rotation.y = turn; parent.add(g); ctx.register(g, { name: 'Desk lamp', kind: 'Desk item', note: 'Jointed lamp with a small shade.', facts, front: [0, 1] }); }

const pick = (v, i) => (Array.isArray(v) ? v[i % v.length] : v);
/** Chair, computer and the small things one person keeps on a desk. The seat's +z points at the person. */
function furnishSeat(ctx, g, s, i, o, T) {
  const { mats: m } = ctx, id = `${o.id}/seat-${i + 1}`, spot = new THREE.Group(); spot.name = id; spot.position.set(s.x, 0, s.z); spot.rotation.y = s.turn; g.add(spot);
  const facts = { Station: `${o.label}, seat ${i + 1}` }, v = i + (o.seed ?? 0), kind = pick(o.computer ?? 'imac', v), back = -s.d / 2, mode = screenMode(pick(o.show ?? ['Desktop', 'Spreadsheet', 'Dashboard', 'Document'], v));
  let computer = null;
  if (kind && kind !== 'none') computer = addMachine(ctx, spot, { type: kind, prefix: id, facts, at: [0, T, back + (kind === 'laptop' ? 0.34 : 0.2)], turn: ((v * 7) % 5 - 2) * 0.03, mode, reach: 0.3 });
  const chair = pick(o.chair ?? 'task', v);
  if (chair) addSwivelChair(ctx, spot, { id: `${id}/chair`, facts, at: [0, s.d / 2 + (o.high || o.board ? 0.3 : 0.2)], rest: ((v * 5) % 7 - 3) * 0.06, spin: v * 1.3, computer, style: o.high || o.board ? 'drafter' : chair === 'task' ? undefined : chair, executive: chair === 'exec', slide: 0.34 });
  const left = -s.w / 2 + 0.2, right = s.w / 2 - 0.2, wide = s.w > 1.15;
  if (o.props === false) return;
  if (v % 3 === 0 && wide) addDeskLamp(ctx, spot, { id: `${id}/lamp`, at: [left, T, back + 0.16], turn: 0.5, facts });
  if (v % 3 === 1) addCup(ctx, spot, { id: `${id}/mug`, facts, at: [wide ? right : right + 0.05, T, 0.12], turn: v, colour: [m.white, m.accent, m.clay][v % 3], drink: v % 2 ? 'tea' : 'coffee', level: 0.6 });
  if (v % 4 === 2) addNotepad(ctx, spot, { id: `${id}/notepad`, facts, at: [left + 0.04, T, 0.1], turn: 0.15, v });
  if (v % 4 === 0) addPenHolder(ctx, spot, { id: `${id}/pens`, facts, at: [right, T, back + 0.14], v });
  if (v % 5 === 3 && wide) addFolders(ctx, spot, { id: `${id}/folders`, facts, at: [left, T, 0.05], v, turn: 0.1 });
  if (v % 6 === 4) addPlant(ctx, spot, { id: `${id}/plant`, kind: v % 4 ? 8 : 3, at: [right, back + 0.16], y: T, facts, seed: v, shared: true });
}

const ringShape = (r0, r1, a, b) => { const s = new THREE.Shape(), whole = b - a > 6.28; s.absarc(0, 0, r1, whole ? 0 : a, whole ? 2 * PI : b, false); if (whole) { const hole = new THREE.Path(); hole.absarc(0, 0, r0, 0, 2 * PI, true); s.holes.push(hole); } else s.absarc(0, 0, r0, b, a, true); return s; };
/** Flat plate from a plan outline, hanging down h from y = 0. */
export const plate = (shape, h, seg = 28) => { const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: seg }).rotateX(PI / 2), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + p.getY(i), p.getZ(i) + p.getY(i)); return geo; };
export const arcPlate = (r0, r1, from, to, h, seg) => plate(ringShape(r0, r1, from, to), h, seg);

/** Any arrangement above, with its chairs and computers. */
export function addCluster(ctx, g, o) {
  const { mats: m } = ctx, p = PLANS[o.type](o), T = o.high ? 1.05 : 0.74, seats = p.seats ?? p.tops, colour = o.colour ? m[o.colour] : null, size = (t) => `${t.w.toFixed(2)} × ${t.d.toFixed(2)} × ${T.toFixed(2)} m`, r = rng(o.seed ?? 5);
  const note = { trestle: 'Timber top on splayed legs.', panel: 'Laminate top on slab ends.', lift: 'Height-adjustable top on two columns.' }[o.legs] ?? 'Timber top on a matte black steel frame.';
  let n = 0;
  const own = p.outlines || p.ring || p.arc || p.slab || p.lab;
  if (!own) for (const t of p.tops) {
    const desk = p.board ? part(m, `board:${t.w}`, () => draftingBoard(m, t.w, t.d)) : part(m, `top:${t.w}:${t.d}:${T}:${o.legs}`, () => worktop(m, t.w, t.d, T, o.legs));
    desk.name = `${o.id}/desk-${++n}`; desk.position.set(t.x, 0, t.z); desk.rotation.y = t.turn; g.add(desk); desk.add(contactShadow(t.w * 1.1, t.d * 1.5, 0.22));
    ctx.register(desk, { name: p.board ? 'Drafting table' : 'Desk', kind: 'Desk', note: p.board ? 'Tilted timber board with a drawing taped down.' : note, facts: { Station: t.bare ? o.label : `${o.label}, seat ${n}`, Size: size(t) } });
  } else {
    const a = new Assembly(`${o.id}/top`);
    if (p.outlines) { for (const f of p.outlines) { const s = new THREE.Shape(); f(s); a.add(m.oak, plate(s, 0.032), [0, T, 0]); } if (p.link) a.add(m.oak, box(p.link[0], 0.032, p.link[1], { r: 0 }), [0, T - 0.016, 0]); for (const t of p.tops) { const [x, z] = t.bare && !p.link?.[2] ? turned(t.x, t.z, t.turn, t.w * 0.38, 0) : [t.x, t.z]; a.add(m.black, box(0.05, T - 0.03, 0.7, { r: 0 }), [x, (T - 0.03) / 2, z], [0, t.turn, 0]); } }
    if (p.ring) { a.add(m.oak, arcPlate(p.ring[0], p.ring[1], 0, 2 * PI + 0.001, 0.034, 48), [0, T, 0]); for (let i = 0; i < 6; i++) { const b = (i + 0.5) * (PI / 3); a.add(m.black, cyl(0.03, 0.03, T - 0.03, 10), [cos(b) * (p.ring[0] + 0.3), (T - 0.03) / 2, sin(b) * (p.ring[0] + 0.3)]); } }
    if (p.arc) { const c = p.arc; a.add(m.oak, arcPlate(c.inner, c.r - 0.05, c.from, c.to, 0.034, 40), [0, T, 0]); const shell = new Assembly(`${o.id}/shell`).add(colour ?? m.accent, arcPlate(c.r - 0.05, c.r + 0.03, c.from, c.to, 1.36, 40), [0, 1.4, 0]).add(m.chrome, arcPlate(c.r - 0.02, c.r, c.from, c.to, 0.05, 40), [0, 0.05, 0]).build(); g.add(shell); shell.name = `${o.id}/shell`; ctx.register(shell, { name: 'Pod screen', kind: 'Divider', note: 'Curved acoustic screen round a three-person pod.', facts: { Station: o.label } }); }
    if (p.slab) { a.add(m.oak, box(p.slab[0], 0.036, p.slab[1], { r: 0.006 }), [0, T - 0.018, 0]); for (const s of [-1, 1]) a.add(m.oak, box(0.036, T - 0.036, p.slab[1] - 0.06, { r: 0, grain: 'y' }), [s * (p.slab[0] / 2 - 0.05), (T - 0.036) / 2, 0]); for (let i = 0; i < (o.n ?? 3); i++) a.add(m.black, box(0.14, 0.004, 0.06, { r: 0 }), [(i - ((o.n ?? 3) - 1) / 2) * (o.w ?? 1.25), T + 0.002, 0]); }
    if (p.lab) { a.add(m.counter, box(p.lab, 0.04, 1.62, { r: 0.006 }), [0, T - 0.02, 0]).add(m.chrome, box(p.lab - 0.2, 0.03, 0.05, { r: 0 }), [0, T + 0.34, 0]).add(m.glass, box(p.lab - 0.2, 0.3, 0.02, { r: 0 }), [0, T + 0.17, 0]); for (const s of [-1, 0, 1]) a.add(m.white, box(0.42, T - 0.05, 1.3, { r: 0 }), [s * (p.lab / 2 - 0.24), (T - 0.05) / 2, 0]); for (let i = 0; i < 4; i++) { const kit = part(m, `lab${i % 2}`, () => labKit(m, i)); kit.name = `${o.id}/kit-${i + 1}`; kit.position.set(-p.lab / 2 + 0.35 + (i * (p.lab - 0.7)) / 3, T, (i % 2 ? 1 : -1) * 0.28); g.add(kit); ctx.register(kit, { name: i % 2 ? 'Test-tube rack' : 'Test-tube rack', kind: 'Equipment', note: 'Laboratory glassware.', facts: { Station: o.label } }); } }
    const desk = a.build(); desk.name = `${o.id}/top`; g.add(desk); desk.add(contactShadow(...(p.slab ? [p.slab[0] * 1.1, p.slab[1] * 1.3] : p.lab ? [p.lab * 1.1, 2.1] : p.ring || p.arc ? [3.6, 3.6] : p.link ? [6.4, 3.2] : [3, 3]), 0.28));
    ctx.register(desk, { name: p.lab ? 'Laboratory bench' : p.slab ? 'Shared table' : p.ring ? 'Round shared table' : 'Shared desk', kind: 'Desk', note: p.lab ? 'Chemical-resistant top with a glazed service spine.' : p.outlines ? 'One curved top shared by the whole cluster.' : note, facts: { Station: o.label, Seats: seats.length } });
  }
  for (const t of p.tops) { const c = new THREE.Object3D(); c.position.set(t.x, 0, t.z); c.rotation.y = t.turn; g.add(c); ctx.solidRect(c, t.w, t.d); }
  for (const [i, s] of p.screens.entries()) {
    if (o.screens === false) break; const tall = s.h > 0.9, a = new Assembly(`${o.id}/screen-${i + 1}`).add(colour ?? m.frosted, box(s.w, s.h, 0.034, { r: 0.012, seg: 1 }), [0, s.y + s.h / 2, 0]); if (tall) for (const k of [-1, 1]) a.add(m.black, box(0.05, 0.03, 0.3, { r: 0 }), [k * (s.w / 2 - 0.15), 0.015, 0]);
    const q = a.build(); q.name = `${o.id}/screen-${i + 1}`; q.position.set(s.x, 0, s.z); q.rotation.y = s.turn; g.add(q); if (tall) ctx.solidRect(q, s.w, 0.05); ctx.register(q, { name: tall ? 'Acoustic screen' : 'Desk screen', kind: 'Divider', note: 'Sound-absorbing upholstered panel.', facts: { Station: o.label } });
  }
  if (p.hub) { const hub = new Assembly(`${o.id}/hub`).add(m.oak, box(0.56, 0.034, 0.56, { r: 0.006 }), [0, T - 0.017, 0], [0, PI / 4, 0]).add(m.black, cyl(0.06, 0.06, T - 0.04, 12), [0, T / 2, 0]).build(); hub.name = `${o.id}/hub`; g.add(hub); ctx.register(hub, { name: 'Cluster hub', kind: 'Desk', note: 'Carries the power and data for four desks.', facts: { Station: o.label } }); addPlant(ctx, hub, { id: `${o.id}/hub-plant`, kind: 3, at: [0, 0], y: T, facts: { Station: o.label }, seed: 2, shared: true }); }
  if (p.end) addPedestal(ctx, g, { id: `${o.id}/end-unit`, name: 'End storage', facts: { Station: o.label }, at: [p.end.x, 0], turn: PI / 2, oak: true, w: p.end.d, h: T, d: p.end.w, rows: [0.3, 0.3] });
  if (p.end) { const c = new THREE.Object3D(); c.position.x = p.end.x; g.add(c); ctx.solidRect(c, p.end.w, p.end.d); }
  if (p.planter) { const [x, z, a, w] = p.planter, q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = a; g.add(q); ctx.planter(ctx, q, { id: `${o.id}/planter`, w, h: 0.8, seed: o.seed, facts: { Station: o.label } }); }
  seats.filter((s) => !(s.bare && !p.seats)).forEach((s, i) => { if (o.empty && r() < o.empty) return; furnishSeat(ctx, g, s, i, { ...o, board: p.board }, T); });
  if (o.storage) seats.forEach((s, i) => { if (i % 2) return; const q = new THREE.Group(); q.position.set(s.x, 0, s.z); q.rotation.y = s.turn; g.add(q); addPedestal(ctx, q, { id: `${o.id}/drawers-${i + 1}`, facts: { Station: `${o.label}, seat ${i + 1}` }, at: [s.w / 2 - 0.27, -0.02], h: 0.58, d: 0.5, w: 0.38 }); });
}

/** Simplified boxes for the tower view: [x, z, turn, w, d, h, y, colour slot]. */
export function clusterMass(o) {
  const p = PLANS[o.type](o), T = o.high ? 1.05 : 0.74, out = []; for (const t of p.tops) out.push([t.x, t.z, t.turn, t.w, t.d, 0.1, T - 0.1, 'oak']);
  if (o.screens !== false) for (const s of p.screens) out.push([s.x, s.z, s.turn, s.w, 0.06, s.h, s.y, o.colour ?? 'frosted']);
  if (o.chair !== null) for (const s of p.seats ?? p.tops) { const [x, z] = turned(s.x, s.z, s.turn, 0, s.d / 2 + 0.24); out.push([x, z, s.turn, 0.46, 0.46, 0.08, 0.42, 'fabric'], [...turned(x, z, s.turn, 0, 0.22), s.turn, 0.44, 0.07, 0.5, 0.5, 'fabric']); }
  if (p.arc) for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * 0.52; out.push([sin(a) * p.arc.r, cos(a) * p.arc.r, a, 1.0, 0.08, 1.4, 0, o.colour ?? 'accent']); }
  if (p.planter) out.push([p.planter[0], p.planter[1], p.planter[2], p.planter[3], 0.5, 1.1, 0, 'leaf']);
  return out;
}
