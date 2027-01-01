// Counsellor Room: two pairs of armchairs round a coffee table.
import { addArt, addRug } from '../furniture/decor.js';
import { addCup, addNotepad } from '../furniture/deskItems.js';
import { addPlant } from '../furniture/plants.js';
import { addArmchair } from '../furniture/seating.js';
import { addCabinet } from '../furniture/storage.js';
import { addTable } from '../furniture/tables.js';

export function counsellorRoom(ctx, g, { N, S, E, W }) {
  const { mats: m } = ctx, cx = 0.75, facts = { Location: 'Round table' };
  addCabinet(ctx, g, { id: 'counsellor-cabinet', name: 'Storage cabinet', note: 'Oak cabinet with two doors and open shelving.', facts: { Location: 'North-west corner' }, at: [W + 1.05, N + 0.01], w: 2, h: 1.3, d: 0.42, bays: 'LRO', shelves: 2 });
  addRug(ctx, g, { at: [cx, 0], w: 3.7, d: 2.7 });
  addTable(ctx, g, { id: 'counsel-table', name: 'Round coffee table', note: 'Low oak table on a black pedestal.', facts: {}, at: [cx, 0], round: true, w: 0.78, h: 0.48 });
  addPlant(ctx, g, { id: 'counsel-table-plant', kind: 3, at: [cx + 0.1, -0.12], y: 0.48, place: 'Round table', seed: 71 });
  addNotepad(ctx, g, { id: 'counsel-notepad', facts, at: [cx - 0.18, 0.482, 0.1], turn: 0.3, v: 1, pin: { on: g, at: [1.6, 1.45, N + 0.015], turn: 0, wall: 'centre-south' } });
  addCup(ctx, g, { id: 'counsel-cup', facts, at: [cx + 0.2, 0.482, 0.16], turn: 0.5, colour: m.white, drink: 'tea', level: 0.8 });
  // Black pair to the north, light pair to the south, all turned to the table.
  [[-1.0, -0.62, -2.05], [1.0, -0.62, 2.05]].forEach(([x, z, turn], i) => addArmchair(ctx, g, { id: `leather-armchair-${i + 1}`, name: 'Leather armchair', black: true, facts: { Location: i ? 'North-east of the table' : 'North-west of the table' }, at: [cx + x, z], turn, half: [0.4, 0.4] }));
  [[-0.62, 1.02, -0.45], [0.62, 1.02, 0.45]].forEach(([x, z, turn], i) => addArmchair(ctx, g, { id: `linen-armchair-${i + 1}`, compact: true, cushion: false, facts: { Location: i ? 'South-east of the table' : 'South-west of the table' }, at: [cx + x, z], turn, half: [0.33, 0.33] }));
  addCabinet(ctx, g, { id: 'counsellor-side-table', name: 'Side cabinet', note: 'Small oak cabinet with a drawer stack and a cupboard.', facts: { Location: 'East wall' }, at: [E - 0.01, 0.1], turn: -Math.PI / 2, w: 1.1, h: 0.72, d: 0.4, bays: 'DL' });
  addPlant(ctx, g, { id: 'side-plant', kind: 3, at: [E - 0.2, -0.2], y: 0.72, place: 'Side cabinet', seed: 72 }); addCup(ctx, g, { id: 'side-cup', facts: { Location: 'Side cabinet' }, at: [E - 0.2, 0.723, 0.3], colour: m.white });
  addArt(ctx, g, { id: 'counsel-art', at: [2.5, 1.5, N + 0.005], w: 0.66, h: 0.48, seed: 9, wall: 'centre-south', facts: { Location: 'North wall' } });
  addPlant(ctx, g, { id: 'counsel-plant', kind: 2, at: [W + 0.42, S - 0.4], place: 'South-west corner', seed: 73 });
  return { walk: { from: [W + 0.85, 0.2], look: [cx, -0.1] } };
}
