// Potted leafy plants. Each leaf is a curved blade merged into one foliage mesh.
import * as THREE from 'three';
import { Assembly, box, contactShadow, cyl, rng } from '../core/kit.js';

function lathePot(r, h) {
  const p = [[0, 0], [r * 0.72, 0], [r * 0.78, 0.015], [r * 0.98, h * 0.9], [r, h], [r * 0.9, h], [r * 0.87, h * 0.86], [0, h * 0.86]];
  return new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), 36);
}

/** Appends one leaf blade: base point, heading, pitch, length, half-width and droop. */
function pushLeaf(out, base, yaw, pitch, len, half, droop, roll, colour) {
  const rows = 4, grid = [];
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  let x = 0, y = 0, a = pitch;
  for (let i = 0; i <= rows; i++) {
    const t = i / rows, w = half * Math.pow(Math.sin(Math.PI * Math.min(0.995, 0.06 + t * 0.94)), 0.75) * (1 - t * 0.25);
    for (const s of [-1, 0, 1]) {
      const side = s * w, lift = Math.abs(s) * w * 0.35 + s * w * roll;
      const fx = x - Math.sin(a) * lift, fy = y + Math.cos(a) * lift;
      grid.push([base[0] + fx * cy - side * sy, base[1] + fy, base[2] + fx * sy + side * cy]);
    }
    x += (Math.cos(a) * len) / rows; y += (Math.sin(a) * len) / rows; a -= droop / rows;
  }
  for (let i = 0; i < rows; i++) for (const s of [0, 1]) {
    const k = i * 3 + s;
    for (const j of [k, k + 1, k + 3, k + 1, k + 4, k + 3]) {
      out.pos.push(...grid[j]);
      const shade = (j % 3 === 1 ? 1.16 : 1) * (0.82 + 0.3 * (Math.floor(j / 3) / rows));
      out.col.push(colour.r * shade, colour.g * shade, colour.b * shade);
    }
  }
}

/** opts: { name, height, spread, stems, leaves, leaf: [length, halfWidth], droop, hue, pot: [radius, height], seed } */
function buildPlant({ mats }, opts) {
  const r = rng(opts.seed), [potR, potH] = opts.pot;
  const plant = new Assembly(opts.name).add(mats.pot, lathePot(potR, potH)).add(mats.soil, cyl(potR * 0.88, potR * 0.88, 0.01, 28), [0, potH * 0.87, 0]);
  const out = { pos: [], col: [] }, stemLen = opts.height - potH;

  for (let s = 0; s < opts.stems; s++) {
    const yaw = (s / opts.stems) * Math.PI * 2 + r() * 0.7, reach = s === 0 ? 0.03 : opts.spread * (0.35 + r() * 0.4), top = stemLen * (s === 0 ? 0.9 : 0.55 + r() * 0.33);
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(Math.cos(yaw) * 0.04, potH * 0.85, Math.sin(yaw) * 0.04),
      new THREE.Vector3(Math.cos(yaw) * reach * 0.35, potH + top * 0.6, Math.sin(yaw) * reach * 0.35),
      new THREE.Vector3(Math.cos(yaw) * reach, potH + top, Math.sin(yaw) * reach));
    plant.add(mats.stem, new THREE.TubeGeometry(curve, 6, 0.008 + 0.006 * (s === 0), 6));
    for (let i = 0; i < opts.leaves; i++) {
      const t = 0.16 + 0.84 * (i / (opts.leaves - 1)), p = curve.getPoint(t), scale = 0.75 + r() * 0.45;
      const colour = new THREE.Color().setHSL(opts.hue + (r() - 0.5) * 0.045, 0.42 + r() * 0.16, 0.17 + t * 0.1 + r() * 0.07);
      pushLeaf(out, [p.x, p.y, p.z], i * 2.4 + yaw + r() * 0.5, 0.25 + t * 0.75 + (r() - 0.5) * 0.35, opts.leaf[0] * scale, opts.leaf[1] * scale, opts.droop * (0.7 + r() * 0.6), (r() - 0.5) * 0.5, colour);
    }
  }
  // Sword leaves that rise straight from the soil.
  for (let i = 0; i < (opts.blades ?? 0); i++) { const a = i * 2.4, k = potR * 0.55 * Math.sqrt(i / opts.blades), len = stemLen * (0.8 + r() * 0.75); pushLeaf(out, [Math.cos(a) * k, potH * 0.86, Math.sin(a) * k], a, 1.45 - r() * 0.3, len, len * 0.055 + 0.006, 0.12, 0, new THREE.Color().setHSL(opts.hue + (r() - 0.5) * 0.05, 0.38, 0.24 + r() * 0.12)); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3));
  geo.computeVertexNormals(); geo.setIndex([...Array(out.pos.length / 3).keys()]);
  const foliage = new THREE.Mesh(geo, mats.leaf);
  foliage.name = `${opts.name}:foliage`; foliage.castShadow = foliage.receiveShadow = true;

  const group = plant.build();
  group.add(foliage, contactShadow(potR * 3.4, potR * 3.4, 0.4));
  return group;
}

const KINDS = [
  { label: 'Fiddle-leaf fig', latin: 'Ficus lyrata', height: 1.55, spread: 0.42, stems: 8, leaves: 15, leaf: [0.27, 0.08], droop: 1.1, hue: 0.29, pot: [0.2, 0.36] },
  { label: 'Rubber plant', latin: 'Ficus elastica', height: 1.3, spread: 0.46, stems: 10, leaves: 13, leaf: [0.26, 0.066], droop: 0.8, hue: 0.32, pot: [0.21, 0.34] },
  { label: 'Weeping fig', latin: 'Ficus benjamina', height: 1.65, spread: 0.4, stems: 12, leaves: 22, leaf: [0.18, 0.042], droop: 1.3, hue: 0.27, pot: [0.19, 0.36] },
  { label: 'Peace lily', latin: 'Spathiphyllum wallisii', height: 0.36, spread: 0.13, stems: 8, leaves: 5, leaf: [0.13, 0.03], droop: 1.5, hue: 0.31, pot: [0.065, 0.11] },
  // Tower additions, from tall floor palms to desk succulents.
  { label: 'Kentia palm', latin: 'Howea forsteriana', height: 2.1, spread: 0.62, stems: 9, leaves: 15, leaf: [0.34, 0.028], droop: 1.5, hue: 0.3, pot: [0.23, 0.36] },
  { label: 'Snake plant', latin: 'Dracaena trifasciata', height: 0.5, spread: 0.1, stems: 1, leaves: 2, leaf: [0.2, 0.03], droop: 0.2, hue: 0.27, pot: [0.15, 0.26], blades: 16 },
  { label: 'Olive tree', latin: 'Olea europaea', height: 2.25, spread: 0.5, stems: 13, leaves: 20, leaf: [0.12, 0.018], droop: 0.5, hue: 0.24, pot: [0.24, 0.42] },
  { label: 'Swiss cheese plant', latin: 'Monstera deliciosa', height: 1.05, spread: 0.5, stems: 11, leaves: 4, leaf: [0.34, 0.15], droop: 1.3, hue: 0.33, pot: [0.2, 0.32] },
  { label: 'Aloe', latin: 'Aloe vera', height: 0.2, spread: 0.03, stems: 1, leaves: 2, leaf: [0.05, 0.01], droop: 0.1, hue: 0.37, pot: [0.055, 0.085], blades: 14 },
  { label: 'Dragon tree', latin: 'Dracaena marginata', height: 1.85, spread: 0.24, stems: 4, leaves: 24, leaf: [0.34, 0.017], droop: 1.5, hue: 0.33, pot: [0.18, 0.34] },
  { label: 'Boston fern', latin: 'Nephrolepis exaltata', height: 0.72, spread: 0.3, stems: 22, leaves: 9, leaf: [0.11, 0.02], droop: 1.7, hue: 0.26, pot: [0.17, 0.4] },
];
/** Names used by the floor layouts. */
export const PLANTS = { fig: 0, rubber: 1, ficus: 2, lily: 3, palm: 4, snake: 5, olive: 6, monstera: 7, aloe: 8, dragon: 9, fern: 10 };
export const plantSize = (kind) => { const k = KINDS[kind]; return [k.pot[0] * 2 + 0.1, k.height, k.pot[0] * 2 + 0.1]; };
const cache = new WeakMap();
/** A few varieties of each kind are grown once per palette and then cloned. */
function grown(ctx, kind, seed) {
  const m = ctx.mats, v = seed % 3; if (!cache.has(m)) cache.set(m, {}); const shelf = cache.get(m);
  return (shelf[`${kind}:${v}`] ??= buildPlant(ctx, { ...KINDS[kind], name: 'plant', seed: kind * 10 + v + 1 })).clone(true);
}

/** Leaves along a run, for troughs and green walls. fill(r) returns [x, y, z, yaw, pitch, length, half, droop]. */
function greenery(mats, seed, count, fill, hue = 0.3) {
  const r = rng(seed), out = { pos: [], col: [] };
  for (let i = 0; i < count; i++) { const [x, y, z, yaw, pitch, len, half, droop] = fill(r, i / count); pushLeaf(out, [x, y, z], yaw, pitch, len, half, droop, (r() - 0.5) * 0.4, new THREE.Color().setHSL(hue + (r() - 0.5) * 0.09, 0.34 + r() * 0.2, 0.19 + r() * 0.17)); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3)); geo.computeVertexNormals(); geo.setIndex([...Array(out.pos.length / 3).keys()]);
  const mesh = new THREE.Mesh(geo, mats.leaf); mesh.name = 'greenery'; mesh.castShadow = mesh.receiveShadow = true; return mesh;
}
/** Trough of plants that divides space. Centred; runs along x. */
export function addPlanter(ctx, parent, { id, w = 1.6, h = 0.55, d = 0.36, facts, seed = 1 }) {
  const { mats: m } = ctx, g = new Assembly(id).add(m.oak, box(w, h, d, { r: 0.006 }), [0, h / 2, 0]).add(m.soil, box(w - 0.05, 0.02, d - 0.05, { r: 0 }), [0, h + 0.002, 0]).build();
  g.add(greenery(m, seed, Math.round(w * 46), (r) => [(r() - 0.5) * (w - 0.1), h, (r() - 0.5) * (d - 0.12), r() * 6.28, 0.5 + r() * 0.9, 0.2 + r() * 0.3, 0.02 + r() * 0.035, 0.6 + r()]), contactShadow(w * 1.1, d * 1.8, 0.4));
  g.name = id; parent.add(g); ctx.solidRect(g, w, d); ctx.register(g, { name: 'Planter', kind: 'Plant', note: 'Mixed foliage in a trough that divides the room.', facts: { Length: `${w.toFixed(1)} m`, ...facts } }); return g;
}
/** Living wall. Hangs on the nearest wall; origin is the floor below its middle, front +z. */
export function addGreenWall(ctx, parent, { id, w = 2.4, h = 1.5, y = 0.3, facts, seed = 1 }) {
  const { mats: m } = ctx, g = new Assembly(id).add(m.black, box(w, h, 0.05, { r: 0 }), [0, y + h / 2, 0.025]).add(m.bottle, box(w - 0.04, h - 0.04, 0.03, { r: 0 }), [0, y + h / 2, 0.06]).build({ cast: false });
  g.add(greenery(m, seed, Math.round(w * h * 95), (r) => [(r() - 0.5) * (w - 0.1), y + 0.05 + r() * (h - 0.1), 0.06, 1.57 + (r() - 0.5) * 1.9, 0.5 - r() * 0.7, 0.1 + r() * 0.16, 0.018 + r() * 0.035, 1 + r()], 0.28));
  g.name = id; parent.add(g); ctx.mount(null, g); ctx.register(g, { name: 'Living wall', kind: 'Plant', note: 'Moss, ferns and trailing plants on an irrigated panel.', facts: { Size: `${w.toFixed(1)} × ${h.toFixed(1)} m`, ...facts }, front: [0, 1] }); return g;
}

/** kind: 0 fiddle-leaf, 1 rubber plant, 2 weeping fig, 3 small table plant. y lifts it onto furniture. */
export function addPlant(ctx, parent, { id, kind = 0, at: [x, z], y = 0, place, facts, seed = 3, shared = false }) {
  const k = KINDS[kind], g = shared ? grown(ctx, kind, seed) : buildPlant(ctx, { ...k, name: id, seed }); g.name = id; g.position.set(x, y, z); parent.add(g);
  if (y) g.children.at(-1).visible = false; else ctx.solidAt(parent, [x, z], k.pot[0] + 0.05);
  ctx.register(g, { name: k.label, kind: 'Plant', note: `${k.latin}, in a pale ceramic pot.`, facts: { ...(place && { Location: place }), ...facts, Height: `${k.height.toFixed(2)} m`, Care: 'Bright, indirect light; water weekly' } });
}
