// Centre Head: team desk for four on a rug, side cabinet with open shelving.
import { addArt, addRug } from '../furniture/decor.js';
import { addCup, addNotepad, addPenHolder } from '../furniture/deskItems.js';
import { addComputer } from '../furniture/imac.js';
import { addPlant } from '../furniture/plants.js';
import { addSwivelChair } from '../furniture/seating.js';
import { addCabinet } from '../furniture/storage.js';
import { addExecutiveDesk } from '../furniture/tables.js';

export function centreHead(ctx, g, { N, S, E, W }) {
  const { mats: m } = ctx, facts = { Location: 'Team desk' }, T = 0.742, cx = 0.75, cz = 0.05;
  addCabinet(ctx, g, { id: 'side-cabinet', name: 'Side cabinet', note: 'Oak cabinet with two doors and open shelving.', facts: { Location: 'North-west corner' }, at: [W + 1.05, N + 0.01], w: 2, h: 1.5, d: 0.42, bays: 'LRO', shelves: 2 });
  addRug(ctx, g, { at: [cx, cz + 0.05], w: 3.7, d: 2.9 });
  const desk = addExecutiveDesk(ctx, g, { id: 'team-desk', name: 'Team desk', note: 'Wide light-oak desk shared by the centre head and visitors.', facts: {}, at: [cx, cz], turn: Math.PI, w: 2.7, d: 0.95 });
  [-0.62, 0.62].forEach((x, i) => {
    const mac = addComputer(ctx, desk, { prefix: `centre-${i + 1}`, facts, at: [x, T, -0.2], turn: i ? -0.08 : 0.08, mode: i ? 0 : 2 });
    addSwivelChair(ctx, desk, { id: `centre-chair-${i + 1}`, facts: { Location: 'Staff side' }, at: [x, 0.8], computer: mac, slide: 0.3, rest: i ? 0.1 : -0.1, spin: i });
    addSwivelChair(ctx, g, { id: `centre-visitor-${i + 1}`, name: 'Visitor chair', facts: { Location: 'Visitor side' }, at: [cx + x, cz + 0.8], slide: 0.3, rest: i ? 0.15 : -0.1, spin: i + 2 });
  });
  addNotepad(ctx, desk, { id: 'centre-notepad', facts, at: [0, T, 0.24], v: 2, turn: -0.06, pin: { on: g, at: [cx + 0.1, 1.5, N + 0.015], turn: 0, wall: 'staff-south' } });
  addPenHolder(ctx, desk, { id: 'centre-pens', facts, at: [0.02, T, -0.1], v: 2 }); addCup(ctx, desk, { id: 'centre-mug', facts, at: [1.18, T, 0.16], colour: m.teal, drink: 'tea', level: 0.7 });
  addArt(ctx, g, { id: 'centre-art', at: [2.0, 1.55, N + 0.005], w: 0.7, h: 0.5, seed: 7, wall: 'staff-south', facts: { Location: 'North wall' } });
  addPlant(ctx, g, { id: 'centre-plant-1', kind: 0, at: [E - 0.42, N + 0.45], place: 'North-east corner', seed: 61 });
  addPlant(ctx, g, { id: 'centre-plant-2', kind: 1, at: [-1.35, N + 0.4], place: 'Beside the cabinet', seed: 62 });
  return { walk: { from: [W + 0.85, 0.95], look: [cx, -0.2] } };
}
