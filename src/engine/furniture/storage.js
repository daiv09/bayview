// Cabinets, credenzas, bookcases and drawer pedestals, plus the binders and books that sit in and on them.
// Each door and each drawer is registered on its own, with its own hinge or runner.
import * as THREE from 'three';
import { Assembly, box, contactShadow, cyl, rng } from '../core/kit.js';
import { openable } from '../interactions/openable.js';

const ORDINAL = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth'];

/** A door on a vertical hinge. The returned group's origin is the hinge line. */
function hingedDoor(name, m, { w, h, left, front, handleY }) {
  const s = left ? 1 : -1, len = Math.min(0.2, h * 0.4);
  const door = new Assembly(name).add(front, box(w - 0.004, h - 0.004, 0.02, { grain: 'y', r: 0.003 }), [(s * w) / 2, 0, 0.01]).add(m.black, box(0.012, len, 0.012), [s * (w - 0.045), handleY, 0.044]);
  for (const k of [-1, 1]) door.add(m.black, box(0.01, 0.01, 0.024, { r: 0 }), [s * (w - 0.045), handleY + k * (len / 2 - 0.015), 0.03]);
  return door.build();
}

/** One drawer: front panel, handle and an open tray behind it. Origin: bottom centre of the front. */
function drawerTray(name, m, { w, h, d, front, paper }) {
  const t = new Assembly(name).add(front, box(w - 0.005, h - 0.005, 0.018), [0, h / 2, 0.009]).add(m.black, box(Math.min(0.16, w * 0.4), 0.012, 0.02), [0, h - 0.035, 0.026]).add(m.grey, box(w - 0.06, 0.008, d - 0.05, { r: 0 }), [0, 0.02, -d / 2 + 0.03]);
  for (const s of [-1, 1]) t.add(m.grey, box(0.01, h * 0.6, d - 0.05, { r: 0 }), [s * (w / 2 - 0.035), h * 0.32, -d / 2 + 0.03]);
  t.add(m.grey, box(w - 0.06, h * 0.6, 0.01, { r: 0 }), [0, h * 0.32, -d + 0.06]);
  if (paper) t.add(m.paper, box(0.21, 0.02, 0.29, { r: 0 }), [0, 0.035, -d / 2 + 0.06]).add(m.blue, cyl(0.004, 0.004, 0.14, 8), [-0.03, 0.05, -0.1], [Math.PI / 2, 0, 0.9]);
  else t.add(m.navy, box(0.23, 0.05, 0.3, { r: 0 }), [0, 0.05, -d / 2 + 0.03]);
  const g = t.build(); for (const o of g.children) if (o.material !== front && o.material !== m.black) { o.userData.inside = true; o.castShadow = false; }
  return g;
}
function registerDrawer(ctx, tray, { label, facts, depth, unit }) {
  const o = openable(ctx, tray, { prop: 'position', axis: 'z', open: tray.position.z + depth, duration: 0.65 });
  ctx.register(tray, { name: label, kind: 'Drawer', note: `Slides out of the ${unit.toLowerCase()} on its own runners.`, facts, instant: true, front: [0, 1], ...o });
}

/** Three-drawer pedestal. The fronts face +z. */
export function addPedestal(ctx, parent, { id, facts, at: [x, z], turn = 0, oak = false, w = 0.4, h = 0.6, d = 0.52, rows = [0.25, 0.13, 0.13], name = 'Drawer unit' }) {
  const { mats: m } = ctx, t = 0.016, body = oak ? m.oak : m.white, g = new THREE.Group(); g.name = id; g.position.set(x, 0, z); g.rotation.y = turn; parent.add(g);
  const ih = h - 0.05, sum = rows.reduce((p, q) => p + q, 0), space = ih - t * 2 - 0.006 * rows.length;
  g.add(new Assembly(`${id}-case`).add(body, box(t, ih, d, { grain: 'y' }), [-w / 2 + t / 2, ih / 2 + 0.05, 0]).add(body, box(t, ih, d, { grain: 'y' }), [w / 2 - t / 2, ih / 2 + 0.05, 0]).add(body, box(w, t, d), [0, h - t / 2, 0]).add(body, box(w, t, d), [0, 0.05 + t / 2, 0]).add(body, box(w, ih, t), [0, ih / 2 + 0.05, -d / 2 + t / 2]).add(m.black, box(w - 0.04, 0.05, d - 0.05, { r: 0 }), [0, 0.025, 0]).build());
  ctx.register(g, { name, kind: 'Storage', note: `${oak ? 'Light-oak' : 'White'} pedestal with ${rows.length} separate drawers.`, facts, front: [0, 1] });
  let y = 0.05 + t;
  rows.forEach((r, i) => {
    const dh = (r / sum) * space, tray = drawerTray(`${id}/drawer-${rows.length - i}`, m, { w: w - 0.002, h: dh, d, front: body, paper: i === rows.length - 1 });
    tray.position.set(0, y, d / 2 - 0.004); g.add(tray); y += dh + 0.006;
    registerDrawer(ctx, tray, { label: `${['Top', 'Middle', 'Bottom'][rows.length - 1 - i] ?? `Level ${i + 1}`} drawer`, facts, depth: d * (0.62 - 0.14 * (rows.length - 1 - i) * 0.5), unit: name });
  });
  return g;
}

/**
 * General cabinet. `bays` is one letter per equal bay, left to right:
 * L = door hinged left, R = door hinged right, O = open shelves, D = three drawers.
 * Origin: floor, centred, back at z = 0, fronts at +z.
 */
export function addCabinet(ctx, parent, { id, name, note, facts, at: [x, z], turn = 0, w, h, d, bays, shelves = 1, plinth = 0.07, body, front, top, handleY = 0, contents, solid = true, lift = 0 }) {
  const { mats: m } = ctx, g = new THREE.Group(), t = 0.022, ih = h - plinth, bw = w / bays.length, r = rng(id.length * 31 + Math.round(w * 100));
  body ??= m.oak; front ??= m.oak; top ??= m.oak;
  const a = new Assembly(`${id}-case`).add(top, box(w, t + 0.006, d + 0.024, { r: 0.004 }), [0, h - t / 2, d / 2 + 0.012]).add(body, box(w - 0.004, t, d - 0.004, { r: 0 }), [0, plinth + t / 2, d / 2]).add(body, box(w - 0.004, ih - t, 0.012, { r: 0, grain: 'y' }), [0, plinth + (ih - t) / 2, 0.006]);
  if (plinth > 0.02) a.add(m.black, box(w - 0.05, plinth, d - 0.06, { r: 0 }), [0, plinth / 2, d / 2 - 0.01]);
  for (const s of [-1, 1]) a.add(body, box(t, ih - t, d, { grain: 'y', r: 0.002 }), [s * (w / 2 - t / 2), plinth + (ih - t) / 2, d / 2]);
  for (let i = 1; i < bays.length; i++) if (!(bays[i - 1] === 'L' && bays[i] === 'R')) a.add(body, box(t, ih - t * 2, d - 0.004, { r: 0, grain: 'y' }), [-w / 2 + bw * i, plinth + ih / 2, d / 2 - 0.001]);
  const step = ih / (shelves + 1);
  [...bays].forEach((kind, i) => {
    if (kind === 'D') return;
    const cx = -w / 2 + bw * (i + 0.5);
    for (let s = 1; s <= shelves; s++) a.add(body, box(bw - 0.006, 0.018, d - 0.04, { r: 0 }), [cx, plinth + step * s, d / 2 - 0.014]);
    if (contents !== false) for (let s = 0; s <= shelves; s++) fillShelf(a, m, r, cx - bw / 2 + 0.03, cx + bw / 2 - 0.03, plinth + step * s + (s ? 0.01 : t), Math.min(step - 0.05, 0.31), d, kind);
  });
  g.add(a.build());
  const shade = contactShadow(w * 1.12, d * 2.1, 0.45); shade.position.z = d * 0.55; if (!lift) g.add(shade);
  g.name = id; g.position.set(x, lift, z); g.rotation.y = turn; parent.add(g); if (solid) ctx.solid(g);
  ctx.register(g, { name, kind: 'Storage', note, facts, front: [0, 1] });

  const dh = ih - t - 0.004; let doors = 0;
  const total = [...bays].filter((k) => k === 'L' || k === 'R').length;
  [...bays].forEach((kind, i) => {
    const x0 = -w / 2 + bw * i;
    if (kind === 'L' || kind === 'R') {
      const left = kind === 'L', door = hingedDoor(`${id}/door-${++doors}`, m, { w: bw, h: dh, left, front, handleY });
      door.position.set(left ? x0 : x0 + bw, plinth + dh / 2 + 0.002, d + 0.001); g.add(door);
      const label = total === 1 ? 'Door' : total === 2 ? `${doors === 1 ? 'Left' : 'Right'} door` : `${ORDINAL[doors - 1]} door`.replace(/^./, (c) => c.toUpperCase());
      ctx.register(door, { name: `${label}, ${name.toLowerCase()}`, kind: 'Cupboard door', note: 'Swings on its own hinge.', facts, instant: true, front: [0, 1], ...openable(ctx, door, { prop: 'rotation', axis: 'y', open: left ? -1.52 : 1.52, duration: 0.85, solid: lift ? false : 'open' }) });
    }
    if (kind === 'D') {
      const n = 3, each = (dh - 0.006 * n) / n;
      for (let k = 0; k < n; k++) {
        const tray = drawerTray(`${id}/bay-${i + 1}-drawer-${n - k}`, m, { w: bw - 0.01, h: each, d: d - 0.03, front, paper: k === n - 1 });
        tray.position.set(x0 + bw / 2, plinth + t + k * (each + 0.005), d - 0.002); g.add(tray);
        registerDrawer(ctx, tray, { label: `${['Top', 'Middle', 'Bottom'][n - 1 - k]} drawer, ${name.toLowerCase()}`, facts, depth: d * 0.6, unit: name });
      }
    }
  });
  return g;
}

/** Packs binders, books or boxes between two x positions. */
function fillShelf(a, m, r, x0, x1, y, h, d, kind) {
  if (h < 0.12 || r() < 0.12) return;
  const colours = [m.navy, m.grey, m.white, m.blue, m.black, m.teal];
  if (r() < 0.3) { const w = Math.min(0.34, x1 - x0 - 0.02); a.add(r() < 0.5 ? m.grey : m.white, box(w, h * 0.7, d * 0.62), [(x0 + x1) / 2, y + h * 0.35, d * 0.45]); return; }
  let x = x0; const end = x0 + (x1 - x0) * (0.55 + r() * 0.45);
  while (x < end - 0.05) { const w = kind === 'O' ? 0.028 + r() * 0.03 : 0.05, t = h * (kind === 'O' ? 0.75 + r() * 0.24 : 0.96); a.add(colours[(r() * 6) | 0], box(w, t, d * 0.55, { r: 0.002 }), [x + w / 2, y + t / 2, d * 0.5]); x += w + 0.003; }
}

/* ---------- Loose shelf items ---------- */

function binderRow(name, m, colours, count) {
  const a = new Assembly(name);
  for (let i = 0; i < count; i++) {
    const x = i * 0.074, tilt = i === count - 1 ? 0.09 : 0;
    a.add(colours[i % colours.length], box(0.07, 0.315, 0.27, { r: 0.004 }), [x + tilt * 0.17, 0.158, 0], [0, 0, -tilt]).add(m.paper, box(0.044, 0.12, 0.002, { r: 0 }), [x + tilt * 0.2, 0.2, 0.1355], [0, 0, -tilt]).add(m.aluminium, cyl(0.011, 0.011, 0.003, 16), [x + tilt * 0.1, 0.07, 0.1355], [Math.PI / 2, 0, 0]);
  }
  return a.build();
}
function bookRow(name, m, count) {
  const a = new Assembly(name), r = rng(17), cs = [m.clay, m.navy, m.ochre, m.teal, m.white, m.grey, m.black, m.blue]; let x = 0;
  for (let i = 0; i < count; i++) {
    const t = 0.02 + r() * 0.026, h = 0.2 + r() * 0.085, d = 0.15 + r() * 0.05;
    a.add(cs[(i * 3) % 8], box(t, h, d, { r: 0.002 }), [x + t / 2, h / 2, 0.1 - d / 2]).add(m.paper, box(t - 0.006, h + 0.001, d - 0.012, { r: 0 }), [x + t / 2, h / 2 - 0.002, 0.093 - d / 2]).add(i % 2 ? m.paper : m.ochre, box(t * 0.6, 0.035, 0.001, { r: 0 }), [x + t / 2, h * 0.72, 0.1006]); x += t + 0.0015;
  }
  return a.build();
}
function magazineFiles(name, m) {
  const a = new Assembly(name);
  for (let i = 0; i < 5; i++) {
    const x = i * 0.094, c = [m.grey, m.white, m.grey, m.white, m.blue][i];
    a.add(c, box(0.088, 0.25, 0.006), [x, 0.125, 0.12]).add(c, box(0.088, 0.3, 0.006), [x, 0.15, -0.12]).add(c, box(0.088, 0.006, 0.24), [x, 0.004, 0]);
    for (const s of [-1, 1]) a.add(c, box(0.004, 0.25, 0.24), [x + s * 0.042, 0.125, 0]);
    for (let k = 0; k < 4; k++) a.add([m.paper, m.ochre, m.paper, m.teal][k], box(0.012, 0.285 - k * 0.006, 0.21, { r: 0 }), [x - 0.027 + k * 0.018, 0.15, 0]);
    a.add(m.paper, box(0.05, 0.06, 0.002, { r: 0 }), [x, 0.17, 0.124]);
  }
  return a.build();
}
export function addShelfItem(ctx, parent, { id, type, at, count = 8, colours, turn = 0, facts }) {
  const { mats: m } = ctx, palette = colours ?? [m.black, m.black, m.navy];
  const [object, item] = type === 'binders' ? [binderRow(id, m, palette, count), { name: 'Binders', note: 'Lever-arch binders with label windows.' }] : type === 'books' ? [bookRow(id, m, count), { name: 'Reference books', note: 'Manuals and handbooks.' }] : [magazineFiles(id, m), { name: 'Project files', note: 'Upright holders packed with folders.' }];
  object.position.set(...at); object.rotation.y = turn; parent.add(object);
  ctx.register(object, { kind: 'Shelf item', front: [0, 1], facts: { ...facts, Contents: type === 'files' ? '5 holders' : `${count} ${type}` }, ...item });
}
