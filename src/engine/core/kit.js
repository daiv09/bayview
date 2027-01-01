// Geometry helpers shared by every builder. All units are metres.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Seeded random numbers, so the room looks the same on every load. */
export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const uvRand = rng(11);

/** Planar-project UVs in metres, with u running along the wood grain. */
function projectUV(geo, grain) {
  const p = geo.attributes.position, uv = geo.attributes.uv;
  const du = uvRand() * 3, dv = uvRand() * 3;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    const n = b.clone().sub(a).cross(c.clone().sub(a));
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    let axes = ay >= ax && ay >= az ? ['x', 'z'] : ax >= az ? ['z', 'y'] : ['x', 'y'];
    if (axes[1] === grain) axes = [axes[1], axes[0]];
    [a, b, c].forEach((v, k) => uv.setXY(i + k, v[axes[0]] + du, v[axes[1]] + dv));
  }
  return geo;
}

/** Box with a small bevel (r > 0) or sharp edges (r = 0). */
export function box(w, h, d, { r = 0.004, seg = 1, grain = 'x' } = {}) {
  const geo = r > 0
    ? new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01))
    : new THREE.BoxGeometry(w, h, d);
  return projectUV(geo.index ? geo.toNonIndexed() : geo, grain);
}

export const cyl = (rTop, rBottom, h, seg = 20, open = false) =>
  new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1, open);

/** Cushion-like panel, bent along both axes. bend(x, y) returns a z offset. */
export function bentPanel(w, h, d, bend) {
  const dense = new THREE.BoxGeometry(w, h, d, 9, 9, 2);
  const q = dense.attributes.position;
  for (let i = 0; i < q.count; i++) {
    let x = q.getX(i), y = q.getY(i), z = q.getZ(i);
    const ex = Math.max(0, Math.abs(x) / (w / 2) - 0.82) / 0.18, ey = Math.max(0, Math.abs(y) / (h / 2) - 0.82) / 0.18;
    const e = Math.min(1, Math.hypot(ex, ey));
    z *= Math.sqrt(Math.max(0.05, 1 - e * e));
    if (ex > 0 && ey > 0) { x *= 1 - 0.05 * ex * ey; y *= 1 - 0.05 * ex * ey; }
    q.setXYZ(i, x, y, z + bend(x / (w / 2), y / (h / 2)));
  }
  dense.computeVertexNormals();
  return dense;
}

/**
 * Shares identical vertices, like mergeVertices from three.js but with a typed hash table instead of string keys.
 * A floor is a few thousand small merges, so this is most of its loading time.
 */
function weld(geo) {
  const n = geo.attributes.position.count, parts = [geo.attributes.position, geo.attributes.normal, geo.attributes.uv], whole = new Int32Array(n * 8);
  parts.forEach(({ array: a, itemSize: s }, p) => { const at = [0, 3, 6][p]; for (let i = 0; i < n; i++) for (let k = 0; k < s; k++) whole[i * 8 + at + k] = Math.round(a[i * s + k] * 1e4); });
  let size = 64; while (size < n * 2) size *= 2; const table = new Int32Array(size).fill(-1), index = new Uint32Array(n), keep = new Uint32Array(n); let count = 0;
  for (let i = 0; i < n; i++) {
    const o = i * 8; let h = 0; for (let k = 0; k < 8; k++) h = Math.imul(h ^ whole[o + k], 0x9e3779b1) ^ (h >>> 15); h &= size - 1;
    for (;;) { const j = table[h]; if (j < 0) { table[h] = count; keep[count] = i; index[i] = count++; break; } const q = keep[j] * 8; let same = true; for (let k = 0; k < 8; k++) if (whole[q + k] !== whole[o + k]) { same = false; break; } if (same) { index[i] = j; break; } h = (h + 1) & (size - 1); }
  }
  const out = new THREE.BufferGeometry(); parts.forEach(({ array: a, itemSize: s }, p) => { const b = new Float32Array(count * s); for (let i = 0; i < count; i++) for (let k = 0; k < s; k++) b[i * s + k] = a[keep[i] * s + k]; out.setAttribute(['position', 'normal', 'uv'][p], new THREE.BufferAttribute(b, s)); });
  out.setIndex(new THREE.BufferAttribute(count > 65535 ? index : new Uint16Array(index), 1)); return out;
}

/**
 * Collects primitives and merges them into one mesh per material, so a
 * detailed object such as a chair costs three or four draw calls, not forty.
 */
export class Assembly {
  constructor(name) { this.name = name; this.bins = new Map(); }

  add(material, geometry, pos = [0, 0, 0], rot = [0, 0, 0]) {
    const geo = geometry.index ? geometry.toNonIndexed() : geometry;
    for (const key of Object.keys(geo.attributes))
      if (!['position', 'normal', 'uv'].includes(key)) geo.deleteAttribute(key);
    geo.applyMatrix4(new THREE.Matrix4().compose(
      new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1)));
    if (!this.bins.has(material)) this.bins.set(material, []);
    this.bins.get(material).push(geo);
    return this;
  }

  build({ cast = true, receive = true } = {}) {
    const group = new THREE.Group();
    group.name = this.name;
    for (const [material, geos] of this.bins) {
      const mesh = new THREE.Mesh(weld(mergeGeometries(geos, false)), material);
      mesh.name = `${this.name}:${material.name}`;
      mesh.castShadow = cast && !material.transparent;
      mesh.receiveShadow = receive;
      group.add(mesh);
    }
    return group;
  }
}

/** Soft dark patch that grounds an object on the floor. Never selectable. */
let blobTexture, blobPlane; const blobMaterials = {};
export function contactShadow(w, d, opacity = 0.35) {
  if (!blobTexture) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), img = g.createImageData(128, 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      const fx = Math.max(0, Math.abs(x - 63.5) / 63.5 - 0.35) / 0.65, fy = Math.max(0, Math.abs(y - 63.5) / 63.5 - 0.35) / 0.65;
      const k = Math.max(0, 1 - Math.hypot(fx, fy));
      img.data[(y * 128 + x) * 4 + 3] = 255 * k * k * (3 - 2 * k);
    }
    g.putImageData(img, 0, 0);
    blobTexture = new THREE.CanvasTexture(c);
  }
  const mesh = new THREE.Mesh(
    (blobPlane ??= new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)),
    (blobMaterials[opacity] ??= new THREE.MeshBasicMaterial({ name: 'contact-shadow', map: blobTexture, color: 0x1a1612, transparent: true, opacity, depthWrite: false })));
  mesh.scale.set(w, 1, d);
  mesh.name = 'contact-shadow';
  mesh.position.y = 0.004;
  mesh.renderOrder = 1;
  mesh.raycast = () => {};
  mesh.userData.decor = true;
  return mesh;
}
