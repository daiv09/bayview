// Things that live on desks: notepads you can draw on, cups you can drink from, pens, folders.
import * as THREE from 'three';
import { Assembly, box, cyl } from '../core/kit.js';

export const DRINKS = {
  coffee: { label: 'Coffee', colour: 0x3a2215, fill: 0.92, pour: 3.4, hot: true },
  tea: { label: 'Tea', colour: 0xa8561c, fill: 0.9, pour: 3.2, hot: true },
  espresso: { label: 'Espresso', colour: 0x24130b, fill: 0.42, pour: 2.2, hot: true },
  water: { label: 'Hot water', colour: 0xbfdcea, fill: 0.92, pour: 3, hot: true },
};

/** A mug with a liquid surface that can rise and fall. Origin: centre of its base. */
export function buildCup(m, colour = m.white) {
  const g = new Assembly('cup').add(colour, cyl(0.041, 0.036, 0.092, 28, true), [0, 0.046, 0]).add(colour, cyl(0.036, 0.036, 0.004, 28), [0, 0.003, 0]).add(m.white, cyl(0.0385, 0.034, 0.088, 28, true).scale(-1, 1, 1), [0, 0.048, 0]).add(colour, new THREE.TorusGeometry(0.0398, 0.0014, 8, 28).rotateX(Math.PI / 2), [0, 0.092, 0])
    .add(colour, new THREE.TorusGeometry(0.024, 0.0055, 8, 18, Math.PI), [0.037, 0.047, 0], [0, 0, -Math.PI / 2]).build();
  const liquid = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ name: 'liquid', color: DRINKS.coffee.colour, roughness: 0.55, envMapIntensity: 0.3 })); liquid.name = 'liquid'; g.add(liquid);
  g.userData.moves = true; liquid.material.userData.own = true;
  const cup = { group: g, liquid, level: 0, drink: null, heat: 0,
    fill(drink, level) { cup.drink = drink; liquid.material.color.set(DRINKS[drink].colour); cup.setLevel(level); },
    setLevel(l) { cup.level = Math.max(0, l); liquid.visible = cup.level > 0.01; liquid.position.y = 0.009 + cup.level * 0.08; const r = 0.0335 + cup.level * 0.0042; liquid.scale.set(r, 1, r); },
    describe: () => (cup.level > 0.01 ? `${DRINKS[cup.drink].label}, ${Math.round(Math.min(1, cup.level / DRINKS[cup.drink].fill) * 100)}% left` : 'Empty') };
  cup.setLevel(0);
  return cup;
}
export function addCup(ctx, parent, { id, facts, at, turn = 0, colour, drink, level = 0, name = 'Mug' }) {
  const cup = buildCup(ctx.mats, colour); cup.group.name = id; cup.group.position.set(...at); cup.group.rotation.y = turn; parent.add(cup.group);
  if (drink) cup.fill(drink, level);
  const item = ctx.register(cup.group, { name, kind: 'Cup', note: 'Pick it up to carry it and drink from it.', facts, cup, front: [0, 1], status: () => (ctx.app.held === item ? `In your hand. ${cup.describe()}` : cup.describe()),
    actions: [{ id: 'take', label: () => (ctx.app.held === item ? 'Drink' : 'Pick up'), run: () => (ctx.app.held === item ? ctx.app.drink() : ctx.app.pickUp(item)) }] });
  return item;
}

/** A5 pad. pin is where a torn sheet goes: { on: Object3D, at: [x, y, z], turn }. */
export function addNotepad(ctx, parent, { id, facts, at, turn = 0, v = 0, pin }) {
  const { mats: m } = ctx, g = new Assembly('notepad').add(m.paper, box(0.148, 0.012, 0.21, { r: 0.001 }), [0, 0.006, 0]).add([m.navy, m.clay, m.teal, m.black][v % 4], box(0.15, 0.015, 0.022, { r: 0.002 }), [0, 0.008, -0.096]).add(m.silver, cyl(0.004, 0.004, 0.14, 10), [0.094, 0.005, 0.01], [Math.PI / 2, 0, 0.12]).add(m.bezel, cyl(0.0042, 0.0015, 0.014, 10), [0.0855, 0.005, 0.0865], [Math.PI / 2, 0, 0.12]).build({ cast: false });
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.144, 0.187).rotateX(-Math.PI / 2), Object.assign(new THREE.MeshStandardMaterial({ name: 'top-sheet', color: 0xffffff, roughness: 0.9 }), { userData: { own: true } })); page.name = 'top-sheet'; page.position.set(0, 0.0127, 0.0095); g.add(page);
  g.name = id; g.position.set(...at); g.rotation.y = turn; parent.add(g);
  const pad = { page, pin, torn: 0, pinned: 0, drawing: null };
  const item = ctx.register(g, { name: 'Notepad', kind: 'Notepad', note: 'A5 pad. Open it to sketch or write, then tear the page off.', facts, pad, front: [0, 1], opens: true, status: () => (pad.drawing ? 'Has a drawing' : 'Blank page') + (pad.torn ? `, ${pad.torn} torn off` : ''), actions: [{ id: 'write', label: () => 'Draw on it', run: () => ctx.app.openNotepad(item) }] });
  return item;
}

export function addPenHolder(ctx, parent, { id, facts, at, v = 0 }) {
  const { mats: m } = ctx, a = new Assembly('pen-holder').add([m.black, m.white, m.grey][v % 3], cyl(0.038, 0.036, 0.098, 24, true), [0, 0.05, 0]).add(m.black, cyl(0.036, 0.036, 0.004, 24), [0, 0.003, 0]).add(m.black, cyl(0.034, 0.033, 0.094, 24, true).scale(-1, 1, 1), [0, 0.05, 0]);
  [m.blue, m.clay, m.black, m.ochre].forEach((c, i) => { const t = i * 1.6 + v; a.add(c, cyl(0.0038, 0.0038, 0.15, 8), [Math.cos(t) * 0.016, 0.082, Math.sin(t) * 0.016], [Math.sin(t) * 0.15, 0, -Math.cos(t) * 0.15]); });
  const g = a.build({ cast: false }); g.name = id; g.position.set(...at); parent.add(g);
  ctx.register(g, { name: 'Pen holder', kind: 'Desk item', note: 'Four pens and pencils.', facts, front: [0, 1] });
}
export function addFolders(ctx, parent, { id, facts, at, v = 0, turn = 0 }) {
  const { mats: m } = ctx, cs = [m.blue, m.ochre, m.grey, m.teal, m.navy], a = new Assembly('folders');
  for (let i = 0; i < 3; i++) a.add(cs[(v + i) % 5], box(0.225, 0.009, 0.31, { r: 0.002 }), [0, 0.005 + i * 0.012, 0], [0, (i - 1) * 0.07, 0]).add(m.paper, box(0.21, 0.004, 0.297, { r: 0 }), [0.004, 0.011 + i * 0.012, 0.004], [0, (i - 1) * 0.07, 0]);
  const g = a.build({ cast: false }); g.name = id; g.position.set(...at); g.rotation.y = turn; parent.add(g);
  ctx.register(g, { name: 'Project folders', kind: 'Desk item', note: 'Three card folders, stacked.', facts, front: [0, 1] });
}
