// Rugs, wall pieces, water dispenser, magazine rack.
import * as THREE from 'three';
import { Assembly, box, contactShadow, cyl, rng } from '../core/kit.js';

export function addRug(ctx, parent, { id = 'rug', at: [x, z], w, d, round }) {
  const g = new Assembly(id).add(ctx.mats.rug, round ? cyl(w / 2, w / 2, 0.01, 56) : box(w, 0.01, d, { r: 0.004 }), [x, 0.0055, z]).build({ cast: false });
  g.name = id; g.traverse((o) => { o.userData.decor = true; o.raycast = () => {}; }); parent.add(g);
}

function artTexture(seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 200; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#f7f6f2'; g.fillRect(0, 0, 256, 200);
  const palette = [['#9db39a', '#56745c', '#d9c7a3'], ['#a7b7c2', '#4d6678', '#d8cfc2'], ['#d2a78c', '#8a5d49', '#e5d9c7']][seed % 3];
  if (seed % 2) for (let i = 0; i < 9; i++) { const a = -1.57 + (i - 4) * 0.24, l = 70 + r() * 40; g.save(); g.translate(128, 172); g.rotate(a); g.fillStyle = palette[i % 2]; g.beginPath(); g.ellipse(l * 0.62, 0, l * 0.45, 9 + r() * 5, 0, 0, 7); g.fill(); g.restore(); }
  else for (let i = 0; i < 4; i++) { g.fillStyle = palette[i % 3]; g.globalAlpha = 0.8; g.beginPath(); g.moveTo(20, 70 + i * 30); g.bezierCurveTo(90, 20 + i * 38 + r() * 30, 150, 120 + i * 14, 236, 60 + i * 32); g.lineTo(236, 180); g.lineTo(20, 180); g.fill(); g.globalAlpha = 1; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Framed print. at is [x, y, z] in the room, turn points it into the room, wall is the wall it hangs on. */
export function addArt(ctx, parent, { id, at, turn = 0, w = 0.6, h = 0.46, seed = 1, wall, facts }) {
  const { mats: m } = ctx, g = new Assembly(id).add(seed % 3 ? m.oak : m.black, box(w, h, 0.022, { r: 0.003 }), [0, 0, 0.012]).add(m.paper, box(w - 0.04, h - 0.04, 0.004, { r: 0 }), [0, 0, 0.0225]).build({ cast: false });
  const print = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, h - 0.1), new THREE.MeshStandardMaterial({ name: 'print', map: artTexture(seed), roughness: 0.9 })); print.position.z = 0.0255; g.add(print);
  g.name = id; g.position.set(...at); g.rotation.y = turn; parent.add(g); ctx.mount(wall, g);
  ctx.register(g, { name: 'Framed print', kind: 'Wall art', note: seed % 2 ? 'Botanical study in muted greens and tans.' : 'Layered landscape in soft tones.', facts, front: [0, 1] });
}

export function addWhiteboard(ctx, parent, { id, at, turn = 0, w = 1.8, h = 0.95, wall, facts }) {
  const { mats: m } = ctx, g = new Assembly(id).add(m.aluminium, box(w, h, 0.022, { r: 0.004 }), [0, 0, 0.012]).add(m.aluminium, box(w * 0.5, 0.014, 0.07), [0, -h / 2 + 0.005, 0.045]).add(m.blue, cyl(0.007, 0.007, 0.12, 10), [-0.1, -h / 2 + 0.02, 0.05], [0, 0, Math.PI / 2]).add(m.clay, cyl(0.007, 0.007, 0.12, 10), [0.08, -h / 2 + 0.02, 0.05], [0, 0, Math.PI / 2]).build({ cast: false });
  const c = document.createElement('canvas'); c.width = 720; c.height = 380; const x = c.getContext('2d'); x.fillStyle = '#fdfdfc'; x.fillRect(0, 0, 720, 380);
  x.font = '600 34px Figtree, system-ui, sans-serif'; x.fillStyle = '#26364d'; x.fillText('Today', 40, 62); x.font = '400 24px Figtree, system-ui, sans-serif';
  ['Visitor check-in from 9:00', 'Counselling, 11:00 and 15:30', 'Team review in the hall, 16:00'].forEach((s, i) => { x.strokeStyle = '#2f6ea8'; x.lineWidth = 3; x.strokeRect(42, 102 + i * 54, 20, 20); x.fillText(s, 80, 121 + i * 54); });
  x.strokeStyle = '#a9593c'; x.lineWidth = 4; x.beginPath(); x.moveTo(500, 300); x.bezierCurveTo(540, 200, 590, 280, 670, 120); x.stroke(); x.beginPath(); x.moveTo(480, 100); x.lineTo(480, 310); x.lineTo(690, 310); x.strokeStyle = '#26364d'; x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.05, h - 0.05), new THREE.MeshStandardMaterial({ name: 'whiteboard', map: t, roughness: 0.35 })); face.position.z = 0.0245; g.add(face);
  g.name = id; g.position.set(...at); g.rotation.y = turn; parent.add(g); ctx.mount(wall, g);
  ctx.register(g, { name: 'Whiteboard', kind: 'Wall board', note: 'Sample notes for the day.', facts, front: [0, 1] });
}

export function addWaterDispenser(ctx, parent, { id, at: [x, z], turn = 0, facts }) {
  const { mats: m } = ctx, bottle = [[0, 0], [0.05, 0], [0.055, 0.05], [0.13, 0.1], [0.135, 0.2], [0.128, 0.215], [0.135, 0.23], [0.135, 0.36], [0.11, 0.395], [0, 0.4]].map(([a, b]) => new THREE.Vector2(a, b));
  const g = new Assembly(id).add(m.white, box(0.32, 0.96, 0.33, { r: 0.02, seg: 2 }), [0, 0.49, 0]).add(m.grey, box(0.24, 0.2, 0.01, { r: 0 }), [0, 0.74, 0.1665]).add(m.steel, box(0.22, 0.014, 0.1), [0, 0.645, 0.2]).add(m.blue, cyl(0.012, 0.012, 0.045, 12), [-0.05, 0.79, 0.19]).add(m.clay, cyl(0.012, 0.012, 0.045, 12), [0.05, 0.79, 0.19]).add(m.white, cyl(0.1, 0.13, 0.05, 28), [0, 0.99, 0]).add(m.water, new THREE.LatheGeometry(bottle, 32), [0, 0.99, 0]).build();
  g.name = id; g.position.set(x, 0, z); g.rotation.y = turn; g.add(contactShadow(0.55, 0.55, 0.45)); parent.add(g); ctx.solid(g);
  ctx.register(g, { name: 'Water dispenser', kind: 'Equipment', note: 'Bottled water with a cold tap and a hot tap.', facts, front: [0, 1] });
}

export function addMagazineRack(ctx, parent, { id, at: [x, z], turn = 0, facts }) {
  const { mats: m } = ctx, a = new Assembly(id), cs = [m.blue, m.clay, m.ochre, m.teal, m.navy, m.white, m.grey];
  for (const s of [-1, 1]) a.add(m.oak, box(0.025, 1.25, 0.3, { grain: 'y' }), [s * 0.34, 0.625, 0]);
  for (let i = 0; i < 4; i++) {
    const y = 0.12 + i * 0.29; a.add(m.oak, box(0.66, 0.018, 0.12), [0, y, 0.05 - i * 0.02]).add(m.oak, box(0.66, 0.24, 0.012), [0, y + 0.12, -0.03 - i * 0.02], [-0.22, 0, 0]).add(m.black, box(0.66, 0.012, 0.012), [0, y + 0.06, 0.1 - i * 0.02]);
    for (let k = 0; k < 3; k++) { const c = cs[(i * 3 + k) % 7]; a.add(c, box(0.18, 0.24, 0.008, { r: 0.001 }), [(k - 1) * 0.21, y + 0.135, 0.0 - i * 0.02], [-0.22, 0, 0]).add(m.paper, box(0.13, 0.035, 0.0085, { r: 0 }), [(k - 1) * 0.21, y + 0.205, -0.0145 - i * 0.02], [-0.22, 0, 0]); }
  }
  const g = a.build(); g.name = id; g.position.set(x, 0, z); g.rotation.y = turn; g.add(contactShadow(0.9, 0.5, 0.4)); parent.add(g); ctx.solid(g);
  ctx.register(g, { name: 'Magazine rack', kind: 'Furniture', note: 'Four oak tiers of magazines and leaflets.', facts, front: [0, 1] });
}

export function addWallShelf(ctx, parent, { id, at, turn = 0, w = 1.6, wall, facts }) {
  const { mats: m } = ctx, r = rng(8), a = new Assembly(id);
  for (const y of [0, 0.34]) { a.add(m.oak, box(w, 0.026, 0.22), [0, y, 0.11]); for (const s of [-1, 1]) a.add(m.black, box(0.016, 0.09, 0.18), [s * (w / 2 - 0.14), y - 0.055, 0.09]); }
  let x = -w / 2 + 0.12; while (x < w / 2 - 0.1) { const c = [m.white, m.ochre, m.teal, m.grey, m.clay][(r() * 5) | 0], h = 0.11 + r() * 0.07; a.add(c, cyl(0.045, 0.045, h, 20), [x, 0.013 + h / 2, 0.11]).add(m.oak, cyl(0.047, 0.047, 0.014, 20), [x, 0.02 + h, 0.11]); x += 0.15 + r() * 0.08; }
  for (let i = 0; i < 5; i++) a.add(m.white, cyl(0.07, 0.045, 0.045, 24), [-w / 2 + 0.2, 0.376 + i * 0.016, 0.11]); for (let i = 0; i < 4; i++) a.add(m.white, cyl(0.085, 0.06, 0.012, 24), [w / 2 - 0.3, 0.36 + i * 0.013, 0.11]);
  const g = a.build(); g.name = id; g.position.set(...at); g.rotation.y = turn; parent.add(g); ctx.mount(wall, g);
  ctx.register(g, { name: 'Pantry shelf', kind: 'Wall shelf', note: 'Jars, bowls and plates on two oak shelves.', facts, front: [0, 1] });
}
