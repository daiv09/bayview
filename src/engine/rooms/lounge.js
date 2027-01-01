// Waiting lounge: three armchairs, whiteboard, magazine rack.
import { addArt, addMagazineRack, addRug, addWaterDispenser, addWhiteboard } from '../furniture/decor.js';
import { addNotepad } from '../furniture/deskItems.js';
import { addPlant } from '../furniture/plants.js';
import { addArmchair } from '../furniture/seating.js';
import { addCabinet, addShelfItem } from '../furniture/storage.js';
import { addTable } from '../furniture/tables.js';

export function lounge(ctx, g, { N, S, E, W }) {
  const { mats: m } = ctx, cx = -0.45;
  addWaterDispenser(ctx, g, { id: 'lounge-water', at: [W + 0.3, N + 0.35], facts: { Location: 'North-west corner' } });
  addWhiteboard(ctx, g, { id: 'whiteboard', at: [-1.35, 1.38, N + 0.005], wall: 'hall-south', facts: { Location: 'North wall' } });
  addCabinet(ctx, g, { id: 'lounge-credenza', name: 'Low credenza', note: 'Oak sideboard with four hinged doors.', facts: { Location: 'North wall' }, at: [1.1, N + 0.01], w: 1.9, h: 0.74, d: 0.42, bays: 'LRLR', handleY: 0.1 });
  addShelfItem(ctx, g, { id: 'lounge-binders', type: 'binders', at: [0.95, 0.743, N + 0.21], count: 7, colours: [m.navy, m.white, m.navy, m.clay], facts: { Location: 'Low credenza' } });
  addPlant(ctx, g, { id: 'lounge-credenza-plant', kind: 3, at: [0.45, N + 0.22], y: 0.74, place: 'Low credenza', seed: 81 });
  addRug(ctx, g, { at: [cx, -0.1], w: 3.7, d: 2.9 });
  [[-1.25, -0.25, -Math.PI / 2 - 0.35], [0, -1.05, Math.PI], [1.25, -0.25, Math.PI / 2 + 0.35]].forEach(([x, z, turn], i) => addArmchair(ctx, g, { id: `lounge-armchair-${i + 1}`, facts: { Location: ['West side', 'North side', 'East side'][i] }, at: [cx + x, z], turn, half: [0.43, 0.43] }));
  addTable(ctx, g, { id: 'lounge-table', name: 'Coffee table', note: 'Low oak table with a lower shelf.', facts: {}, at: [cx, 0.45], w: 1.15, d: 0.58, h: 0.42, shelf: true });
  addPlant(ctx, g, { id: 'lounge-table-plant', kind: 3, at: [cx + 0.3, 0.42], y: 0.42, place: 'Coffee table', seed: 82 });
  addNotepad(ctx, g, { id: 'lounge-notepad', facts: { Location: 'Coffee table' }, at: [cx - 0.2, 0.422, 0.48], turn: -0.2, v: 2, pin: { on: g, at: [-0.15, 1.5, N + 0.03], turn: 0, wall: 'hall-south' } });
  addMagazineRack(ctx, g, { id: 'magazine-rack', at: [W + 0.22, 1.35], turn: Math.PI / 2, facts: { Location: 'West wall' } });
  addPlant(ctx, g, { id: 'lounge-plant-1', kind: 2, at: [E - 0.45, N + 0.42], place: 'North-east corner', seed: 83 });
  addPlant(ctx, g, { id: 'lounge-plant-2', kind: 1, at: [W + 0.42, 0.25], place: 'West wall', seed: 84 });
  addPlant(ctx, g, { id: 'lounge-plant-3', kind: 0, at: [E - 1.75, S - 0.42], place: 'South wall, by the corridor door', seed: 85 });
  [-1.05, 2.15].forEach((z, i) => addArt(ctx, g, { id: `lounge-art-${i + 1}`, at: [W + 0.005, 1.55, z], turn: Math.PI / 2, w: 0.5, h: 0.62, seed: 10 + i, wall: 'west', facts: { Location: 'West wall' } }));
  return { walk: { from: [E - 0.75, 1.05], look: [cx, -0.4] } };
}
