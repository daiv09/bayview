// Potted leafy plants. Each leaf is a curved blade merged into one foliage mesh.
import * as THREE from 'three';
import { Assembly, contactShadow, cyl, rng } from '../core/kit.js';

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
];
/** kind: 0 fiddle-leaf, 1 rubber plant, 2 weeping fig, 3 small table plant. y lifts it onto furniture. */
export function addPlant(ctx, parent, { id, kind = 0, at: [x, z], y = 0, place, facts, seed = 3 }) {
  const k = KINDS[kind], g = buildPlant(ctx, { ...k, name: id, seed }); g.name = id; g.position.set(x, y, z); parent.add(g);
  if (y) g.children.at(-1).visible = false; else ctx.solidAt(parent, [x, z], k.pot[0] + 0.05);
  ctx.register(g, { name: k.label, kind: 'Plant', note: `${k.latin}, in a pale ceramic pot.`, facts: { Location: place, ...facts, Height: `${k.height.toFixed(2)} m`, Care: 'Bright, indirect light; water weekly' } });
}
