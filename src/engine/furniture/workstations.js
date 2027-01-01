// Workstation cluster: two-sided rows of desks, each seat with its own computer, chair, drawers and props.
import * as THREE from 'three';
import { Assembly, box } from '../core/kit.js';
import { addComputer } from './imac.js';
import { addCup, addFolders, addNotepad, addPenHolder } from './deskItems.js';
import { addSwivelChair } from './seating.js';
import { addPedestal } from './storage.js';
import { DESK, deskTemplate } from './tables.js';

const TOP = DESK.height, cache = new WeakMap();

/** One seat. Its back edge is on the row's centre line and the user sits at +z. */
export function addStation(ctx, parent, { id, name, v, x, flip, pin, facts: extra }) {
  const { mats: m } = ctx, g = new THREE.Group(), facts = { Station: name, Faces: flip ? 'South' : 'North', ...extra }, swap = v % 2 ? 1 : -1;
  g.name = id; g.position.x = x; if (flip) g.rotation.y = Math.PI; parent.add(g);
  if (!cache.has(m)) cache.set(m, deskTemplate(m));
  const desk = cache.get(m).clone(); desk.name = `${id}/desk`; g.add(desk);
  ctx.register(desk, { name: 'Oak desk', kind: 'Desk', note: 'Light oak top on a matte black steel frame.', facts: { ...facts, Size: '1.50 × 0.75 × 0.74 m' } });
  addPedestal(ctx, g, { id: `${id}/drawers`, facts, at: [0.5, 0.46] });
  const computer = addComputer(ctx, g, { prefix: id, facts, at: [-0.06 + (v % 3) * 0.02, TOP, 0.2], turn: ((v * 7) % 5 - 2) * 0.03, mode: [0, 1, 0, 2, 3, 0, 2, 0][v % 8], reach: 0.33 });
  addNotepad(ctx, g, { id: `${id}/notepad`, facts, at: [-0.5, TOP, 0.5 + (v % 3) * 0.02], turn: 0.18 * swap, v, pin: pin ?? { on: g, at: [-0.54, TOP + 0.26, 0.02], turn: 0 } });
  addPenHolder(ctx, g, { id: `${id}/pen-holder`, facts, at: [0.47 + (v % 3) * 0.05, TOP, 0.16], v });
  if (v % 5 < 3) addCup(ctx, g, { id: `${id}/mug`, facts, at: v % 2 ? [0.52, TOP, 0.52] : [-0.52, TOP, 0.24], turn: v, colour: [m.white, m.teal, m.clay, m.navy][v % 4], drink: v % 4 === 1 ? 'tea' : 'coffee', level: 0.55 });
  if (v % 5 > 1) addFolders(ctx, g, { id: `${id}/folders`, facts, at: v % 2 ? [-0.54, TOP, 0.2] : [0.55, TOP, 0.46], v, turn: 0.1 * swap });
  addSwivelChair(ctx, g, { id: `${id}/chair`, facts, at: [-0.05, 0.98], rest: ((v * 5) % 7 - 3) * 0.05, spin: v * 1.3, computer });
  return g;
}

function addRow(ctx, parent, row, origin, seats, offset) {
  const { mats: m } = ctx, g = new THREE.Group(); g.name = `row-${row}`; g.position.set(...origin); parent.add(g);
  const w = DESK.width, h0 = 0.6, h1 = 1.16;
  for (let i = 0; i < seats; i++) {
    const x = (i - (seats - 1) / 2) * w;
    for (const flip of [true, false]) { const n = flip ? i + 1 : i + 1 + seats; addStation(ctx, g, { id: `ws-${row}-${n}`, name: `Row ${row}, seat ${n}`, v: offset + n - 1, x, flip }); }
    const spine = new Assembly(`divider-${row}-${i + 1}`).add(m.frosted, box(w - 0.05, h1 - h0 - 0.02, 0.022, { r: 0 }), [0, (h0 + h1) / 2, 0]).add(m.aluminium, box(w - 0.01, 0.022, 0.034), [0, h1, 0]).add(m.aluminium, box(0.022, h1 - h0, 0.034), [-w / 2 + 0.016, (h0 + h1) / 2, 0]).add(m.aluminium, box(0.022, h1 - h0, 0.034), [w / 2 - 0.016, (h0 + h1) / 2, 0]).build();
    spine.position.x = x; g.add(spine); ctx.register(spine, { name: 'Privacy partition', kind: 'Divider', note: 'Frosted light-grey panel between facing desks.', facts: { Location: `Row ${row}, bay ${i + 1}` } });
    if (i === seats - 1) continue;
    const d = 1, side = new Assembly(`side-screen-${row}-${i + 1}`).add(m.frosted, box(0.018, 0.36, d - 0.04, { r: 0 }), [0, TOP + 0.2, 0]).add(m.aluminium, box(0.026, 0.018, d), [0, TOP + 0.39, 0]).add(m.aluminium, box(0.026, 0.39, 0.02), [0, TOP + 0.2, d / 2 - 0.01]).add(m.aluminium, box(0.026, 0.39, 0.02), [0, TOP + 0.2, -d / 2 + 0.01]).build();
    side.position.x = x + w / 2; g.add(side); ctx.register(side, { name: 'Side screen', kind: 'Divider', note: 'Frosted light-grey panel between neighbouring desks.', facts: { Location: `Row ${row}, between bays ${i + 1} and ${i + 2}` } });
  }
  ctx.solidBox(g, [0, 0], [(seats * w) / 2, DESK.depth + 0.02]);
}

export function addWorkstationCluster(ctx, parent, { rows, seatsPerSide }) { rows.forEach((origin, i) => addRow(ctx, parent, i + 1, origin, seatsPerSide, i * seatsPerSide * 2)); }
