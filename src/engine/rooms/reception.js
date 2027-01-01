// Reception: curved desk facing the glass entrance, sofa corner for visitors.
import * as THREE from 'three';
import { Assembly, box } from '../core/kit.js';
import { addArt, addRug, addWaterDispenser } from '../furniture/decor.js';
import { addCup, addNotepad, addPenHolder } from '../furniture/deskItems.js';
import { addComputer } from '../furniture/imac.js';
import { addPlant } from '../furniture/plants.js';
import { addArmchair, addSwivelChair } from '../furniture/seating.js';
import { addCabinet, addPedestal } from '../furniture/storage.js';
import { addCurvedDesk, addTable } from '../furniture/tables.js';

export function reception(ctx, g, { N, S, E, W }) {
  const { mats: m } = ctx, sofa = -1.75;
  addRug(ctx, g, { at: [sofa + 0.2, N + 1.45], w: 3.5, d: 2.3 });
  addArmchair(ctx, g, { id: 'sofa', seats: 3, facts: { Location: 'North wall' }, at: [sofa, N + 0.5], turn: Math.PI, half: [1.17, 0.4] });
  addArmchair(ctx, g, { id: 'reception-armchair', facts: { Location: 'East end of the rug' }, at: [sofa + 1.75, N + 1.65], turn: Math.PI / 2, half: [0.4, 0.43] });
  addTable(ctx, g, { id: 'reception-table', name: 'Coffee table', note: 'Low oak table with a lower shelf.', facts: {}, at: [sofa, N + 1.65], w: 1.15, d: 0.55, h: 0.42, shelf: true });
  addPlant(ctx, g, { id: 'reception-table-plant', kind: 3, at: [sofa + 0.25, N + 1.62], y: 0.42, place: 'Coffee table', seed: 91 });
  addCup(ctx, g, { id: 'reception-cup', facts: { Location: 'Coffee table' }, at: [sofa - 0.25, 0.422, N + 1.7], colour: m.white, drink: 'coffee', level: 0.6 });
  addPlant(ctx, g, { id: 'reception-plant-1', kind: 2, at: [W + 0.42, N + 0.42], place: 'North-west corner', seed: 92 });
  addPlant(ctx, g, { id: 'reception-plant-2', kind: 0, at: [sofa + 1.6, N + 0.42], place: 'Beside the sofa', seed: 93 });
  addPlant(ctx, g, { id: 'reception-plant-3', kind: 1, at: [W + 0.45, S - 0.5], place: 'South-west corner', seed: 94 });
  addWaterDispenser(ctx, g, { id: 'reception-water', at: [W + 0.3, N + 1.45], turn: Math.PI / 2, facts: { Location: 'West wall' } });
  addCabinet(ctx, g, { id: 'reception-cabinet', name: 'Leaflet cabinet', note: 'Waist-high oak cabinet with two doors.', facts: { Location: 'West wall' }, at: [W + 0.01, N + 2.6], turn: Math.PI / 2, w: 0.95, h: 1.0, d: 0.42, bays: 'LR' });
  addArt(ctx, g, { id: 'reception-art-1', at: [sofa - 0.55, 1.5, N + 0.005], w: 0.7, h: 0.52, seed: 12, wall: 'lounge-south', facts: { Location: 'Above the sofa' } });
  addArt(ctx, g, { id: 'reception-art-2', at: [sofa + 0.55, 1.5, N + 0.005], w: 0.7, h: 0.52, seed: 13, wall: 'lounge-south', facts: { Location: 'Above the sofa' } });

  /* Curved desk. Angles are plan angles: 0 is east, positive turns toward the south. */
  const C = [-1.95, 1.75], facts = { Location: 'Reception desk' }, T = 0.74, mid = -0.62;
  addCurvedDesk(ctx, g, { id: 'reception-desk', facts, at: C, from: -1.85, to: 0.62 });
  const seat = (id, angle, radius) => { const s = new THREE.Group(); s.name = id; s.position.set(C[0] + Math.cos(angle) * radius, 0, C[1] + Math.sin(angle) * radius); s.rotation.y = -angle - Math.PI / 2; g.add(s); return s; }; // +z faces the centre
  const mac = addComputer(ctx, seat('reception-mac-mount', mid, 1.3), { prefix: 'reception', facts, at: [0, T, 0], mode: 0, name: 'Reception iMac', reach: 0.26 });
  const side = seat('reception-side-mount', -1.35, 1.24); addNotepad(ctx, side, { id: 'reception-notepad', facts, at: [0, T, 0.1], turn: 0.1, v: 0, pin: { on: g, at: [W + 0.015, 1.5, 0.9], turn: Math.PI / 2, wall: 'west' } }); addPenHolder(ctx, side, { id: 'reception-pens', facts, at: [0.24, T, -0.05], v: 1 });
  addCup(ctx, seat('reception-mug-mount', 0.05, 1.24), { id: 'reception-mug', facts, at: [0, T, 0], colour: m.clay, drink: 'tea', level: 0.5 });
  const tablet = new Assembly('check-in-tablet').add(m.silver, box(0.25, 0.18, 0.007, { r: 0.003 }), [0, 0.11, 0], [-0.35, 0, 0]).add(m.bezel, box(0.238, 0.168, 0.002, { r: 0 }), [0, 0.1115, 0.0042], [-0.35, 0, 0]).add(m.water, box(0.22, 0.15, 0.001, { r: 0 }), [0, 0.1122, 0.0056], [-0.35, 0, 0]).add(m.silver, box(0.1, 0.09, 0.006), [0, 0.045, -0.045], [0.5, 0, 0]).build();
  const stand = seat('reception-tablet-mount', -0.15, 1.58); tablet.position.y = 1.067; tablet.rotation.y = Math.PI; stand.add(tablet); ctx.register(tablet, { name: 'Check-in tablet', kind: 'Equipment', note: 'Visitors sign in here. It sits on the raised counter.', facts, front: [0, 1] });
  addPedestal(ctx, seat('reception-drawers-mount', 0.3, 1.28), { id: 'reception-drawers', facts, at: [0, 0], d: 0.46 });
  const spot = seat('reception-chair-mount', mid, 0.36); addSwivelChair(ctx, spot, { id: 'reception-chair', facts, at: [0, 0], computer: mac, slide: 0.35, rest: 0.1 });

  const mat = new Assembly('entrance-mat').add(m.fabric, box(1.7, 0.012, 1.0, { r: 0.004 }), [E - 0.95, 0.006, S - 0.75]).build({ cast: false }); g.add(mat);
  ctx.register(mat, { name: 'Entrance mat', kind: 'Floor', note: 'Dark ribbed mat inside the front doors.', facts: { Location: 'Front entrance' } });
  return { walk: { from: [E - 0.95, S - 1.3], look: [-1.6, 0.4] } };
}
