// Staff Room: pantry wall with the coffee machine, round table, and a double desk.
import * as THREE from 'three';
import { addArt, addRug, addWallShelf, addWaterDispenser } from '../furniture/decor.js';
import { addCoffeeMachine } from '../furniture/equipment.js';
import { addPlant } from '../furniture/plants.js';
import { addDiningChair, addSwivelChair } from '../furniture/seating.js';
import { addCabinet } from '../furniture/storage.js';
import { addTable, DESK } from '../furniture/tables.js';
import { addStation } from '../furniture/workstations.js';

export function staffRoom(ctx, g, { N, S, E, W }) {
  const { mats: m } = ctx, pantry = { Location: 'Pantry, north wall' };
  addWaterDispenser(ctx, g, { id: 'staff-water', at: [W + 0.3, N + 0.3], facts: pantry });
  addCabinet(ctx, g, { id: 'pantry-counter', name: 'Pantry counter', note: 'Low oak counter with cupboards and a bay of drawers.', facts: pantry, at: [W + 1.76, N + 0.01], w: 2.3, h: 0.9, d: 0.58, bays: 'LRDLR', handleY: 0.16, top: m.white });
  const machine = addCoffeeMachine(ctx, g, { id: 'coffee-machine', at: [W + 1.85, 0.903, N + 0.27], facts: pantry });
  addPlant(ctx, g, { id: 'pantry-plant', kind: 3, at: [W + 2.7, N + 0.28], y: 0.903, place: 'Pantry counter', seed: 51 });
  addWallShelf(ctx, g, { id: 'pantry-shelf', at: [W + 2.35, 1.5, N], w: 1.05, wall: 'hall-south', facts: pantry });
  addCabinet(ctx, g, { id: 'pantry-unit', name: 'Pantry unit', note: 'Tall cupboard with open shelves beside it.', facts: pantry, at: [W + 3.6, N + 0.01], w: 1.3, h: 1.88, d: 0.45, bays: 'LRO', shelves: 4, body: m.oak, front: m.white, handleY: -0.05 });
  addCabinet(ctx, g, { id: 'staff-cabinet', name: 'Staff lockers', note: 'Four oak lockers, each with its own door.', facts: { Location: 'North-east corner' }, at: [E - 1.15, N + 0.01], w: 2.1, h: 1.88, d: 0.45, bays: 'LRLR', shelves: 2 });

  addTable(ctx, g, { id: 'round-table', name: 'Round table', note: 'Oak café table for three.', facts: { Location: 'By the pantry' }, at: [-1.0, 0.95], round: true, w: 1.05, h: 0.74 });
  [[-1.0, 0.1, Math.PI], [-1.78, 1.5, -1.0], [-0.22, 1.5, 1.0]].forEach(([x, z, turn], i) => addDiningChair(ctx, g, { id: `dining-chair-${i + 1}`, facts: { Location: 'Round table' }, at: [x, z], turn, half: [0.25, 0.25] }));

  /* Double desk: two stations side by side, with a guest chair across from each. */
  const bench = new THREE.Group(); bench.name = 'double-desk'; bench.position.set(1.95, 0, 0.35); g.add(bench);
  addRug(ctx, g, { at: [1.95, 0.85], w: 3.3, d: 2.9 });
  [-0.75, 0.75].forEach((x, i) => {
    addStation(ctx, bench, { id: `staff-desk-${i + 1}`, name: `Double desk, ${i ? 'right' : 'left'}`, v: 3 + i * 3, x, pin: { on: g, at: [E - 0.015, 1.5, -1.2 + i * 0.26], turn: -Math.PI / 2, wall: 'east' } });
    addSwivelChair(ctx, bench, { id: `staff-guest-chair-${i + 1}`, name: 'Guest chair', facts: { Location: 'Double desk, far side' }, at: [x, -0.42], turn: Math.PI, rest: i ? 0.2 : -0.15, spin: i });
  });
  ctx.solidBox(bench, [0, 0.4], [DESK.width, DESK.depth / 2 + 0.02]);
  addPlant(ctx, g, { id: 'staff-plant', kind: 0, at: [E - 0.45, S - 0.45], place: 'South-east corner', seed: 52 });
  addArt(ctx, g, { id: 'staff-art', at: [W + 0.005, 1.55, 2.15], turn: Math.PI / 2, seed: 5, wall: 'corridor-east', facts: { Location: 'West wall' } });
  const [cx, cz] = ctx.centre;
  return { walk: { from: [W + 1.0, 0.75], look: [0.2, -1.6] }, machine, presets: { coffee: { position: [cx + W + 2.1, 1.6, cz + N + 2.15], target: [cx + W + 1.75, 1.08, cz + N + 0.3], fov: 42 } } };
}
