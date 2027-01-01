// One level of the tower: shell, rooms, the registry of interactive objects, and collisions.
// Rooms are furnished either by a factory (the Bayview rooms) or from the level's list of catalogue pieces.
import * as THREE from 'three';
import { themeMaterials } from '../core/materials.js';
import { CATALOGUE } from '../furniture/catalogue.js';
import { addPlanter } from '../furniture/plants.js';
import { centreOf, THICK } from './floorPlan.js';
import { buildLighting } from './lighting.js';
import { buildShell } from './shell.js';

const footprint = (object, half) => {
  object.updateWorldMatrix(true, true);
  if (half) { const v = object.getWorldPosition(new THREE.Vector3()); return { minX: v.x - half[0], maxX: v.x + half[0], minZ: v.z - half[1], maxZ: v.z + half[1] }; }
  const b = new THREE.Box3(); object.traverse((o) => { if (o.isMesh && !o.userData.decor) b.union(new THREE.Box3().setFromBufferAttribute(o.geometry.attributes.position).applyMatrix4(o.matrixWorld)); });
  return { minX: b.min.x, maxX: b.max.x, minZ: b.min.z, maxZ: b.max.z };
};

export class Building {
  constructor(scene, services, level) {
    this.scene = scene; this.services = services; this.level = level; this.home = level.home; this.height = level.height;
    this.items = new Map(); this.colliders = []; this.blocks = new Map(); this.rooms = {}; this.presets = { ...level.presets }; this.machines = []; this.lifts = []; this.queue = []; this.hanging = []; this.overhead = []; this.bounds = level.bounds;
  }

  /** Builds everything, handing control back through pause() so a lift ride stays smooth meanwhile. */
  async assemble(pause = async () => {}) {
    const { level, scene } = this;
    this.shell = buildShell(this.#context('building', null), level); scene.add(this.shell.group, buildLighting(level)); await pause();
    for (const { x, z, y = 6, w, h, turn } of level.backdrops ?? []) { const view = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.shell.sky); view.name = 'daylight-outside'; view.position.set(x, y, z); view.rotation.y = turn; view.userData.decor = true; view.raycast = () => {}; this.shell.group.add(view); view.userData.moves = true; this.overhead.push([view, true]); } // what you see through open doorways
    if (level.markings) { // painted lines and numbers, one sheet over the whole floor
      const B = level.bounds, sheet = new THREE.Mesh(new THREE.PlaneGeometry(B.x1 - B.x0, B.z1 - B.z0).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ name: 'floor-markings', map: level.markings.draw(), roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -1 }));
      sheet.position.set((B.x0 + B.x1) / 2, 0.001, (B.z0 + B.z1) / 2); sheet.receiveShadow = true; sheet.userData.decor = true; sheet.raycast = () => {}; this.shell.group.add(sheet); await pause();
    }
    for (const [id, plan] of Object.entries(level.rooms)) { this.#open(id, plan); await pause(); }
    for (const piece of level.pieces) { this.#place(piece); await pause(); }
    scene.updateMatrixWorld(true);
    for (const job of this.queue.splice(0)) { job(); await pause(); }
    for (const o of this.hanging.splice(0)) this.shell.mount(this.#wallNear(o), o);
    for (const r of Object.values(this.rooms)) r.walk ??= this.#standing(r);
    this.ready = true; return this;
  }

  /** What a builder may use. Everything it adds is registered here, never globally. */
  #context(roomId, plan) {
    return {
      ...this.services, building: this, room: roomId, planter: addPlanter, tenant: this.level.tenants?.find((t) => t.id === plan?.tenant), centre: plan ? centreOf(plan) : [0, 0],
      /** Makes a named group hoverable, selectable and listed in the object browser. */
      register: (group, item) => {
        const entry = { id: `${roomId}/${group.name}`, room: plan ? roomId : null, group, actions: [], ...item, facts: { ...(plan?.office && { Office: plan.office }), Room: plan?.name ?? 'Building', ...item.facts } };
        if (this.items.has(entry.id)) throw new Error(`Two objects are called ${entry.id}`);
        for (const k of ['Location', 'Station']) if (entry.facts[k] === undefined || entry.facts[k] === entry.facts.Room) delete entry.facts[k]; // no need to say it twice
        group.userData.item = entry; this.items.set(entry.id, entry); return entry;
      },
      /** Runs now, or once every room is in place. */
      later: (job) => (this.ready ? job() : this.queue.push(job)),
      /** Things worth drawing only from inside the level (ceiling fittings), or only from above it. */
      above: (object, inside = true) => { object.userData.moves = true; this.overhead.push([object, inside]); },
      addCollider: (c) => this.colliders.push(c),
      solid: (object, half) => this.queue.push(() => this.colliders.push(footprint(object, half))),
      solidAt: (parent, [x, z], half) => this.queue.push(() => { const v = parent.localToWorld(new THREE.Vector3(x, 0, z)); this.colliders.push({ minX: v.x - half, maxX: v.x + half, minZ: v.z - half, maxZ: v.z + half }); }),
      solidBox: (parent, [x, z], [hx, hz]) => this.queue.push(() => { const v = parent.localToWorld(new THREE.Vector3(x, 0, z)); this.colliders.push({ minX: v.x - hx, maxX: v.x + hx, minZ: v.z - hz, maxZ: v.z + hz }); }),
      /** Solid rectangle that follows the object's rotation, as a few squares when it is turned off the grid. */
      solidRect: (object, w, d, [ox, oz] = [0, 0]) => this.queue.push(() => {
        object.updateWorldMatrix(true, false); const e = object.matrixWorld.elements, c = Math.abs(e[0]), s = Math.abs(e[8]), put = (x, z, hx, hz) => { const v = object.localToWorld(new THREE.Vector3(x, 0, z)); this.colliders.push({ minX: v.x - hx, maxX: v.x + hx, minZ: v.z - hz, maxZ: v.z + hz }); };
        if (c < 0.02 || s < 0.02) return put(ox, oz, c > 0.5 ? w / 2 : d / 2, c > 0.5 ? d / 2 : w / 2);
        const size = Math.max(0.12, Math.min(w, d, 0.5)), nx = Math.max(1, Math.round(w / size)), nz = Math.max(1, Math.round(d / size)); for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) put(ox + ((i + 0.5) / nx - 0.5) * w, oz + ((k + 0.5) / nz - 0.5) * d, size * 0.52, size * 0.52);
      }),
      /** Movable obstacles: chairs, open doors. */
      setBlock: (object, on, half) => (on ? this.blocks.set(object, footprint(object, half)) : this.blocks.delete(object)),
      /** Hangs something on a wall; with no name given, on the nearest one. */
      mount: (wall, object) => { if (wall) return this.shell.mount(wall, object); object.userData.moves = true; if (this.ready) this.shell.mount(this.#wallNear(object), object); else this.hanging.push(object); },
    };
  }
  #open(id, plan) {
    const [cx, cz] = centreOf(plan), w = plan.x1 - plan.x0, d = plan.z1 - plan.z0, group = new THREE.Group(); group.name = `room-${id}`; group.position.set(cx, 0, cz); this.scene.add(group);
    const ctx = this.#context(id, plan), room = (this.rooms[id] = { id, ...plan, group, ctx }), make = this.level.furnish?.[id]; if (!make) return;
    const made = make(ctx, group, { N: -d / 2, S: d / 2, W: -w / 2, E: w / 2 });
    room.walk = { from: [cx + made.walk.from[0], cz + made.walk.from[1]], look: [cx + made.walk.look[0], cz + made.walk.look[1]] };
    Object.assign(this.presets, made.presets); if (made.machine) this.machines.push(made.machine);
  }
  /** One catalogue piece, in whichever room its position falls. */
  #place({ type, x, z, turn, o, id }) {
    const room = this.rooms[o.in] ?? this.rooms[this.roomAt(x, z)]; if (!room) throw new Error(`${type} at ${x.toFixed(1)}, ${z.toFixed(1)} on ${this.level.name} is in no room`);
    const [cx, cz] = centreOf(room), holder = new THREE.Group(), theme = this.level.tenants?.find((t) => t.id === room.tenant)?.theme; holder.name = `${id}-holder`; holder.position.set(x - cx, 0, z - cz); holder.rotation.y = turn; room.group.add(holder);
    const made = CATALOGUE[type].build({ ...room.ctx, mats: themeMaterials(this.services.mats, theme) }, holder, { type, label: room.name, ...o, id }); if (made?.machine) this.machines.push(made.machine);
  }
  #wallNear(object) {
    const v = object.getWorldPosition(new THREE.Vector3()); let best = null, least = Infinity;
    for (const [name, w] of Object.entries(this.shell.walls)) { const off = Math.abs((w.along ? v.x : v.z) - w.mid[w.along ? 0 : 1]), run = Math.abs((w.along ? v.z : v.x) - w.mid[w.along]) - w.half, cost = off + Math.max(0, run) * 2; if (cost < least) { least = cost; best = name; } }
    if (least > 0.5) console.warn(`${object.name} on ${this.level.name} hangs ${least.toFixed(2)} m from any wall`); return best;
  }
  /** A clear patch of floor to stand on, toward the south of the room, looking across it. */
  #standing(r) {
    const [cx, cz] = centreOf(r); let best = [cx, cz], least = Infinity;
    for (let x = r.x0 + 0.5; x <= r.x1 - 0.5; x += 0.4) for (let z = r.z0 + 0.5; z <= r.z1 - 0.5; z += 0.4) { const reach = Math.hypot(x - cx, z - cz), cost = Math.abs(reach - Math.min(3.4, Math.hypot(r.x1 - r.x0, r.z1 - r.z0) * 0.36)) - (z - cz) * 0.3; if (cost < least && this.isFree(x, z, 0.32)) { least = cost; best = [x, z]; } }
    return { from: best, look: Math.hypot(best[0] - cx, best[1] - cz) < 0.6 ? [cx, cz - 1.5] : [cx, cz] };
  }

  roots() { return [this.shell.group, ...Object.values(this.rooms).map((r) => r.group), ...this.scene.children.filter((c) => c.userData.loose)]; }
  roomAt(x, z) { const h = THICK / 2, all = Object.entries(this.level.rooms), inside = (q, g) => all.find(([, r]) => x >= r.x0 - g && x <= r.x1 + g && z >= r.z0 - g && z <= r.z1 + g)?.[0]; return inside(0, 0) ?? inside(0, h) ?? null; }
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

  /** Puts a carried object on this level's books. */
  adopt(item) { this.items.set(item.id, item); }

  update(camera, target, dt) {
    const under = camera.position.y < this.height; if (under !== this.under) { this.under = under; for (const [o, inside] of this.overhead) o.visible = inside === under; }
    return this.shell.update(camera.position, target, dt); }
}
