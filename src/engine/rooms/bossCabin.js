// Boss Cabin: executive desk on a rug, high-back chair, two visitors, side table.
import { addArt, addRug } from '../furniture/decor.js';
import { addCup, addNotepad, addPenHolder } from '../furniture/deskItems.js';
import { addComputer } from '../furniture/imac.js';
import { addPlant } from '../furniture/plants.js';
import { addSwivelChair } from '../furniture/seating.js';
import { addExecutiveDesk, addTable } from '../furniture/tables.js';

export function bossCabin(ctx, g, { N, S, E, W }) {
  const { mats: m } = ctx, facts = { Location: 'Executive desk' }, T = 0.742;
  addRug(ctx, g, { at: [0.1, -0.15], w: 3.7, d: 3.2 });
  const desk = addExecutiveDesk(ctx, g, { id: 'executive-desk', name: 'Executive desk', note: 'Panelled light-oak desk with two drawer pedestals.', facts: {}, at: [0.1, -0.35], turn: Math.PI, w: 2.3, d: 0.98 });
  const mac = addComputer(ctx, desk, { prefix: 'boss', facts, at: [0.1, T, -0.22], turn: 0.1, mode: 0 });
  addNotepad(ctx, desk, { id: 'boss-notepad', facts, at: [-0.55, T, 0.2], turn: 0.12, v: 3, pin: { on: g, at: [W + 0.015, 1.55, 0.35], turn: Math.PI / 2, wall: 'hall-east' } });
  addPenHolder(ctx, desk, { id: 'boss-pens', facts, at: [0.82, T, -0.25], v: 0 });
  addCup(ctx, desk, { id: 'boss-mug', facts, at: [0.66, T, 0.18], turn: 1, colour: m.navy, drink: 'espresso', level: 0.4 });
  addSwivelChair(ctx, desk, { id: 'boss-chair', facts, at: [0, 0.82], executive: true, computer: mac, slide: 0.45 });
  for (const s of [-1, 1]) addSwivelChair(ctx, g, { id: `visitor-chair-${s < 0 ? 1 : 2}`, name: 'Visitor chair', facts: { Location: 'Facing the executive desk' }, at: [0.1 + s * 0.55, 0.62], rest: s * 0.25, spin: s });
  addTable(ctx, g, { id: 'side-table', name: 'Round side table', note: 'Small oak table on a black pedestal.', facts: {}, at: [E - 0.55, S - 0.6], round: true, w: 0.62, h: 0.55 });
  addPlant(ctx, g, { id: 'boss-table-plant', kind: 3, at: [E - 0.5, S - 0.66], y: 0.55, place: 'Side table', seed: 21 });
  addPlant(ctx, g, { id: 'boss-plant-1', kind: 2, at: [W + 0.4, N + 0.42], place: 'North-west corner', seed: 31 });
  addPlant(ctx, g, { id: 'boss-plant-2', kind: 0, at: [E - 0.42, N + 0.42], place: 'North-east corner', seed: 32 });
  addPlant(ctx, g, { id: 'boss-plant-3', kind: 1, at: [W + 0.4, 0.1], place: 'West wall', seed: 33 });
  addArt(ctx, g, { id: 'boss-art', at: [0.6, 1.58, S - 0.005], turn: Math.PI, w: 0.8, h: 0.56, seed: 3, wall: 'boss-accounts', facts: { Location: 'South wall' } });
  return { walk: { from: [W + 0.9, 1.35], look: [0.3, -0.8] } };
}
