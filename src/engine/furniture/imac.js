// Silver all-in-one computer with a white keyboard and mouse.
// The body is a thin slab whose back swells toward the middle; the stand is one bent sheet of aluminium.
import * as THREE from 'three';
import { Assembly, box, cyl } from '../core/kit.js';
import { SCREEN_MODES, screenTexture } from '../core/materials.js';
import { switchableScreen } from '../interactions/openable.js';

const W = 0.65, H = 0.462, CHIN = 0.072, BOTTOM = 0.112;
export const SCREEN = { width: 0.598, height: 0.3364 };

/** Rounded rectangle centred on x, from y0 to y1, with separate top and bottom radii. */
function slab(w, y0, y1, top, bottom) {
  const s = new THREE.Shape(), x = w / 2;
  s.moveTo(-x + bottom, y0); s.lineTo(x - bottom, y0); if (bottom) s.quadraticCurveTo(x, y0, x, y0 + bottom);
  s.lineTo(x, y1 - top); if (top) s.quadraticCurveTo(x, y1, x - top, y1);
  s.lineTo(-x + top, y1); if (top) s.quadraticCurveTo(-x, y1, -x, y1 - top);
  s.lineTo(-x, y0 + bottom); if (bottom) s.quadraticCurveTo(-x, y0, -x + bottom, y0);
  return s;
}

function logo(size) {
  const s = new THREE.Shape(), k = size;
  s.moveTo(0, 0.26 * k); s.bezierCurveTo(0.14 * k, 0.36 * k, 0.33 * k, 0.35 * k, 0.43 * k, 0.2 * k);
  s.bezierCurveTo(0.24 * k, 0.07 * k, 0.26 * k, -0.17 * k, 0.47 * k, -0.25 * k);
  s.bezierCurveTo(0.39 * k, -0.45 * k, 0.25 * k, -0.62 * k, 0.11 * k, -0.53 * k); s.bezierCurveTo(0.04 * k, -0.49 * k, -0.04 * k, -0.49 * k, -0.11 * k, -0.53 * k);
  s.bezierCurveTo(-0.3 * k, -0.63 * k, -0.5 * k, -0.2 * k, -0.45 * k, 0.06 * k); s.bezierCurveTo(-0.4 * k, 0.33 * k, -0.16 * k, 0.37 * k, 0, 0.26 * k);
  const leaf = new THREE.Shape(); leaf.moveTo(0, 0.34 * k); leaf.bezierCurveTo(0, 0.5 * k, 0.1 * k, 0.6 * k, 0.21 * k, 0.62 * k); leaf.bezierCurveTo(0.22 * k, 0.48 * k, 0.13 * k, 0.36 * k, 0, 0.34 * k);
  return [new THREE.ShapeGeometry(s, 10), new THREE.ShapeGeometry(leaf, 8)];
}

/** Swollen back panel: 5 mm at the rim, about 45 mm in the middle. */
function backShell() {
  const g = new THREE.PlaneGeometry(W - 0.004, H - 0.004, 14, 12).rotateY(Math.PI), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (W / 2), v = p.getY(i) / (H / 2); p.setZ(i, -0.006 - 0.04 * Math.pow(Math.max(0, 1 - u * u), 0.7) * Math.pow(Math.max(0, 1 - v * v), 0.7)); }
  g.computeVertexNormals(); return g;
}

/** Bends a strip along a side-view path; width grows toward the foot. */
function standSheet() {
  const path = new THREE.CatmullRomCurve3([[0.3, -0.045], [0.2, -0.066], [0.09, -0.088], [0.035, -0.09], [0.008, -0.062], [0.0045, 0.0], [0.0045, 0.1]].map(([y, z]) => new THREE.Vector3(0, y, z)), false, 'catmullrom', 0.4);
  const g = new THREE.BoxGeometry(1, 1, 1, 2, 24, 1), p = g.attributes.position, t = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    const k = p.getY(i) + 0.5; path.getPointAt(k, c); path.getTangentAt(k, t);
    const w = 0.155 + 0.045 * Math.pow(THREE.MathUtils.smoothstep(k, 0.45, 0.85), 1.4), d = p.getZ(i) * 0.008;
    p.setXYZ(i, p.getX(i) * w, c.y + t.z * d, c.z - t.y * d);
  }
  g.computeVertexNormals(); return g;
}

export function imacTemplate(m) {
  const g = new THREE.Group(); g.name = 'imac';
  const head = new Assembly('imac-body'), y0 = -H / 2, chinTop = y0 + CHIN;
  head.add(m.silver, new THREE.ExtrudeGeometry(slab(W, y0, H / 2, 0.016, 0.016), { depth: 0.006, bevelEnabled: false, curveSegments: 6 }), [0, 0, -0.006]);
  head.add(m.silver, backShell());
  head.add(m.bezel, new THREE.ShapeGeometry(slab(W - 0.001, chinTop, H / 2, 0.016, 0), 6), [0, 0, 0.0006]);
  const [apple, leaf] = logo(0.028); head.add(m.bezel, apple, [0, y0 + CHIN * 0.5, 0.0008]).add(m.bezel, leaf, [0, y0 + CHIN * 0.5, 0.0008]);
  head.add(m.steel, new THREE.CircleGeometry(0.0022, 12), [0, H / 2 - 0.0135, 0.0009]);
  const body = head.build(); body.position.set(0, BOTTOM + H / 2, 0); body.rotation.x = -0.05;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SCREEN.width, SCREEN.height), new THREE.MeshBasicMaterial({ name: 'screen', toneMapped: false }));
  screen.name = 'screen'; screen.position.set(0, (chinTop + H / 2) / 2, 0.0012); body.add(screen);
  g.add(body, new Assembly('imac-stand').add(m.silver, standSheet()).add(m.silver, cyl(0.03, 0.03, 0.02, 20), [0, 0.3, -0.044], [Math.PI / 2, 0, 0]).build());
  return g;
}

export function keyboardTemplate(m) {
  const a = new Assembly('magic-keyboard').add(m.silver, box(0.29, 0.007, 0.118, { r: 0.0035, seg: 2 }), [0, 0.0062, 0], [0.035, 0, 0]);
  const key = (x, z, w, d = 0.0172) => a.add(m.keyWhite, box(w, 0.0035, d, { r: 0 }), [x, 0.0108 - z * 0.035, z]);
  for (let i = 0; i < 14; i++) key((i - 6.5) * 0.02, -0.049, 0.0178, 0.0105);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 14; i++) { if (row && (i === 0 || i === 13)) { key(i ? 0.1262 + 0.0025 * row : -0.1262 - 0.0025 * row, -0.0325 + row * 0.0198, 0.022 - row * 0.004 + 0.004); continue; } key((i - 6.5) * 0.02, -0.0325 + row * 0.0198, 0.0174); }
  for (const [x, w] of [[-0.13, 0.0174], [-0.11, 0.0174], [-0.09, 0.0174], [-0.0675, 0.0214], [0, 0.108], [0.0675, 0.0214], [0.09, 0.0174], [0.11, 0.0174], [0.13, 0.0174]]) key(x, 0.0467, w);
  return a.build({ cast: false });
}

export function mouseTemplate(m) {
  const shell = new THREE.SphereGeometry(1, 18, 9, 0, Math.PI * 2, 0, Math.PI / 2), p = shell.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), sq = 1 + 0.1 * (x * x) * (z * z) * 4; p.setXYZ(i, x * 0.0285 * sq, Math.pow(p.getY(i), 0.72) * 0.0185 * (1 - 0.12 * z) + 0.003, z * 0.0565 * sq); }
  shell.computeVertexNormals();
  return new Assembly('magic-mouse').add(m.gloss, shell).add(m.silver, cyl(1, 0.96, 0.003, 28).scale(0.0275, 1, 0.055), [0, 0.0018, 0]).build({ cast: false });
}

const cache = new WeakMap();
const templates = (m) => { if (!cache.has(m)) cache.set(m, { imac: imacTemplate(m), keyboard: keyboardTemplate(m), mouse: mouseTemplate(m) }); return cache.get(m); };

/** Puts a full computer on a desk. The user sits at +z. Returns the registered computer. */
export function addComputer(ctx, parent, { prefix, facts, at: [x, y, z], turn = 0, mode = 0, name = 'iMac', reach = 0.3, keys = 0 }) {
  const t = templates(ctx.mats), set = new THREE.Group(); set.name = `${prefix}/computer-set`; set.position.set(x, y, z); parent.add(set);
  const mac = t.imac.clone(true); mac.name = `${prefix}/imac`; mac.rotation.y = turn; set.add(mac);
  const screen = mac.getObjectByName('screen'); screen.material = screen.material.clone();
  const display = switchableScreen(ctx, screen, SCREEN_MODES, screenTexture, mode % SCREEN_MODES.length);
  const item = ctx.register(mac, {
    name, kind: 'Computer', note: 'Silver all-in-one. Use it to open a live apple-os desktop.', facts, front: [0, 1], screen, opens: true, status: display.status, wake: display.wake,
    actions: [{ id: 'use', label: () => 'Use computer', run: () => ctx.app.openComputer(item) }, ...display.actions],
  });
  const kb = t.keyboard.clone(true); kb.name = `${prefix}/keyboard`; kb.position.set(keys, 0, reach); kb.rotation.y = turn * 0.5; set.add(kb);
  const mouse = t.mouse.clone(true); mouse.name = `${prefix}/mouse`; mouse.position.set(keys + 0.22, 0, reach + 0.01); mouse.rotation.y = -0.1; set.add(mouse);
  ctx.register(kb, { name: 'Magic Keyboard', kind: 'Accessory', note: 'Flat aluminium keyboard with white keys.', facts, front: [0, 1] });
  ctx.register(mouse, { name: 'Magic Mouse', kind: 'Accessory', note: 'Low white mouse with a seamless top.', facts, front: [0, 1] });
  return item;
}

/* ---------- Other computers. All use the same live desktop as the iMac. ---------- */

const plainKeyboard = (m) => { const a = new Assembly('keyboard').add(m.blackSoft, box(0.42, 0.014, 0.13, { r: 0.004 }), [0, 0.008, 0]); for (let i = 0; i < 4; i++) a.add(m.keyCaps, box(0.4, 0.006, 0.022, { r: 0 }), [0, 0.017, -0.042 + i * 0.027]); return a.build({ cast: false }); };
const plainMouse = (m) => new Assembly('mouse').add(m.blackSoft, box(0.058, 0.03, 0.1, { r: 0.014, seg: 2 }), [0, 0.016, 0]).build({ cast: false });
const glassOf = (w, h) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ name: 'screen', toneMapped: false })); s.name = 'screen'; return s; };

/** Thin monitor on a stem. Origin: desk surface under the panel. */
function monitorTemplate(m, w = 0.6, h = 0.3375) {
  const g = new THREE.Group(), body = new Assembly('monitor-body').add(m.black, box(w + 0.014, h + 0.02, 0.022, { r: 0.004 }), [0, 0, -0.0125]).add(m.blackSoft, box(w * 0.45, h * 0.5, 0.03, { r: 0.008 }), [0, -0.01, -0.03]).build(), s = glassOf(w, h); s.position.z = 0.0012; body.add(s); body.position.y = 0.16 + h / 2; body.rotation.x = -0.04;
  g.add(body, new Assembly('monitor-stand').add(m.blackSoft, box(0.045, 0.3, 0.02, { r: 0.004 }), [0, 0.15, -0.055]).add(m.blackSoft, box(0.24, 0.01, 0.17, { r: 0.004 }), [0, 0.005, -0.03]).build()); return g;
}
function laptopTemplate(m) {
  const g = new THREE.Group(), w = 0.32, d = 0.22, lid = new Assembly('lid').add(m.silver, box(w, d, 0.006, { r: 0.002 }), [0, d / 2, -0.003]).add(m.bezel, box(w - 0.006, d - 0.006, 0.001, { r: 0 }), [0, d / 2, 0.0003]).build(), s = glassOf(0.304, 0.19); s.position.set(0, d / 2 + 0.002, 0.0014); lid.add(s); lid.position.set(0, 0.014, -d / 2); lid.rotation.x = -0.32;
  g.add(new Assembly('laptop-base').add(m.silver, box(w, 0.013, d, { r: 0.003 }), [0, 0.0075, 0]).add(m.keyCaps, box(w - 0.04, 0.002, 0.1, { r: 0 }), [0, 0.0145, -0.035]).add(m.grey, box(0.11, 0.001, 0.065, { r: 0 }), [0, 0.0145, 0.065]).build(), lid); return g;
}
const MACHINES = {
  imac: { name: 'iMac' },
  monitor: { name: 'Desktop monitor', note: '27-inch monitor with a wired keyboard and mouse.', screens: [[0, 0, 0]] },
  dual: { name: 'Dual monitors', note: 'Two 27-inch monitors, angled toward the chair.', screens: [[-0.315, 0.01, 0.2], [0.315, 0.01, -0.2]] },
  triple: { name: 'Trading screens', note: 'Three monitors side by side.', screens: [[0, -0.05, 0], [-0.6, 0.05, 0.36], [0.6, 0.05, -0.36]] },
  wide: { name: 'Ultrawide monitor', note: '38-inch ultrawide monitor.', size: [0.88, 0.37], screens: [[0, -0.02, 0]] },
  laptop: { name: 'Laptop', note: 'Silver laptop, open on the desk.', laptop: true },
};
const others = new WeakMap(), part = (m, key, make) => { if (!others.has(m)) others.set(m, {}); return (others.get(m)[key] ??= make()).clone(true); };

/** Any computer, by type. The first screen is the one that opens. Same options as addComputer. */
export function addMachine(ctx, parent, { type = 'imac', ...o }) {
  const k = MACHINES[type]; if (type === 'imac') return addComputer(ctx, parent, o);
  const { prefix, facts, at: [x, y, z], turn = 0, mode = 0, reach = 0.3 } = o, { mats: m } = ctx, set = new THREE.Group(); set.name = `${prefix}/computer-set`; set.position.set(x, y, z); parent.add(set);
  const unit = new THREE.Group(); unit.name = `${prefix}/computer`; unit.rotation.y = turn; set.add(unit); const size = k.laptop ? [0.304, 0.19] : k.size ?? [0.6, 0.3375], screens = [];
  for (const [sx, sz, a] of k.laptop ? [[0, 0.1, 0]] : k.screens) { const one = k.laptop ? part(m, 'laptop', () => laptopTemplate(m)) : part(m, `monitor${size[0]}`, () => monitorTemplate(m, ...size)); one.position.set(sx, 0, sz); one.rotation.y = a; unit.add(one); screens.push(one.getObjectByName('screen')); }
  for (const s of screens) s.material = s.material.clone();
  const displays = screens.map((s, i) => switchableScreen(ctx, s, SCREEN_MODES, screenTexture, (mode + i * 2) % SCREEN_MODES.length)), main = displays[0];
  const item = ctx.register(unit, { name: o.name ?? k.name, kind: 'Computer', note: `${k.note} Opens a live desktop.`, facts, front: [0, 1], screen: screens[0], screenSize: { width: size[0], height: size[1] }, opens: true, status: main.status, wake: main.wake,
    actions: [{ id: 'use', label: () => 'Use computer', run: () => ctx.app.openComputer(item) }, { id: 'power', label: () => main.actions[0].label(), run() { const on = main.actions[0].label() === 'Turn screen off'; for (const d of displays) if ((d.actions[0].label() === 'Turn screen off') === on) d.actions[0].run(); } }, main.actions[1]] });
  if (!k.laptop) { const kb = part(m, 'keys', () => plainKeyboard(m)); kb.name = `${prefix}/keyboard`; kb.position.set(0, 0, reach); set.add(kb); ctx.register(kb, { name: 'Keyboard', kind: 'Accessory', note: 'Full-size black keyboard.', facts, front: [0, 1] }); }
  const mouse = part(m, 'mouse', () => plainMouse(m)); mouse.name = `${prefix}/mouse`; mouse.position.set(0.3, 0, k.laptop ? 0.16 : reach + 0.01); set.add(mouse); ctx.register(mouse, { name: 'Mouse', kind: 'Accessory', note: 'Black wireless mouse.', facts, front: [0, 1] });
  return item;
}
