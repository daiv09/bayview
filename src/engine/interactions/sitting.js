// Sitting down and standing up. Chairs on casters slide out, carry you in and tuck under the desk;
// sofas and armchairs are approached from the front.
import * as THREE from 'three';
import { EYE, RADIUS } from '../core/cameraRig.js';

const UP = new THREE.Vector3(0, 1, 0), smooth = (t) => t * t * (3 - 2 * t);

export class Sitting {
  constructor({ rig, tweens, building, shadows, onChange }) { Object.assign(this, { rig, tweens, building, shadows, onChange }); this.item = null; this.moving = false; }

  /** World position of the seat and the way a person in it faces. */
  #frame(item) {
    const spot = item.seat.moving ? item.seat.moving.parent : item.group; spot.updateWorldMatrix(true, true);
    return { at: item.group.getWorldPosition(new THREE.Vector3()), ahead: new THREE.Vector3(0, 0, -1).applyQuaternion(spot.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize() };
  }
  #eye(item) { const { at, ahead } = this.#frame(item), [h, f] = item.seat.eye; return at.addScaledVector(UP, h).addScaledVector(ahead, f); }
  #gaze(item) { if (item.computer) return item.computer.screen.getWorldPosition(new THREE.Vector3()); const { at, ahead } = this.#frame(item); return at.addScaledVector(ahead, 2.2).setY(1.0); }

  sit(item) {
    if (this.moving) return;
    if (this.item) { const again = this.item === item; this.stand(again ? null : () => this.sit(item)); return; }
    const { rig, tweens } = this, s = item.seat, chair = s.moving, { ahead } = this.#frame(item);
    this.item = item; this.moving = true; rig.mode = 'seat'; rig.seat = null; rig.scripted = true; rig.held.clear(); rig.returnView = null; rig.controls.enabled = false; rig.view = 'seat'; rig.onView?.(rig); this.onChange();
    tweens.cancel('camera'); if (chair) tweens.cancel(`chair:${chair.uuid}`); this.building.blocks.delete(chair);

    const cam = rig.camera, z0 = chair?.position.z, r0 = s.swivel?.rotation.y ?? 0, p0 = cam.position.clone(), q0 = cam.quaternion.clone(), f0 = cam.fov, look = new THREE.Matrix4(), q = new THREE.Quaternion();
    const aimFrom = (p) => q.setFromRotationMatrix(look.lookAt(p, this.#gaze(item), UP));
    const standing = () => this.#frame(item).at.addScaledVector(ahead, chair ? 0.02 : 0.62).setY(EYE);
    tweens.run('sit', p0.y > 3 ? 1.7 : 1.15, (k) => {
      if (chair) { chair.position.z = z0 + (s.out - z0) * smooth(Math.min(1, k * 1.5)); s.swivel.rotation.y = r0 * (1 - k); this.shadows(); }
      const p = standing(); cam.position.lerpVectors(p0, p, k); cam.quaternion.slerpQuaternions(q0, aimFrom(p), k); cam.fov = f0 + (62 - f0) * k; cam.updateProjectionMatrix(); rig.invalidate();
    }, () => {
      const from = cam.position.clone();
      tweens.run('sit', 1.15, (k) => {
        if (chair) { chair.position.z = s.out + (s.seated - s.out) * k; this.shadows(); }
        const eye = this.#eye(item); cam.position.lerpVectors(from, eye, k); cam.position.y = from.y + (eye.y - from.y) * smooth(Math.min(1, k * 1.25)) - Math.sin(Math.min(1, k * 1.1) * Math.PI) * 0.02; cam.quaternion.copy(aimFrom(cam.position)); rig.invalidate();
      }, () => {
        const eye = this.#eye(item), a = rig.anglesTo(this.#gaze(item), eye); this.moving = false; s.done?.();
        if (chair) this.building.blocks.set(chair, this.#box(chair));
        this.onChange(); rig.settle({ eye: () => eye.clone(), ...a });
      });
    });
  }
  #box(chair) { const v = chair.getWorldPosition(new THREE.Vector3()); return { minX: v.x - 0.3, maxX: v.x + 0.3, minZ: v.z - 0.32, maxZ: v.z + 0.32 }; }

  stand(after) {
    const item = this.item; if (!item || this.moving) return;
    const { rig, tweens, building } = this, s = item.seat, chair = s.moving, cam = rig.camera, { ahead } = this.#frame(item);
    this.moving = true; rig.scripted = true; rig.nod = 0; rig.held.clear();
    const from = cam.position.clone(), z0 = chair?.position.z, q0 = cam.quaternion.clone(), level = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.08, rig.yaw, 0, 'YXZ'));
    tweens.run('sit', 0.95, (k) => {
      if (chair) { chair.position.z = z0 + (s.out - z0) * smooth(Math.min(1, k * 1.3)); this.shadows(); }
      const p = this.#frame(item).at.addScaledVector(ahead, chair ? 0.02 : 0.1 + 0.52 * k); cam.position.set(from.x + (p.x - from.x) * k, from.y + (EYE - from.y) * smooth(k), from.z + (p.z - from.z) * k); cam.quaternion.slerpQuaternions(q0, level, k); rig.invalidate();
    }, () => {
      // Step to the nearest clear patch of floor, then let the chair roll home.
      const here = cam.position.clone(), base = this.#frame(item).at; building.blocks.delete(chair);
      if (chair) { // keep clear of the whole strip the chair rolls through
        const out = this.#box(chair); chair.position.z = 0; const home = this.#box(chair); chair.position.z = s.out; chair.updateWorldMatrix(true, false);
        building.blocks.set(chair, { minX: Math.min(out.minX, home.minX), maxX: Math.max(out.maxX, home.maxX), minZ: Math.min(out.minZ, home.minZ), maxZ: Math.max(out.maxZ, home.maxZ) });
      }
      let goal = null, least = Infinity;
      for (const r of [0.62, 0.75, 0.9, 1.1, 1.4]) for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, x = base.x + Math.cos(a) * r, z = base.z + Math.sin(a) * r, c = Math.hypot(x - here.x, z - here.z) + r * 0.3; if (c < least && building.isFree(x, z, RADIUS + 0.01) && !this.#walled(here, x, z)) { least = c; goal = new THREE.Vector3(x, EYE, z); } }
      goal ??= new THREE.Vector3(...[(building.rooms[item.room] ?? building.rooms[building.home]).walk.from].flatMap(([x, z]) => [x, EYE, z]));
      tweens.run('sit', 0.7, (k) => { cam.position.lerpVectors(here, goal, k); if (chair) { chair.position.z = s.out * (1 - smooth(Math.max(0, (k - 0.35) / 0.65))); this.shadows(); } rig.invalidate(); }, () => {
        if (chair) building.blocks.set(chair, this.#box(chair));
        this.item = null; this.moving = false; rig.scripted = false; rig.mode = 'walk'; rig.seat = null; rig.pitch = -0.08; rig.velocity.set(0, 0); rig.view = 'walk'; rig.roomId = building.roomAt(cam.position.x, cam.position.z); rig.aim(); rig.onView?.(rig); this.onChange(); after?.();
      });
    });
  }
  /** Would stepping there cross a wall? */
  #walled(from, x, z) { const b = this.building, r = this.building.rooms[this.item.room]; return r ? x < r.x0 || x > r.x1 || z < r.z0 || z > r.z1 : !b.isFree((from.x + x) / 2, (from.z + z) / 2, 0.05); }

  /** Leaves the seat at once, without animation, when jumping elsewhere. */
  drop() {
    const item = this.item; if (!item) return; const s = item.seat, chair = s.moving; this.tweens.cancel('sit');
    if (chair) { chair.position.z = 0; this.building.blocks.set(chair, this.#box((chair.updateWorldMatrix(true, false), chair))); this.shadows(); }
    this.item = null; this.moving = false; this.rig.scripted = false; this.rig.seat = null; this.rig.nod = 0; this.rig.mode = 'walk'; this.onChange();
  }
}
