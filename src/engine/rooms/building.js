// The connected office: shell, rooms, the registry of interactive objects, and collisions.
import * as THREE from 'three';
import { BOUNDS, centreOf, ROOMS, roomAt } from './floorPlan.js';
import { FURNISH } from './index.js';
import { buildLighting } from './lighting.js';
import { buildShell } from './shell.js';

const footprint = (object, half) => {
  object.updateWorldMatrix(true, true);
  if (half) { const v = object.getWorldPosition(new THREE.Vector3()); return { minX: v.x - half[0], maxX: v.x + half[0], minZ: v.z - half[1], maxZ: v.z + half[1] }; }
  const b = new THREE.Box3(); object.traverse((o) => { if (o.isMesh && !o.userData.decor) b.union(new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position).applyMatrix4(o.matrixWorld)); });
  return { minX: b.min.x, maxX: b.max.x, minZ: b.min.z, maxZ: b.max.z };
};

export class Building {
  constructor(scene, services) {
    this.scene = scene; this.services = services;
    this.items = new Map(); this.colliders = []; this.blocks = new Map(); this.rooms = {}; this.presets = {}; this.queue = []; this.bounds = BOUNDS;
    this.shell = buildShell(this.#context('building', null)); scene.add(this.shell.group, buildLighting());
    for (const [id, plan] of Object.entries(ROOMS)) this.#furnish(id, plan);
    scene.updateMatrixWorld(true);
    for (const job of this.queue.splice(0)) job();
    this.ready = true;
  }

  /** What a builder may use. Everything it adds is registered here, never globally. */
  #context(roomId, plan) {
    return {
      ...this.services, room: roomId, centre: plan ? centreOf(plan) : [0, 0],
      /** Makes a named group hoverable, selectable and listed in the object browser. */
      register: (group, item) => {
        const entry = { id: `${roomId}/${group.name}`, room: plan ? roomId : null, group, actions: [], ...item, facts: { Room: plan?.name ?? 'Building', ...item.facts } };
        if (this.items.has(entry.id)) throw new Error(`Two objects are called ${entry.id}`);
        group.userData.item = entry; this.items.set(entry.id, entry); return entry;
      },
      /** Runs now, or once every room is in place. */
      later: (job) => (this.ready ? job() : this.queue.push(job)),
      addCollider: (c) => this.colliders.push(c),
      solid: (object, half) => this.queue.push(() => this.colliders.push(footprint(object, half))),
      solidAt: (parent, [x, z], half) => this.queue.push(() => { const v = parent.localToWorld(new THREE.Vector3(x, 0, z)); this.colliders.push({ minX: v.x - half, maxX: v.x + half, minZ: v.z - half, maxZ: v.z + half }); }),
      solidBox: (parent, [x, z], [hx, hz]) => this.queue.push(() => { const v = parent.localToWorld(new THREE.Vector3(x, 0, z)); this.colliders.push({ minX: v.x - hx, maxX: v.x + hx, minZ: v.z - hz, maxZ: v.z + hz }); }),
      /** Movable obstacles: chairs, open doors. */
      setBlock: (object, on, half) => (on ? this.blocks.set(object, footprint(object, half)) : this.blocks.delete(object)),
      mount: (wall, object) => this.shell.mount(wall, object),
    };
  }
  #furnish(id, plan) {
    const [cx, cz] = centreOf(plan), w = plan.x1 - plan.x0, d = plan.z1 - plan.z0, group = new THREE.Group(); group.name = `room-${id}`; group.position.set(cx, 0, cz); this.scene.add(group);
    const made = FURNISH[id](this.#context(id, plan), group, { N: -d / 2, S: d / 2, W: -w / 2, E: w / 2 });
    this.rooms[id] = { id, ...plan, group, walk: { from: [cx + made.walk.from[0], cz + made.walk.from[1]], look: [cx + made.walk.look[0], cz + made.walk.look[1]] } };
    Object.assign(this.presets, made.presets); if (made.machine) this.machine = made.machine;
  }

  roots() { return [this.shell.group, ...Object.values(this.rooms).map((r) => r.group), ...this.scene.children.filter((c) => c.userData.loose)]; }
  roomAt(x, z) { return roomAt(x, z); }
  #boxes() { return [...this.colliders, ...this.blocks.values()]; }
  isFree(x, z, r) { const b = this.bounds; return x > b.x0 + r && x < b.x1 - r && z > b.z0 + r && z < b.z1 - r && !this.#boxes().some((c) => Math.hypot(Math.max(c.minX - x, 0, x - c.maxX), Math.max(c.minZ - z, 0, z - c.maxZ)) < r); }

  /** Moves a walker of radius r, sliding along walls and furniture and never through them. */
  resolve(from, to, r) {
    const boxes = this.#boxes().filter((b) => b.maxX > Math.min(from.x, to.x) - 1.5 && b.minX < Math.max(from.x, to.x) + 1.5 && b.maxZ > Math.min(from.z, to.z) - 1.5 && b.minZ < Math.max(from.z, to.z) + 1.5), B = this.bounds, steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.z - from.z) / 0.1)), p = { x: from.x, z: from.z }, clamp = THREE.MathUtils.clamp;
    const push = () => {
      let hit = false;
      for (const b of boxes) {
        const cx = clamp(p.x, b.minX, b.maxX), cz = clamp(p.z, b.minZ, b.maxZ), dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
        if (d >= r - 1e-4) continue;
        hit = true;
        if (d > 1e-6) { p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r; continue; }
        const out = [[p.x - b.minX, -1, 0], [b.maxX - p.x, 1, 0], [p.z - b.minZ, 0, -1], [b.maxZ - p.z, 0, 1]].sort((q, s) => q[0] - s[0])[0]; p.x += out[1] * (out[0] + r); p.z += out[2] * (out[0] + r);
      }
      const x = clamp(p.x, B.x0 + r, B.x1 - r), z = clamp(p.z, B.z0 + r, B.z1 - r), moved = x !== p.x || z !== p.z; p.x = x; p.z = z; return hit || moved;
    };
    for (let s = 0; s < steps; s++) {
      const last = { ...p }; p.x += (to.x - from.x) / steps; p.z += (to.z - from.z) / steps;
      let settled = false; for (let i = 0; i < 6 && !settled; i++) settled = !push();
      if (!settled) { Object.assign(p, last); break; }
    }
    return p;
  }

  update(camera, target, dt) { return this.shell.update(camera.position, target, dt); }
}
