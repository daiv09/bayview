// Meeting tables, classrooms and tiered seating.
import * as THREE from 'three';
import { Assembly, box, contactShadow, cyl } from '../core/kit.js';
import { plate } from './clusters.js';
import { addCup, addNotepad } from './deskItems.js';
import { addMachine } from './imac.js';
import { addPlant } from './plants.js';
import { addProp } from './prop.js';
import { addSwivelChair } from './seating.js';
import { addSoft } from './lounge.js';

const { PI } = Math;
function outline(shape, w, d) {
  const s = new THREE.Shape(), x = w / 2, z = d / 2;
  if (shape === 'round') s.absarc(0, 0, x, 0, 2 * PI);
  else if (shape === 'oval') s.absellipse(0, 0, x, z, 0, 2 * PI);
  else if (shape === 'race') { s.moveTo(-x + z, -z); s.lineTo(x - z, -z); s.absarc(x - z, 0, z, -PI / 2, PI / 2); s.lineTo(-x + z, z); s.absarc(-x + z, 0, z, PI / 2, 1.5 * PI); }
  else if (shape === 'boat') { s.moveTo(-x, -z * 0.72); s.quadraticCurveTo(0, -z * 1.24, x, -z * 0.72); s.lineTo(x, z * 0.72); s.quadraticCurveTo(0, z * 1.24, -x, z * 0.72); s.lineTo(-x, -z * 0.72); }
  else if (shape === 'hex') for (let i = 0; i <= 6; i++) { const a = (i * PI) / 3, p = [Math.cos(a) * x, Math.sin(a) * z * 1.1]; i ? s.lineTo(...p) : s.moveTo(...p); }
  else { const r = 0.05; s.moveTo(-x + r, -z); s.lineTo(x - r, -z); s.quadraticCurveTo(x, -z, x, -z + r); s.lineTo(x, z - r); s.quadraticCurveTo(x, z, x - r, z); s.lineTo(-x + r, z); s.quadraticCurveTo(-x, z, -x, z - r); s.lineTo(-x, -z + r); s.quadraticCurveTo(-x, -z, -x + r, -z); }
  return s;
}
/** Where the chairs go: [x, z, turn], +z of the turn pointing at the sitter. */
export function seatsRound({ shape = 'rect', w = 2.4, d = 1.1, n, ends = true }) {
  if (shape === 'round' || shape === 'oval' || shape === 'hex') { const count = n ?? Math.max(4, Math.round((PI * (w + d)) / 2 / 0.95)); return Array.from({ length: count }, (_, i) => { const a = (i / count) * 2 * PI + (shape === 'hex' ? PI / 6 : 0); const x = Math.sin(a) * (w / 2 + 0.16), z = Math.cos(a) * (d / 2 + 0.16); return [x, z, Math.atan2(x / (w * w), z / (d * d))]; }); }
  const per = Math.max(1, Math.floor((w - (ends ? 0.1 : 0)) / 0.72)), out = []; for (let i = 0; i < per; i++) { const x = (i - (per - 1) / 2) * (w / per); out.push([x, d / 2 + 0.17, 0], [x, -d / 2 - 0.17, PI]); }
  if (ends) out.push([w / 2 + 0.17, 0, PI / 2], [-w / 2 - 0.17, 0, -PI / 2]); return out;
}

export function addMeeting(ctx, g, o) {
  const { shape = 'rect', w = 2.4, d = shape === 'round' ? w : 1.1, chair = 'task', seed = 0 } = o, { mats: m } = ctx, T = 0.74, facts = { Location: o.label }, seats = seatsRound({ ...o, w, d });
  const a = new Assembly(`${o.id}/table`).add(m.oak, plate(outline(shape, w, d), 0.036, 36), [0, T, 0]);
  if (w < 1.9) a.add(m.black, cyl(0.05, 0.05, T - 0.05, 16), [0, T / 2, 0]).add(m.black, cyl(w * 0.24, w * 0.26, 0.02, 30), [0, 0.01, 0]);
  else for (const s of [-1, 1]) a.add(m.black, box(0.08, T - 0.04, d * 0.5, { r: 0 }), [s * w * 0.28, (T - 0.04) / 2, 0]).add(m.black, box(0.5, 0.02, d * 0.62, { r: 0 }), [s * w * 0.28, 0.01, 0]);
  if (w > 2.2) a.add(m.blackSoft, box(0.34, 0.006, 0.1, { r: 0 }), [0, T + 0.003, 0]).add(m.blackSoft, cyl(0.075, 0.085, 0.03, 20), [w * 0.16, T + 0.015, 0]);
  const table = a.build(); table.name = `${o.id}/table`; table.add(contactShadow(w * 1.15, d * 1.35, 0.3)); g.add(table); ctx.solidRect(table, w * 0.94, d * 0.94);
  ctx.register(table, { name: w > 3.4 ? 'Boardroom table' : 'Meeting table', kind: 'Table', note: `${{ round: 'Round', oval: 'Oval', race: 'Racetrack', boat: 'Boat-shaped', hex: 'Six-sided' }[shape] ?? 'Rectangular'} top with power in the middle.`, facts: { ...facts, Seats: seats.length, Size: `${w.toFixed(1)} × ${d.toFixed(1)} m` } });
  seats.forEach(([x, z, t], i) => addSwivelChair(ctx, g, { id: `${o.id}/chair-${i + 1}`, name: undefined, facts: { Location: o.label, Seat: `${i + 1} of ${seats.length}` }, at: [x, z], turn: t, rest: ((i * 5 + seed) % 7 - 3) * 0.05, spin: i, style: chair === 'task' ? undefined : chair, executive: chair === 'exec' }));
  const inner = (i, back) => { const [x, z, t] = seats[i % seats.length]; return [x - Math.sin(t) * back, z - Math.cos(t) * back, t]; };
  if (o.laptop !== false) { const [x, z, t] = inner(seed, 0.42), q = new THREE.Group(); q.position.set(x, 0, z); q.rotation.y = t; g.add(q); addMachine(ctx, q, { type: 'laptop', prefix: `${o.id}/laptop`, facts, at: [0, T, 0], mode: seed }); }
  if (seats.length > 4) { const [x, z, t] = inner(seed + 3, 0.34); addNotepad(ctx, g, { id: `${o.id}/notepad`, facts, at: [x, T, z], turn: t + 0.1, v: seed }); const [x1, z1] = inner(seed + 2, 0.36); addCup(ctx, g, { id: `${o.id}/cup`, facts, at: [x1, T, z1], drink: 'coffee', level: 0.5 }); }
  if (w > 2.9) addPlant(ctx, g, { id: `${o.id}/plant`, kind: 8, at: [-w * 0.16, 0], y: T, facts, seed, shared: true });
}

/** Rows of two-person desks, everyone facing -z. */
export function addClassroom(ctx, g, o) {
  const { rows = 3, cols = 2, chair = 'shell' } = o, { mats: m } = ctx, facts = { Location: o.label };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = (c - (cols - 1) / 2) * 2.0, z = (r - (rows - 1) / 2) * 1.5 - 0.25, id = `${o.id}/desk-${r * cols + c + 1}`, q = new THREE.Group(); q.position.set(x, 0, z); g.add(q);
    addProp(ctx, q, { id, name: 'Training desk', kind: 'Desk', note: 'Folding table for two.', facts, size: [1.5, 0.55], key: 'training-desk' }, (a) => { a.add(m.oak, box(1.5, 0.03, 0.55, { r: 0.006 }), [0, 0.725, 0]); for (const s of [-1, 1]) a.add(m.black, box(0.04, 0.7, 0.04, { r: 0 }), [s * 0.62, 0.35, 0]).add(m.black, box(0.04, 0.03, 0.5, { r: 0 }), [s * 0.62, 0.015, 0]); });
    for (const s of [-1, 1]) addSwivelChair(ctx, q, { id: `${id}/chair-${s < 0 ? 1 : 2}`, facts, at: [s * 0.37, 0.42], rest: s * 0.05, spin: r + c, style: chair === 'task' ? undefined : chair });
    if ((r + c) % 2 === 0) addMachine(ctx, q, { type: 'laptop', prefix: `${id}/laptop`, facts, at: [-0.37, 0.74, 0], mode: r + c });
  }
}
/** Three timber steps with cushions, for talks. Front +z, origin at the back. */
export function addTiers(ctx, g, o) {
  const w = o.w ?? 4; addProp(ctx, g, { id: `${o.id}/steps`, name: 'Tiered seating', kind: 'Seating', note: 'Three broad timber steps for talks and lunch.', facts: { Location: o.label }, size: [w, 2.4], back: true }, (a, m) => { for (let i = 0; i < 3; i++) a.add(m.oak, box(w, 0.4 * (3 - i), 0.79, { r: 0.008 }), [0, 0.2 * (3 - i), 0.4 + i * 0.8]); });
  for (let i = 0; i < 3; i++) for (let k = 0; k < Math.floor(w / 1.2); k++) if ((i + k) % 2 === 0) { const q = new THREE.Group(); q.position.set((k - (Math.floor(w / 1.2) - 1) / 2) * 1.2, 0.4 * (3 - i), 0.42 + i * 0.8); g.add(q); addProp(ctx, q, { id: `${o.id}/cushion-${i}-${k}`, name: 'Floor cushion', kind: 'Seating', note: 'Flat cushion for the steps.', facts: { Location: o.label }, key: `cushion${(i + k) % 3}` }, (a, m) => a.add([m.accent, m.cushion, m.linen][(i + k) % 3], box(0.55, 0.09, 0.5, { r: 0.04, seg: 2 }), [0, 0.046, 0])); }
}
/** Executive desk with its chair and two visitors. Owner sits to the north, facing +z. */
export function addSoftPair(ctx, g, o) { for (const s of [-1, 1]) addSoft(ctx, g, { id: `${o.id}/chair-${s < 0 ? 1 : 2}`, style: o.style, at: [s * 0.75, 0], turn: PI + s * 0.3, facts: { Location: o.label } }); }
