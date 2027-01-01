// Accounts: bookcase wall, credenza, one large table with five chairs.
import { addArt, addRug } from '../furniture/decor.js';
import { addFolders, addNotepad, addPenHolder } from '../furniture/deskItems.js';
import { addComputer } from '../furniture/imac.js';
import { addPlant } from '../furniture/plants.js';
import { addSwivelChair } from '../furniture/seating.js';
import { addCabinet, addShelfItem } from '../furniture/storage.js';
import { addExecutiveDesk } from '../furniture/tables.js';

export function accounts(ctx, g, { N, S, E, W }) {
  const { mats: m } = ctx, facts = { Location: 'Accounts table' }, T = 0.742;
  addCabinet(ctx, g, { id: 'bookcase', name: 'Bookcase', note: 'Tall oak storage wall with open shelves between hinged doors.', facts: { Location: 'North wall', Size: '2.30 × 0.40 × 1.88 m' }, at: [W + 1.17, N + 0.01], w: 2.3, h: 1.88, d: 0.4, bays: 'LROLR', shelves: 3, handleY: -0.05 });
  addCabinet(ctx, g, { id: 'accounts-credenza', name: 'Low credenza', note: 'Oak sideboard with a bay of drawers.', facts: { Location: 'North wall' }, at: [W + 3.56, N + 0.01], w: 2.3, h: 0.76, d: 0.42, bays: 'LRDLR', handleY: 0.1 });
  addShelfItem(ctx, g, { id: 'ledger-binders', type: 'binders', at: [W + 2.66, 0.763, N + 0.21], count: 7, colours: [m.navy, m.grey, m.navy, m.blue], facts: { Location: 'Low credenza' } });
  addShelfItem(ctx, g, { id: 'tax-books', type: 'books', at: [W + 3.5, 0.763, N + 0.2], count: 9, facts: { Location: 'Low credenza' } });
  addPlant(ctx, g, { id: 'credenza-plant', kind: 3, at: [W + 4.4, N + 0.22], y: 0.76, place: 'Low credenza', seed: 41 });
  addPlant(ctx, g, { id: 'accounts-plant', kind: 2, at: [E - 0.42, N + 0.45], place: 'North-east corner', seed: 42 });

  addRug(ctx, g, { at: [0.75, 0.75], w: 3.9, d: 3 });
  const desk = addExecutiveDesk(ctx, g, { id: 'accounts-table', name: 'Accounts table', note: 'Large light-oak table for five.', facts: {}, at: [0.75, 0.7], turn: Math.PI, w: 2.1, d: 1.05, drawers: false, panels: false });
  const mac = addComputer(ctx, desk, { prefix: 'accounts', facts, at: [0, T, -0.1], mode: 1 });
  addNotepad(ctx, desk, { id: 'accounts-notepad', facts, at: [-0.5, T, 0.28], v: 0, turn: 0.1, pin: { on: g, at: [W + 0.015, 1.55, 1.5], turn: Math.PI / 2, wall: 'hall-east' } });
  addFolders(ctx, desk, { id: 'accounts-folders', facts, at: [0.62, T, 0.1], v: 2 }); addPenHolder(ctx, desk, { id: 'accounts-pens', facts, at: [0.36, T, -0.3], v: 1 });
  addSwivelChair(ctx, desk, { id: 'accounts-chair-1', facts: { Seat: 'Head of accounts' }, at: [0, 0.84], computer: mac });
  [[0.3, 1.5, 0], [1.2, 1.5, 0], [-0.62, 0.7, -Math.PI / 2], [2.12, 0.7, Math.PI / 2]].forEach(([x, z, turn], i) => addSwivelChair(ctx, g, { id: `accounts-chair-${i + 2}`, facts: { Seat: ['South side, left', 'South side, right', 'West end', 'East end'][i] }, at: [x, z], turn, rest: [0.1, -0.15, 0, 0.1][i], spin: i }));

  addCabinet(ctx, g, { id: 'filing-cabinet', name: 'Filing cabinet', note: 'White steel cabinet with three separate drawers.', facts: { Location: 'South-west corner' }, at: [W + 0.34, S - 0.02], turn: Math.PI, w: 0.5, h: 1.02, d: 0.5, bays: 'D', body: m.white, front: m.white, top: m.white });
  addCabinet(ctx, g, { id: 'corner-cabinet', name: 'Corner cabinet', note: 'Small oak cupboard.', facts: { Location: 'East wall' }, at: [E - 0.01, S - 0.6], turn: -Math.PI / 2, w: 0.6, h: 0.66, d: 0.4, bays: 'L' });
  addPlant(ctx, g, { id: 'corner-plant', kind: 3, at: [E - 0.22, S - 0.6], y: 0.66, place: 'Corner cabinet', seed: 43 });
  addArt(ctx, g, { id: 'accounts-art', at: [W + 3.3, 1.5, N + 0.005], w: 0.62, h: 0.48, seed: 4, wall: 'boss-accounts', facts: { Location: 'North wall' } });
  return { walk: { from: [W + 0.75, 0.3], look: [1.4, 0.8] } };
}
