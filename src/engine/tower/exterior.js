// The whole building from outside. Every floor is a miniature of its own plan, so no two look alike, and the ground is
// cut open along the street to show the car park. It offers the same interface as a Building, so the camera and
// pointer code treat it like any other place: each floor is one selectable object.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Assembly, box, cyl, rng } from '../core/kit.js';
import { SWATCH } from '../core/materials.js';
import { CATALOGUE } from '../furniture/catalogue.js';
import { textTexture } from '../furniture/dividers.js';
import { cutRect } from '../rooms/shell.js';
import { PLATE, STOREY } from './dims.js';
import { BOTTOM, levelTenants, levelTitle, planOf, TOP } from './program.js';

const GROUND = 4.6, FIXED = { leaf: 0x5f8f4e, dark: 0x34373b, silver: 0xd2d5d8, glow: 0xffe9bd, water: 0x9fcbe2, frosted: 0xc9cdd0, pot: 0xe4e2dc, rug: 0x8f9294, accent: 0x2f6ea8, cushion: 0x6c7076 };
const SLOT = { oak: 'wood', fabric: 'seat', linen: 'sofa', frosted: 'screen', accent: 'accent', leather: 'leather', cushion: 'cushion', rug: 'rug' };
const hexOf = (slot, theme) => { const named = theme?.[SLOT[slot]]; return SWATCH[named] ?? FIXED[named] ?? FIXED[slot] ?? SWATCH[slot] ?? 0x9a9da0; };
/** Floor level of each storey when the building is closed up. */
export const baseOf = (n) => (n === 0 ? 0 : n < 0 ? -3.9 : GROUND + (n - 1) * STOREY);

/** Coloured boxes pushed into one geometry. */
class Boxes {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.c = new THREE.Color(); }
  add(x, y, z, w, h, d, hex, turn = 0) { // y is the underside
    const c = Math.cos(turn), s = Math.sin(turn), { r, g, b } = this.c.set(hex), put = (px, py, pz, nx, ny, nz) => { this.pos.push(x + px * c + pz * s, y + py, z - px * s + pz * c); this.nor.push(nx * c + nz * s, ny, -nx * s + nz * c); this.col.push(r, g, b); }, X = w / 2, Z = d / 2;
    for (const [n, q] of [[[0, 1, 0], [[-X, h, Z], [X, h, Z], [X, h, -Z], [-X, h, -Z]]], [[0, 0, 1], [[-X, 0, Z], [X, 0, Z], [X, h, Z], [-X, h, Z]]], [[0, 0, -1], [[X, 0, -Z], [-X, 0, -Z], [-X, h, -Z], [X, h, -Z]]], [[1, 0, 0], [[X, 0, Z], [X, 0, -Z], [X, h, -Z], [X, h, Z]]], [[-1, 0, 0], [[-X, 0, -Z], [-X, 0, Z], [-X, h, Z], [-X, h, -Z]]]]) for (const i of [0, 1, 2, 0, 2, 3]) put(...q[i], ...n);
  }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); return g; }
}

/** One floor as boxes: finishes, walls and furniture from its plan. */
function miniature(level) {
  const b = new Boxes(), { bounds: B, holes } = level, tall = level.height - 0.35;
  for (const r of cutRect({ x0: B.x0 - 0.18, x1: B.x1 + 0.18, z0: B.z0 - 0.18, z1: B.z1 + 0.18 }, holes)) b.add((r.x0 + r.x1) / 2, -0.45, (r.z0 + r.z1) / 2, r.x1 - r.x0, 0.42, r.z1 - r.z0, 0xe9e7e2);
  for (const f of level.floors) { if (f.z0 >= B.z1) continue; for (const r of cutRect(f, holes)) b.add((r.x0 + r.x1) / 2, -0.03, (r.z0 + r.z1) / 2, r.x1 - r.x0, 0.03, r.z1 - r.z0, SWATCH[f.finish] ?? 0xcfcac0); }
  for (const w of level.walls) {
    if (w.outer) continue; const along = Math.abs(w.a[0] - w.b[0]) > Math.abs(w.a[1] - w.b[1]) ? 0 : 1, lo = Math.min(w.a[along], w.b[along]), hi = Math.max(w.a[along], w.b[along]), line = w.a[1 - along]; let from = lo; const colour = w.glass ? 0xb9d2dc : SWATCH[w.finish ?? 'wall'] ?? 0xf4f2ed;
    for (const d of [...w.doors].sort((p, q) => p.from - q.from).concat({ from: hi, to: hi })) { const len = d.from - from, mid = (from + d.from) / 2; if (len > 0.05) { const t = w.glass ? 0.05 : 0.16; b.add(along ? line : mid, 0, along ? mid : line, along ? t : len, w.glass ? tall - 0.5 : tall, along ? len : t, colour); } from = d.to; }
  }
  for (const p of [...level.pieces, ...(level.miniature ?? [])]) {
    const room = level.rooms[p.o.in], theme = level.tenants.find((t) => t.id === (room ?? Object.values(level.rooms).find((r) => p.x >= r.x0 && p.x <= r.x1 && p.z >= r.z0 && p.z <= r.z1))?.tenant)?.theme, c = Math.cos(p.turn), s = Math.sin(p.turn);
    if (p.z > B.z1 || p.x > B.x1 + 0.1) continue; for (const [x, z, t, w, d, h, y, slot] of CATALOGUE[p.type].mass({ type: p.type, ...p.o })) b.add(p.x + x * c + z * s, y, p.z - x * s + z * c, w, h, d, hexOf(slot, theme), p.turn + t);
  }
  return b.geometry();
}

/** Mullions and floor bands of one storey; the same geometry serves every typical floor. */
function facadeFrame(B, h, step) {
  const parts = [], put = (w, hh, d, x, y, z) => parts.push(new THREE.BoxGeometry(w, hh, d).translate(x, y, z)), W = B.x1 - B.x0 + 0.5, D = B.z1 - B.z0 + 0.5;
  for (const z of [B.z0 - 0.2, B.z1 + 0.2]) { const n = Math.round(W / step); for (let i = 0; i <= n; i++) put(0.09, h, 0.2, B.x0 - 0.2 + ((B.x1 - B.x0 + 0.4) * i) / n, h / 2, z); } for (const x of [B.x0 - 0.2, B.x1 + 0.2]) { const n = Math.round(D / step); for (let i = 1; i < n; i++) put(0.2, h, 0.09, x, h / 2, B.z0 - 0.2 + ((B.z1 - B.z0 + 0.4) * i) / n); }
  for (const y of [-0.28]) { put(W + 0.12, 0.36, 0.14, 0, y, B.z1 + 0.27); put(W + 0.12, 0.36, 0.14, 0, y, B.z0 - 0.27); put(0.14, 0.36, D, B.x1 + 0.27, y, 0); put(0.14, 0.36, D, B.x0 - 0.27, y, 0); }
  return mergeGeometries(parts);
}
function glassBox(B, h) { const W = B.x1 - B.x0 + 0.4, D = B.z1 - B.z0 + 0.4, q = (w, x, z, r) => new THREE.PlaneGeometry(w, h).rotateY(r).translate(x, h / 2, z); return mergeGeometries([q(W, 0, B.z1 + 0.2, 0), q(W, 0, B.z0 - 0.2, Math.PI), q(D, B.x1 + 0.2, 0, Math.PI / 2), q(D, B.x0 - 0.2, 0, -Math.PI / 2)]); }

export class TowerStage {
  constructor({ tweens, invalidate, shadows, mats }) {
    Object.assign(this, { tweens, invalidate, shadows, mats }); this.scene = new THREE.Scene(); this.items = new Map(); this.rooms = {}; this.suites = {}; this.presets = {}; this.machines = []; this.lifts = []; this.blocks = new Map(); this.home = null; this.level = null; this.floors = new Map(); this.spread = 0;
    Object.assign(this, { bounds: { x0: -34, x1: 34, z0: -30, z1: 30 }, height: 260, near: 2, far: 1400, reach: 620, closest: 34, maxPolar: 1.62 });
  }
  /** enter(n) is called when a floor is chosen. */
  async assemble(enter, pause = async () => {}) {
    const { scene } = this; this.shell = { group: new THREE.Group() }; this.#site();
    const solid = new THREE.MeshStandardMaterial({ name: 'miniature', vertexColors: true, roughness: 0.85 }), glass = new THREE.MeshStandardMaterial({ name: 'facade-glass', color: 0xa9c7d6, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.2, depthWrite: false }), metal = new THREE.MeshStandardMaterial({ name: 'facade-metal', color: 0x4a5057, roughness: 0.5, metalness: 0.4 }), brass = new THREE.MeshStandardMaterial({ name: 'facade-brass', color: 0xb98a45, roughness: 0.45, metalness: 0.45 }), ghost = new THREE.MeshBasicMaterial({ name: 'floor-hit', colorWrite: false, depthWrite: false });
    const typical = [facadeFrame(PLATE, STOREY - 0.3, 1.5), glassBox(PLATE, STOREY - 0.42)], lobby = [facadeFrame(PLATE, GROUND - 0.3, 3), glassBox(PLATE, GROUND - 0.42)]; this.facades = [];
    for (let n = BOTTOM; n <= TOP; n++) {
      const level = planOf(n), group = new THREE.Group(), mini = new THREE.Mesh(miniature(level), solid); group.name = `floor-${n}`; group.position.y = baseOf(n); mini.castShadow = mini.receiveShadow = true; this.#quiet(mini); group.add(mini); const skin = new THREE.Group(); group.add(skin);
      if (n >= 0) { const [f, g] = n ? typical : lobby, frame = new THREE.Mesh(f, level.tenants.some((t) => planOf(Math.min(TOP, n + 1)).tenants.includes(t) || (n > 1 && planOf(n - 1).tenants.includes(t))) ? brass : metal), pane = new THREE.Mesh(g, glass); frame.castShadow = true; pane.renderOrder = 2; this.#quiet(frame); this.#quiet(pane); skin.add(frame, pane); }
      const B = level.bounds, h = n ? STOREY : GROUND, hit = new THREE.Mesh(new THREE.BoxGeometry(B.x1 - B.x0 + 0.7, n < 0 ? 3.4 : h, B.z1 - B.z0 + 0.7), ghost); hit.position.y = (n < 0 ? 3.4 : h) / 2 - 0.45; hit.name = 'floor-hit'; const handle = new THREE.Group(); handle.name = `${group.name}-handle`; handle.add(hit); group.add(handle);
      const names = levelTenants(n), item = { id: `tower/${n}`, number: n, room: null, group: handle, name: `${levelTitle(n)}${n > 0 ? `: ${names.join(', ')}` : ''}`, kind: 'Floor', note: names.join(', '), facts: { Room: 'Tower' }, opens: true, actions: [{ id: 'enter', label: () => 'Enter', run: () => enter(n) }] };
      handle.userData.item = item; this.items.set(item.id, item); scene.add(group); this.floors.set(n, { number: n, group, skin, hit }); await pause();
    }
    this.#roof(); scene.updateMatrixWorld(true); return this;
  }
  #quiet(o) { o.userData.decor = true; o.raycast = () => {}; }

  #site() {
    const { scene, mats: m } = this, g = new THREE.Group(); g.name = 'site'; scene.add(g); this.site = g;
    scene.add(new THREE.HemisphereLight(0xeaf3ff, 0xcfc4b2, 1.5)); const sun = new THREE.DirectionalLight(0xfff0d8, 2.9); sun.name = 'daylight'; sun.position.set(90, 150, 110); sun.target.position.set(0, 36, 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.25; Object.assign(sun.shadow.camera, { left: -75, right: 75, top: 90, bottom: -75, near: 20, far: 360 }); scene.add(sun, sun.target); this.sun = sun;
    // A block of city ground, cut straight through in front of the car park.
    const a = new Assembly('ground'), front = 17.4, grass = m.sage, earth = new THREE.MeshStandardMaterial({ name: 'earth', color: 0x8a6f55, roughness: 1 }), deep = 5.2, slab = (mat, x0, x1, z0, z1, y0, y1) => a.add(mat, box(x1 - x0, y1 - y0, z1 - z0, { r: 0 }), [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
    slab(earth, -62, -26.4, -50, front, -deep, -0.5); slab(earth, 26.4, 62, -50, front, -deep, -0.5); slab(earth, -26.4, 26.4, -50, -17.4, -deep, -0.5); slab(earth, -26.4, 26.4, -17.4, front, -deep, -4.4);
    slab(m.concreteWarm, -62, 62, -50, -19, -0.5, -0.04); slab(m.concreteWarm, -62, -19.9, -19, front, -0.5, -0.04); slab(m.concreteWarm, 19.9, 62, -19, front, -0.5, -0.04); slab(m.concreteWarm, -19.9, 19.9, 13.4, front, -0.5, -0.04); slab(m.concreteWarm, -19.9, 19.9, -19, -13.4, -0.5, -0.04);
    slab(m.asphalt, -62, 62, -40, -31, -0.05, 0); slab(m.asphalt, 40, 49, -31, front, -0.05, 0); slab(grass, -58, -26, -28, 12, -0.05, 0.05); for (let i = 0; i < 15; i++) slab(m.white, -58 + i * 8.2, -54 + i * 8.2, -35.6, -35.4, 0, 0.02); for (let i = 0; i < 6; i++) slab(m.white, 44.4, 44.6, -28 + i * 7.6, -24.5 + i * 7.6, 0, 0.02);
    const leafA = m.treeLight, leafB = m.treeDark, r = rng(19), tree = (x, z, s) => { a.add(m.stem, cyl(0.16 * s, 0.24 * s, 2.4 * s, 7), [x, 1.2 * s, z]); for (let i = 0; i < 4; i++) a.add(i % 2 ? leafA : leafB, new THREE.IcosahedronGeometry((1.5 - i * 0.22) * s, 1), [x + Math.cos(i * 2.3) * 0.7 * s, (2.9 + i * 0.75) * s, z + Math.sin(i * 2.3) * 0.7 * s]); }; for (let i = 0; i < 26; i++) tree(-56 + r() * 28, -26 + r() * 36, 0.9 + r() * 0.7); for (let i = 0; i < 9; i++) { tree(26 + i * 4.3 - (i > 2 ? 0 : 0), -25, 1); tree(-20 + i * 5, -25.5, 1.05); } for (const x of [-17, -12, -7.4, 7.4, 12, 17]) tree(x, 15.6, 0.72);
    // The ramp from the street, and the canopy over the doors.
    slab(m.asphalt, 26.4, 40, 5.6, 11.8, -0.06, 0.01); slab(m.concreteWall, 26.4, 40, 5.3, 5.6, 0, 1); slab(m.concreteWall, 26.4, 40, 11.8, 12.1, 0, 1); slab(m.ochre, -5.4, 5.4, 13.2, 16.6, 3.5, 3.72); for (const x of [-5, 5]) a.add(m.ochre, cyl(0.09, 0.09, 3.5, 10), [x, 1.75, 16.2]);
    for (const [x, z, t, c] of [[-30, -33.4, 0, 'red'], [-8, -37.6, 1, 'mustard'], [18, -33.4, 0, 'cobalt'], [42.4, -10, 2, 'white'], [46.8, 6, 3, 'charcoal']]) { const q = (t % 4) < 2; a.add(m[c], box(q ? 4.4 : 1.9, 0.7, q ? 1.9 : 4.4, { r: 0.12 }), [x, 0.65, z]).add(m.bezel, box(q ? 2.3 : 1.6, 0.5, q ? 1.6 : 2.3, { r: 0.1 }), [x, 1.2, z]); }
    const land = a.build(); land.traverse((o) => this.#quiet(o)); g.add(land);
  }
  #roof() {
    const { mats: m } = this, a = new Assembly('roof'), { x0, x1, z0, z1 } = PLATE, W = x1 - x0 + 0.6, D = z1 - z0 + 0.6; a.add(m.concreteWarm, box(W, 0.4, D, { r: 0 }), [0, -0.2, 0]); for (const s of [-1, 1]) a.add(m.white, box(W, 1.1, 0.2, { r: 0 }), [0, 0.4, s * (D / 2 - 0.1)]).add(m.white, box(0.2, 1.1, D, { r: 0 }), [s * (W / 2 - 0.1), 0.4, 0]);
    a.add(m.white, box(9, 3.2, 17, { r: 0 }), [0, 1.6, -4]).add(m.grey, box(5, 1.4, 4, { r: 0 }), [-11, 0.7, -7]).add(m.grey, box(5, 1.4, 4, { r: 0 }), [-11, 0.7, -1]).add(m.silver, cyl(1.5, 1.5, 2.6, 26), [11, 1.3, -8]).add(m.silver, cyl(1.5, 1.5, 2.6, 26), [14.6, 1.3, -8]).add(m.black, cyl(0.07, 0.14, 11, 8), [2.5, 8.6, -9]).add(m.fireRed, new THREE.SphereGeometry(0.28, 12, 8), [2.5, 14.2, -9]); for (let i = 0; i < 12; i++) a.add(m.navy, box(2.3, 0.06, 3.4, { r: 0 }), [8 + (i % 4) * 2.6, 0.7, 0.2 + Math.floor(i / 4) * 4], [0.35, 0, 0]);
    for (let i = 0; i < 6; i++) a.add(i % 2 ? m.treeLight : m.treeDark, new THREE.IcosahedronGeometry(0.9 + (i % 3) * 0.2, 1), [-16 + i * 2.3, 0.7, 8.5]); const roof = a.build(); roof.traverse((o) => this.#quiet(o));
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(17, 2.4), new THREE.MeshBasicMaterial({ name: 'roof-sign', transparent: true, side: THREE.DoubleSide, toneMapped: false, map: textTexture(1700, 240, (g) => { g.fillStyle = '#1f2a3a'; g.font = '600 190px Figtree, system-ui, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('Bayview Tower', 850, 126); }) })); sign.position.set(0, 2.3, z1 - 0.6); this.#quiet(sign); roof.add(sign); this.sign = sign; roof.position.y = baseOf(TOP) + STOREY; this.roof = roof; this.scene.add(roof);
  }

  /* ---------- The interface the camera and pointer use ---------- */
  roots() { return [...this.floors.values()].map((f) => f.group); }
  roomAt() { return null; }
  isFree() { return true; }
  resolve(from, to) { return to; }
  update() { return false; }
  get top() { return this.#y(TOP) + STOREY; }
  #y(n, s = this.spread) { return baseOf(n) + Math.max(0, n) * 5.4 * s; }
  /** Where a floor's slab is right now, to line the detailed level up with it. */
  slab(n) { return this.#y(n); }
  /** Camera that fits the whole tower beside the directory panel. */
  pose(rig, spread = this.spread) {
    const fov = 28, tall = this.#y(TOP, spread) + STOREY + 12, tan = Math.tan((fov * Math.PI) / 360), aspect = rig.camera.aspect, wide = innerWidth > 1000, d = Math.max((tall / 2 / tan) * 1.3, 48 / (tan * aspect * (wide ? 0.62 : 0.9))), dir = new THREE.Vector3(0.52, 0.36, 1).normalize(), target = new THREE.Vector3(0, tall / 2 - 7 - d * tan * 0.075, 0), right = new THREE.Vector3(dir.z, 0, -dir.x).normalize(); if (wide) target.addScaledVector(right, -d * tan * aspect * 0.13); return { position: dir.multiplyScalar(d).add(target), target, fov };
  }
  
  highlight(n) { return this.floors.get(n)?.hit.parent ?? null; }

  /** Pulls the floors apart so every plan can be read, or closes them up again. */
  setSpread(on, rig) {
    const from = this.spread, to = on ? 1 : 0; this.tweens.run('spread', 1.5, (k) => { this.spread = from + (to - from) * k; this.#settle(); this.shadows(); }); rig.fly(this.pose(rig, to), 1.5); rig.view = 'overview';
  }
  #settle() { for (const f of this.floors.values()) { f.group.position.y = this.#y(f.number); f.group.visible = f.skin.visible = true; } this.roof.position.y = this.#y(TOP) + STOREY; this.roof.visible = this.site.visible = true; }
  /** Lifts everything above floor n away. Resolves when the floor lies open. */
  open(n, time = 1.15) {
    return new Promise((done) => this.tweens.run('open', time, (k) => { for (const f of this.floors.values()) if (f.number > n) { f.group.position.y = this.#y(f.number) + k * k * 70; f.group.visible = k < 0.96; } this.roof.position.y = this.#y(TOP) + STOREY + k * k * 70; this.roof.visible = k < 0.96; const own = this.floors.get(n); own.skin.visible = k < 0.25; if (n < 0) this.site.visible = k < 0.3; this.shadows(); }, done));
  }
  /** Puts the floors back, from wherever open() left them. */
  close(time = 1.1) { const ys = [...this.floors.values()].map((f) => [f, f.group.position.y]), r0 = this.roof.position.y; for (const [f] of ys) f.group.visible = true; this.roof.visible = this.site.visible = true; this.tweens.run('open', time, (k) => { for (const [f, y] of ys) f.group.position.y = y + (this.#y(f.number) - y) * k; this.roof.position.y = r0 + (this.#y(TOP) + STOREY - r0) * k; this.shadows(); }, () => this.#settle()); }
  dispose() { this.scene.traverse((o) => { o.geometry?.dispose(); }); }
}
