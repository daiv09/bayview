// Kitchens and counters: wall runs with a sink and coffee machine, islands with stools, fridges and vending machines.
import * as THREE from 'three';
import { Assembly, box, cyl } from '../core/kit.js';
import { openable } from '../interactions/openable.js';
import { addWallShelf } from './decor.js';
import { addCoffeeMachine } from './equipment.js';
import { addSoft } from './lounge.js';
import { addPlant } from './plants.js';
import { addProp } from './prop.js';
import { addCabinet } from './storage.js';

function addFridge(ctx, g, { id, x, facts }) {
  const { mats: m } = ctx, q = new THREE.Group(); q.position.set(x, 0, 0); g.add(q);
  addProp(ctx, q, { id, name: 'Fridge', kind: 'Equipment', note: 'Tall fridge-freezer. Label your lunch.', facts, size: [0.68, 0.64], back: true, key: 'fridge' }, (a) => { a.add(m.silver, box(0.68, 0.02, 0.6, { r: 0 }), [0, 1.79, 0.31]).add(m.silver, box(0.68, 0.06, 0.6, { r: 0 }), [0, 0.03, 0.31]).add(m.white, box(0.64, 1.7, 0.02, { r: 0 }), [0, 0.92, 0.02]); for (const s of [-1, 1]) a.add(m.silver, box(0.03, 1.78, 0.6, { r: 0 }), [s * 0.325, 0.9, 0.31]); for (let i = 0; i < 5; i++) a.add(m.white, box(0.62, 0.012, 0.5, { r: 0 }), [0, 0.1 + i * 0.34, 0.28]).add([m.terracotta, m.mint, m.mustard, m.white, m.sky][i], box(0.14, 0.16, 0.14, { r: 0.02 }), [-0.14 + (i % 3) * 0.13, 0.19 + i * 0.34, 0.3]); });
  const door = new Assembly(`${id}/door`).add(m.silver, box(0.67, 1.72, 0.05, { r: 0.01 }), [0.335, 0, 0.025]).add(m.chrome, box(0.02, 0.6, 0.025, { r: 0 }), [0.6, 0.1, 0.075]).build(); door.name = `${id}/door`; door.position.set(-0.34, 0.92, 0.61); q.add(door);
  ctx.register(door, { name: 'Fridge door', kind: 'Cupboard door', note: 'Opens to the shelves inside.', facts, instant: true, front: [0, 1], ...openable(ctx, door, { prop: 'rotation', axis: 'y', open: -1.6, duration: 0.8, solid: 'open' }) });
}

/** Wall kitchen, w metres long. Origin: wall behind its middle. */
export function addKitchen(ctx, g, o) {
  const { mats: m } = ctx, w = o.w ?? 3.6, facts = { Location: o.label }, run = w - 0.72, cx = 0.36, n = Math.max(3, Math.round(run / 0.55));
  addFridge(ctx, g, { id: `${o.id}/fridge`, x: -w / 2 + 0.35, facts });
  const counter = new THREE.Group(); counter.position.set(cx, 0, 0); g.add(counter);
  addCabinet(ctx, counter, { id: `${o.id}/counter`, name: 'Kitchen counter', note: 'Base cupboards under a pale worktop.', facts, at: [0, 0.01], w: run, h: 0.9, d: 0.58, bays: 'LRDLRLRLR'.slice(0, n), handleY: 0.16, top: m.counter, front: o.front ? m[o.front] : undefined, contents: false, solid: false }); ctx.solidRect(counter, run, 0.62, [0, 0.31]);
  const sink = new Assembly(`${o.id}/sink`).add(m.steel, box(0.5, 0.012, 0.38, { r: 0 }), [0, 0.908, 0.3]).add(m.chrome, box(0.54, 0.008, 0.42, { r: 0.003 }), [0, 0.9055, 0.3]).add(m.chrome, cyl(0.013, 0.015, 0.28, 12), [0, 1.04, 0.08]).add(m.chrome, cyl(0.011, 0.011, 0.17, 10), [0, 1.18, 0.16], [Math.PI / 2, 0, 0]).build(); sink.name = `${o.id}/sink`; sink.position.x = -run / 2 + 0.55; counter.add(sink); ctx.register(sink, { name: 'Sink', kind: 'Equipment', note: 'Steel bowl with a tall mixer tap.', facts, front: [0, 1] });
  let machine; if (o.coffee !== false) machine = addCoffeeMachine(ctx, counter, { id: `${o.id}/coffee`, at: [run / 2 - 0.5, 0.903, 0.27], facts });
  addPlant(ctx, counter, { id: `${o.id}/plant`, kind: 3, at: [-run / 2 + 0.15, 0.2], y: 0.903, facts, seed: 1, shared: true });
  addWallShelf(ctx, counter, { id: `${o.id}/shelf`, at: [-run * 0.1, 1.42, 0], w: Math.min(1.5, run * 0.5), wall: null, facts });
  return { machine };
}
/** Island with stools along its front. Centred. */
export function addIsland(ctx, g, o) {
  const w = o.w ?? 2.4, n = o.n ?? Math.floor(w / 0.62), facts = { Location: o.label };
  addProp(ctx, g, { id: `${o.id}/block`, name: 'Kitchen island', kind: 'Table', note: 'Stand-up counter with room for a team.', facts, size: [w, 0.8] }, (a, m) => { a.add(m.counter, box(w, 0.045, 0.84, { r: 0.008 }), [0, 0.93, 0]).add(m.oak, box(w - 0.1, 0.84, 0.5, { r: 0 }), [0, 0.48, -0.13]).add(m.black, box(w - 0.14, 0.06, 0.46, { r: 0 }), [0, 0.03, -0.13]); for (let i = 1; i < Math.round(w / 0.6); i++) a.add(m.black, box(0.004, 0.8, 0.004, { r: 0 }), [-w / 2 + i * 0.6, 0.48, 0.121]); for (let i = 0; i < 4; i++) a.add([m.mustard, m.terracotta, m.olive, m.mustard][i], new THREE.SphereGeometry(0.045, 12, 8), [-0.06 + i * 0.045, 1.0, (i % 2) * 0.06]); a.add(m.white, cyl(0.15, 0.08, 0.06, 22, true), [0, 0.985, 0.02]); });
  for (let i = 0; i < n; i++) addSoft(ctx, g, { id: `${o.id}/stool-${i + 1}`, style: 'stool', at: [(i - (n - 1) / 2) * (w / n), 0.62], facts });
}
export function addVending(ctx, g, o) {
  addProp(ctx, g, { id: o.id, name: 'Vending machine', kind: 'Equipment', note: 'Snacks above, cold drinks below.', facts: { Location: o.label }, size: [0.9, 0.78], back: true, key: 'vending' }, (a, m) => { a.add(m.accent, box(0.9, 1.82, 0.72, { r: 0.015 }), [0, 0.93, 0.37]).add(m.bezel, box(0.62, 1.3, 0.02, { r: 0 }), [-0.1, 1.07, 0.735]).add(m.black, box(0.14, 0.5, 0.02, { r: 0 }), [0.34, 1.2, 0.735]).add(m.glow, box(0.1, 0.06, 0.005, { r: 0 }), [0.34, 1.38, 0.748]).add(m.black, box(0.5, 0.16, 0.02, { r: 0 }), [-0.1, 0.26, 0.735]); const cs = [m.red, m.mustard, m.sky, m.mint, m.orange, m.white]; for (let y = 0; y < 6; y++) for (let x = 0; x < 5; x++) a.add(cs[(x * 2 + y * 3) % 6], box(0.075, 0.13, 0.01, { r: 0 }), [-0.34 + x * 0.12, 0.52 + y * 0.21, 0.749]); });
}
/** Reception counter: raised front for visitors, working surface behind. */
export function addCounter(ctx, g, { id, w, facts }) {
  addProp(ctx, g, { id, name: 'Reception desk', kind: 'Desk', note: 'Raised counter in front, working height behind.', facts, size: [w, 0.95] }, (a, m) => { a.add(m.oak, box(w, 1.03, 0.05, { r: 0.004 }), [0, 0.53, 0.4]).add(m.counter, box(w + 0.04, 0.04, 0.34, { r: 0.008 }), [0, 1.065, 0.27]).add(m.oak, box(w - 0.06, 0.035, 0.66, { r: 0.004 }), [0, 0.7225, -0.14]).add(m.black, box(w - 0.1, 0.05, 0.03, { r: 0 }), [0, 0.025, 0.39]).add(m.accent, box(w, 0.1, 0.006, { r: 0 }), [0, 0.86, 0.427]); for (const s of [-1, 1]) a.add(m.oak, box(0.045, 1.03, 0.9, { r: 0, grain: 'y' }), [s * (w / 2 - 0.022), 0.53, -0.03]); });
}
