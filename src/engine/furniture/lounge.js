// Soft seating and the groups it makes. Seats face -z, as the sitting interaction expects; groups open toward +z.
import * as THREE from 'three';
import { Assembly, bentPanel, box, cyl } from '../core/kit.js';
import { addRug } from './decor.js';
import { addCup, addNotepad } from './deskItems.js';
import { addPlant } from './plants.js';
import { part, addProp } from './prop.js';
import { addArmchair, addDiningChair, fixedSeat } from './seating.js';
import { addTable } from './tables.js';

const { PI } = Math;
const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 5, 16);

/** Every soft seat: what it is called, how big it is, where the eye sits, and its shape. w and d may depend on seats. */
const SOFT = {
  tub: { name: ['Tub armchair', 'Tub sofa'], note: 'Deep seat wrapped by one fat rolled edge.', w: (n) => 0.62 * n + 0.44, d: 0.88, eye: [1.04, 0.05], draw(a, m, n, w) {
    const f = m.linen; a.add(f, box(w - 0.1, 0.36, 0.78, { r: 0.07, seg: 3 }), [0, 0.22, 0]).add(f, box(w - 0.4, 0.12, 0.62, { r: 0.05, seg: 2 }), [0, 0.42, -0.07]).add(f, box(w - 0.2, 0.36, 0.2, { r: 0.08, seg: 2 }), [0, 0.5, 0.3]).add(f, capsule(0.135, w - 0.36), [0, 0.68, 0.32], [0, 0, PI / 2]);
    for (const s of [-1, 1]) a.add(f, capsule(0.135, 0.5), [s * (w / 2 - 0.14), 0.6, -0.02], [PI / 2, 0, 0]).add(f, box(0.2, 0.34, 0.72, { r: 0.06, seg: 2 }), [s * (w / 2 - 0.15), 0.42, 0]);
  } },
  block: { name: ['Low lounge chair', 'Low sofa'], note: 'Armless block cushions, close to the floor.', w: (n) => 0.78 * n, d: 0.86, eye: [0.98, 0.05], draw(a, m, n, w) {
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.78; a.add(m.linen, box(0.765, 0.24, 0.85, { r: 0.05, seg: 2 }), [x, 0.25, 0]).add(m.linen, box(0.75, 0.38, 0.2, { r: 0.07, seg: 2 }), [x, 0.53, 0.31], [0.1, 0, 0]); if (i % 2 === 0) a.add(m.cushion, box(0.4, 0.38, 0.11, { r: 0.05, seg: 2 }), [x, 0.56, 0.15], [0.3, 0, 0.08]); } a.add(m.black, box(w - 0.12, 0.13, 0.7, { r: 0 }), [0, 0.065, 0]);
  } },
  chesterfield: { name: ['Club chair', 'Chesterfield sofa'], note: 'Rolled arms level with a buttoned back, in leather.', w: (n) => 0.62 * n + 0.44, d: 0.86, eye: [1.07, 0.03], draw(a, m, n, w) {
    const f = m.leather; a.add(f, box(w - 0.1, 0.24, 0.74, { r: 0.04, seg: 2 }), [0, 0.24, 0]).add(f, box(w - 0.3, 0.44, 0.16, { r: 0.05, seg: 2 }), [0, 0.52, 0.3]).add(f, capsule(0.09, w - 0.22), [0, 0.72, 0.31], [0, 0, PI / 2]); for (let i = 0; i < n; i++) a.add(f, box(0.6, 0.13, 0.62, { r: 0.045, seg: 2 }), [(i - (n - 1) / 2) * 0.62, 0.41, -0.08]);
    for (const s of [-1, 1]) { a.add(f, box(0.17, 0.44, 0.76, { r: 0.05, seg: 2 }), [s * (w / 2 - 0.13), 0.44, 0]).add(f, capsule(0.09, 0.62), [s * (w / 2 - 0.12), 0.7, 0], [PI / 2, 0, 0]); for (const z of [-0.3, 0.3]) a.add(m.oak, cyl(0.03, 0.02, 0.12, 10), [s * (w / 2 - 0.13), 0.06, z]); } for (let i = 0; i < n * 3; i++) for (const y of [0.55, 0.66]) a.add(m.black, cyl(0.011, 0.011, 0.01, 6), [(i - (n * 3 - 1) / 2) * 0.2, y, 0.216], [PI / 2, 0, 0]);
  } },
  swivel: { name: ['Lounge chair', 'Lounge chair'], note: 'Padded shell on a four-star aluminium base.', w: () => 0.74, d: 0.74, eye: [1.06, 0.03], draw(a, m) {
    a.add(m.linen, bentPanel(0.66, 0.6, 0.1, (x, y) => 0.09 * x * x + 0.03 * y * y), [0, 0.4, -0.02], [-PI / 2 + 0.08, 0, 0]).add(m.linen, bentPanel(0.7, 0.44, 0.09, (x) => -0.2 * x * x), [0, 0.64, 0.3], [0.26, 0, 0]).add(m.chrome, cyl(0.025, 0.025, 0.3, 12), [0, 0.2, 0]); for (let i = 0; i < 4; i++) a.add(m.chrome, box(0.34, 0.02, 0.035, { r: 0 }), [Math.cos(i * PI / 2 + 0.78) * 0.17, 0.045, -Math.sin(i * PI / 2 + 0.78) * 0.17], [0, i * PI / 2 + 0.78, -0.1]);
  } },
  slat: { name: ['Timber armchair', 'Timber-frame sofa'], note: 'Loose cushions on an exposed timber frame.', w: (n) => 0.6 * n + 0.16, d: 0.8, eye: [1.06, 0.03], draw(a, m, n, w) {
    for (const s of [-1, 1]) { a.add(m.oak, box(0.05, 0.04, 0.74, { r: 0.01 }), [s * (w / 2 - 0.03), 0.58, 0]); for (const z of [-0.33, 0.33]) a.add(m.oak, box(0.045, 0.57, 0.045, { r: 0, grain: 'y' }), [s * (w / 2 - 0.03), 0.285, z]); } a.add(m.oak, box(w - 0.1, 0.05, 0.68, { r: 0 }), [0, 0.28, 0]);
    for (let i = 0; i < Math.round(w / 0.11); i++) a.add(m.oak, box(0.024, 0.46, 0.02, { r: 0, grain: 'y' }), [-w / 2 + 0.08 + i * 0.11, 0.52, 0.34], [0.14, 0, 0]); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 0.6; a.add(m.linen, box(0.59, 0.13, 0.62, { r: 0.045, seg: 2 }), [x, 0.37, -0.03]).add(m.linen, box(0.58, 0.42, 0.13, { r: 0.05, seg: 2 }), [x, 0.61, 0.24], [0.16, 0, 0]); }
  } },
  bench: { name: ['Upholstered stool', 'Upholstered bench'], note: 'Padded bench with a bolster back on a tubular frame.', w: (n) => 0.62 * n, d: 0.66, eye: [1.1, 0.04], draw(a, m, n, w) {
    a.add(m.linen, box(w, 0.13, 0.6, { r: 0.04, seg: 2 }), [0, 0.42, -0.03]).add(m.linen, box(w, 0.28, 0.1, { r: 0.045, seg: 2 }), [0, 0.68, 0.27], [0.08, 0, 0]); for (const s of [-1, 1]) { a.add(m.black, box(0.022, 0.022, 0.6, { r: 0 }), [s * (w / 2 - 0.2), 0.011, 0]); for (const z of [-0.29, 0.29]) a.add(m.black, box(0.022, z > 0 ? 0.62 : 0.36, 0.022, { r: 0 }), [s * (w / 2 - 0.2), z > 0 ? 0.31 : 0.18, z]); }
  } },
  booth: { name: ['High-back armchair', 'High-back booth seat'], note: 'Ribbed acoustic back and wings that hush the room behind you.', w: (n) => 0.68 * n + 0.16, d: 0.8, eye: [1.1, 0.02], draw(a, m, n, w) {
    const f = m.linen; a.add(f, box(w - 0.14, 0.14, 0.62, { r: 0.04, seg: 2 }), [0, 0.42, -0.06]).add(m.black, box(w - 0.1, 0.32, 0.6, { r: 0 }), [0, 0.18, 0]); for (let i = 0; i < 8; i++) a.add(f, box(w, 0.148, 0.09, { r: 0.03, seg: 1 }), [0, 0.2 + i * 0.15, 0.34]); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) a.add(f, box(0.08, 0.148, 0.7, { r: 0.03, seg: 1 }), [s * (w / 2 - 0.04), 0.2 + i * 0.15, 0]);
  } },
  beanbag: { name: ['Beanbag', 'Beanbag'], note: 'Takes whatever shape you do.', w: () => 0.86, d: 0.86, eye: [0.82, 0.06], draw(a, m) { const s = new THREE.SphereGeometry(0.44, 22, 14), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = (y + 0.44) / 0.88; p.setXYZ(i, x * (1.06 - 0.25 * up), up * (0.42 + 0.3 * Math.max(0, z / 0.44 + 0.25)), z * (1.06 - 0.2 * up) + up * 0.08); } s.computeVertexNormals(); a.add(m.linen, s); } },
  pouf: { name: ['Pouf', 'Pouf'], note: 'Soft round footstool, or a spare seat.', w: () => 0.52, d: 0.52, eye: [1.02, 0], draw(a, m) { a.add(m.cushion, new THREE.LatheGeometry([[0, 0], [0.2, 0], [0.25, 0.05], [0.265, 0.2], [0.25, 0.35], [0.2, 0.41], [0, 0.42]].map(([x, y]) => new THREE.Vector2(x, y)), 24)); } },
  daybed: { name: ['Daybed', 'Daybed'], note: 'Flat mattress with one bolster, for a proper break.', w: () => 1.95, d: 0.84, eye: [1.0, 0], draw(a, m) { a.add(m.linen, box(1.94, 0.16, 0.82, { r: 0.05, seg: 2 }), [0, 0.4, 0]).add(m.cushion, capsule(0.1, 0.56), [-0.82, 0.55, 0], [PI / 2, 0, 0]).add(m.oak, box(1.9, 0.05, 0.78, { r: 0 }), [0, 0.29, 0]); for (const x of [-1, 1]) for (const z of [-1, 1]) a.add(m.oak, cyl(0.022, 0.015, 0.28, 8), [x * 0.85, 0.14, z * 0.32]); } },
  stool: { name: ['Bar stool', 'Bar stool'], note: 'Round seat on four splayed legs with a foot ring.', w: () => 0.4, d: 0.4, eye: [1.36, 0], draw(a, m) { a.add(m.fabric, cyl(0.18, 0.17, 0.05, 20), [0, 0.68, 0]); for (let i = 0; i < 4; i++) { const t = i * PI / 2 + 0.78; a.add(m.oak, cyl(0.014, 0.012, 0.68, 8), [Math.cos(t) * 0.15, 0.335, Math.sin(t) * 0.15], [Math.sin(t) * 0.1, 0, -Math.cos(t) * 0.1]); } a.add(m.chrome, new THREE.TorusGeometry(0.17, 0.007, 6, 24).rotateX(PI / 2), [0, 0.25, 0]); } },
  ball: { name: ['Exercise ball', 'Exercise ball'], note: 'For people who think better while bouncing.', w: () => 0.62, d: 0.62, eye: [1.18, 0], draw(a, m) { a.add(m.charcoal, new THREE.SphereGeometry(0.31, 24, 16), [0, 0.31, 0]); } },
};
export const softSize = (style, seats = 1) => { const s = SOFT[style]; return s ? [s.w(seats), s.d] : [0.56 * seats + (seats > 1 ? 0.12 * seats : 0) + 0.3, 0.8]; };

/** One soft seat. style 'classic' is the original armchair and sofa. Faces -z at turn 0. */
export function addSoft(ctx, parent, { id, style = 'classic', seats = 1, at = [0, 0], turn = 0, facts }) {
  if (style === 'classic') return addArmchair(ctx, parent, { id, seats, at, turn, facts, half: null, name: seats > 1 ? 'Sofa' : 'Armchair', note: seats > 1 ? `${['', '', 'Two', 'Three', 'Four'][seats]}-seat upholstered sofa.` : 'Upholstered armchair.' });
  const k = SOFT[style], w = k.w(seats), object = part(ctx.mats, `soft:${style}:${seats}`, () => { const a = new Assembly(style); k.draw(a, ctx.mats, seats, w); return a.build(); });
  return fixedSeat(ctx, parent, object, { id, facts, at, turn, name: k.name[seats > 1 ? 1 : 0], note: k.note, eye: k.eye, shadow: [w * 1.15, k.d * 1.25, 0.4] });
}

export function addFloorLamp(ctx, g, { id, at: [x, z] = [0, 0], facts }) {
  const q = new THREE.Group(); q.position.set(x, 0, z); g.add(q);
  addProp(ctx, q, { id, name: 'Floor lamp', kind: 'Lighting', note: 'Drum shade on a slim black stem.', facts, size: [0.36, 0.36], key: 'floor-lamp' }, (a, m) => a.add(m.black, cyl(0.17, 0.18, 0.018, 28), [0, 0.009, 0]).add(m.black, cyl(0.011, 0.011, 1.4, 8), [0, 0.7, 0]).add(m.lampShade, cyl(0.19, 0.21, 0.27, 28, true), [0, 1.48, 0]).add(m.glow, cyl(0.18, 0.18, 0.003, 24), [0, 1.5, 0]));
}

const around = (r, a) => [Math.sin(a) * r, Math.cos(a) * r];
/** Seating groups, 4.2 × 3.4 m or less. Each returns nothing and draws round the origin. */
const GROUPS = {
  corner(ctx, g, o, seat, table) { seat('sofa', 3, 0, -1.1, 0); seat('side-sofa', 2, -1.5, 0.35, PI / 2); table({ at: [0.1, 0.15], w: 1.1, d: 0.6 }); seat('pouf', 1, 1.25, 0.35, -PI / 2, 'pouf'); addFloorLamp(ctx, g, { id: `${o.id}/lamp`, at: [-1.75, -1.25] }); },
  facing(ctx, g, o, seat, table) { seat('north-sofa', 3, 0, -1.15, 0); seat('south-sofa', 3, 0, 1.15, PI); table({ at: [0, 0], w: 1.2, d: 0.6 }); addPlant(ctx, g, { id: `${o.id}/plant`, kind: 5, at: [1.7, -1.2], shared: true }); },
  circle(ctx, g, o, seat, table) { for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; seat(`chair-${i + 1}`, 1, ...around(1.28, a), a + PI); } table({ at: [0, 0], round: true, w: 0.85 }); },
  tub(ctx, g, o, seat, table) { seat('sofa', 2, 0.3, -1.15, 0, 'tub'); seat('armchair', 1, -1.5, -0.2, PI / 2.4, 'tub'); seat('swivel-1', 1, -0.75, 1.1, PI - 0.4, 'swivel'); seat('swivel-2', 1, 0.5, 1.15, PI + 0.3, 'swivel'); seat('pouf-1', 1, 1.5, 0.45, -PI / 2, 'pouf'); table({ at: [0, 0], round: true, w: 0.7 }); addFloorLamp(ctx, g, { id: `${o.id}/lamp`, at: [-1.65, -1.3] }); },
  benches(ctx, g, o, seat, table) { seat('north-bench', 3, 0, -0.95, 0, 'bench'); seat('south-bench', 3, 0, 0.95, PI, 'bench'); table({ at: [-0.35, 0], w: 0.5, d: 0.5, h: 0.5 }); addPlant(ctx, g, { id: `${o.id}/plant`, kind: 7, at: [1.5, 0.9], shared: true }); },
  beanbags(ctx, g, o, seat, table) { for (let i = 0; i < 5; i++) { const a = (i / 5) * 2 * PI + 0.5; seat(`beanbag-${i + 1}`, 1, ...around(1.2, a), a + PI, 'beanbag'); } table({ at: [0, 0], round: true, w: 0.7, h: 0.34 }); },
  library(ctx, g, o, seat, table) { seat('sofa', 3, 0, -1.1, 0, 'chesterfield'); seat('club-1', 1, -1.35, 0.55, PI / 2 + 0.3, 'chesterfield'); seat('club-2', 1, 1.35, 0.55, -PI / 2 - 0.3, 'chesterfield'); table({ at: [0, 0.2], w: 1.1, d: 0.6 }); addFloorLamp(ctx, g, { id: `${o.id}/lamp`, at: [1.6, -1.2] }); },
  window(ctx, g, o, seat, table) { [-1.35, 0, 1.35].forEach((x, i) => seat(`chair-${i + 1}`, 1, x, -0.25, [0.25, 0, -0.25][i], o.style ?? 'swivel')); table({ at: [-0.68, 0.35], round: true, w: 0.45, h: 0.48 }); },
  poufs(ctx, g, o, seat, table) { seat('sofa', 2, 0, -1.0, 0); for (const [i, [x, z]] of [[-1.2, 0.3], [-0.4, 0.95], [0.55, 0.9], [1.3, 0.2]].entries()) seat(`pouf-${i + 1}`, 1, x, z, PI, 'pouf'); table({ at: [0, 0], round: true, w: 0.7 }); },
};
export const LOUNGES = { corner: [4, 3.2], facing: [4, 3.2], circle: [3.7, 3.7], tub: [4, 3.4], benches: [3.5, 2.7], beanbags: [3.5, 3.5], library: [3.9, 3], window: [3.6, 1.5], poufs: [3.5, 2.9] };
export function addLounge(ctx, g, o) {
  const [w, d] = LOUNGES[o.group], facts = { Location: o.label };
  if (o.rug !== false && o.group !== 'window') addRug(ctx, g, { at: [0, 0], w: w * 0.92, d: d * 0.92, round: ['circle', 'beanbags'].includes(o.group) });
  GROUPS[o.group](ctx, g, o,
    (name, seats, x, z, faces, style = o.style ?? 'classic') => addSoft(ctx, g, { id: `${o.id}/${name}`, style, seats, at: [x, z], turn: faces + PI, facts }),
    ({ at, h = 0.4, ...t }) => { addTable(ctx, g, { id: `${o.id}/table`, name: 'Coffee table', note: 'Low table for cups and magazines.', facts, at, h, shelf: !t.round && t.w > 0.8, ...t }); addPlant(ctx, g, { id: `${o.id}/table-plant`, kind: [3, 8][(o.seed ?? 0) % 2], at: [at[0] + 0.08, at[1] - 0.1], y: h, facts, seed: o.seed, shared: true }); if ((o.seed ?? 0) % 2) addCup(ctx, g, { id: `${o.id}/cup`, facts, at: [at[0] - 0.15, h + 0.001, at[1] + 0.08], drink: 'tea', level: 0.7 }); else addNotepad(ctx, g, { id: `${o.id}/notepad`, facts, at: [at[0] - 0.14, h + 0.001, at[1] + 0.06], turn: 0.3, v: 2 }); });
}
/** Two high-back seats face to face across a table: a room without a door. */
export function addBooth(ctx, g, o) {
  const facts = { Location: o.label }; for (const s of [-1, 1]) addSoft(ctx, g, { id: `${o.id}/seat-${s < 0 ? 1 : 2}`, style: 'booth', seats: 2, at: [s * 0.95, 0], turn: (s * PI) / 2, facts });
  addTable(ctx, g, { id: `${o.id}/table`, name: 'Booth table', note: 'Just wide enough for two laptops.', facts, at: [0, 0], w: 0.62, d: 1.2, h: 0.72 }); addPlant(ctx, g, { id: `${o.id}/plant`, kind: 8, at: [0, -0.35], y: 0.72, facts, seed: o.seed, shared: true });
}
/** Café table with two to four chairs. */
export function addCafe(ctx, g, o) {
  const n = o.n ?? 3, facts = { Location: o.label }; addTable(ctx, g, { id: `${o.id}/table`, name: 'Café table', note: 'Round top on a single pedestal.', facts, at: [0, 0], round: true, w: n > 3 ? 0.95 : 0.75, h: 0.74 });
  for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI + 0.3; addDiningChair(ctx, g, { id: `${o.id}/chair-${i + 1}`, facts, at: around(n > 3 ? 0.82 : 0.72, a), turn: a }); }
  addCup(ctx, g, { id: `${o.id}/cup`, facts, at: [0.16, 0.741, 0.08], drink: 'coffee', level: 0.8 });
}
