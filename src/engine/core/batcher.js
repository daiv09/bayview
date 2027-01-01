// Fewer, larger draws. Furniture that never moves is baked into one mesh per room and material.
// Things that do move (marked userData.moves: doors, drawers, chairs, cups, wall pieces) are drawn
// from batches whose positions sync() refreshes. The original meshes stay in the scene graph, unseen by
// the main camera, so picking, outlines and animation keep working on them one by one.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const SOURCE_LAYER = 3;
const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };

export class Batcher {
  constructor() { this.records = []; this.batches = []; this.baked = []; }
  /** Gathers everything in the scene. pause() is called between batches so the frame rate survives a large floor. */
  async collect(scene, pause = async () => {}) {
    scene.updateMatrixWorld(true);
    const moving = new Map(), fixed = new Map(), put = (map, key, o) => { if (!map.has(key)) map.set(key, []); map.get(key).push(o); };
    scene.traverse((o) => {
      const m = o.material; if (!o.isMesh || Array.isArray(m) || m.isShaderMaterial || m.userData.own) return;
      let moves = false, root = o; for (let p = o; p.parent; p = p.parent) { if (p.userData.moves) moves = true; root = p; }
      const key = [m.uuid, o.castShadow, o.receiveShadow, Object.keys(o.geometry.attributes).sort(), !!o.geometry.index, o.renderOrder].join('|');
      if (moves) { if (!m.transparent || o.name === 'contact-shadow') put(moving, key, o); } else if (shown(o)) put(fixed, `${root.uuid}|${key}`, o);
    });
    for (const list of fixed.values()) if (list.length > 1) { this.#bake(scene, list); await pause(); }
    for (const list of moving.values()) if (list.length > 3) { this.#batch(scene, list); await pause(); }
    return this;
  }
  /** Gives an object back its own draw, for when it leaves this level in someone's hand. */
  release(object) { const mine = new Set(); object.traverse((o) => { if (o.isMesh) { mine.add(o); o.layers.enable(0); o.layers.disable(SOURCE_LAYER); } }); this.records = this.records.filter((r) => { if (!mine.has(r.o)) return true; r.batch.setVisibleAt(r.id, false); return false; }); }
  #dress(mesh, first, name) { mesh.name = name; mesh.castShadow = first.castShadow; mesh.receiveShadow = first.receiveShadow; mesh.renderOrder = first.renderOrder; mesh.raycast = () => {}; mesh.userData.decor = true; }
  #lift(o) { o.layers.disable(0); o.layers.enable(SOURCE_LAYER); }

  #bake(scene, list) {
    const mesh = new THREE.Mesh(mergeGeometries(list.map((o) => o.geometry.clone().applyMatrix4(o.matrixWorld))), list[0].material);
    this.#dress(mesh, list[0], `baked:${list[0].material.name}`); mesh.matrixAutoUpdate = false; list.forEach((o) => this.#lift(o)); this.baked.push(mesh); scene.add(mesh);
  }
  #batch(scene, list) {
    const first = list[0], shapes = new Map(); let vertices = 0, indices = 0;
    for (const o of list) if (!shapes.has(o.geometry)) { shapes.set(o.geometry, -1); vertices += o.geometry.attributes.position.count; indices += o.geometry.index?.count ?? 0; }
    const batch = new THREE.BatchedMesh(list.length, vertices, indices, first.material.clone()); this.#dress(batch, first, `batch:${first.material.name}`); batch.frustumCulled = false; batch.sortObjects = false;
    for (const o of list) {
      if (shapes.get(o.geometry) < 0) shapes.set(o.geometry, batch.addGeometry(o.geometry));
      // Trays are only worth drawing once their drawer is open.
      let tray = null; if (o.userData.inside) tray = { object: o.parent, closed: o.parent.position.z };
      const r = { o, batch, tray, id: batch.addInstance(shapes.get(o.geometry)), visible: null, matrix: new THREE.Matrix4() }; r.matrix.elements[0] = NaN; this.#lift(o); this.records.push(r);
    }
    this.batches.push(batch); scene.add(batch);
  }
  /** Call after scene.updateMatrixWorld and before rendering. */
  sync() {
    for (const r of this.records) {
      const visible = shown(r.o) && (!r.tray || r.tray.object.position.z > r.tray.closed + 0.002); if (visible !== r.visible) { r.visible = visible; r.batch.setVisibleAt(r.id, visible); }
      if (visible && !r.matrix.equals(r.o.matrixWorld)) { r.matrix.copy(r.o.matrixWorld); r.batch.setMatrixAt(r.id, r.matrix); }
    }
  }
}
