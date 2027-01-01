import { listen } from '../listen.js';
// Camera control. Four modes share one camera:
// orbit (model view), walk (first person), seat (sitting down) and screen (looking into a computer).
import * as THREE from 'three';
import { SOURCE_LAYER } from './batcher.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const EYE = 1.62, RADIUS = 0.24;
const WALK_FOV = 62, UP = new THREE.Vector3(0, 1, 0), { clamp, degToRad } = THREE.MathUtils;
const MOVE = { KeyW: 'forward', ArrowUp: 'forward', KeyS: 'back', ArrowDown: 'back', KeyA: 'left', KeyD: 'right', ArrowLeft: 'turnLeft', ArrowRight: 'turnRight', KeyQ: 'turnLeft', KeyE: 'turnRight' };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export class CameraRig {
  constructor({ canvas, tweens, building, onView, invalidate }) {
    Object.assign(this, { canvas, tweens, building, onView, invalidate });
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.05, 170);
    this.mode = 'orbit'; this.view = null; this.held = new Set(); this.velocity = new THREE.Vector2(); this.yaw = 0; this.pitch = 0; this.nod = 0; this.returnView = null; this.running = false; this.seat = null; this.clock = 0; this.roomId = null;
    const c = this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(c, { enableDamping: true, dampingFactor: 0.08, rotateSpeed: 0.7, zoomSpeed: 0.8, minDistance: 0.5, maxDistance: 120, maxPolarAngle: 1.52, screenSpacePanning: false });
    listen(c, 'start', () => { this.tweens.cancel('camera'); this.#setView(null); });
    listen(c, 'change', () => { const t = c.target, { bounds: B, height } = this.building; t.set(clamp(t.x, B.x0, B.x1), clamp(t.y, 0, height), clamp(t.z, B.z0, B.z1)); invalidate(); });

    listen(window, 'keydown', (e) => this.#key(e, true)); listen(window, 'keyup', (e) => this.#key(e, false)); listen(window, 'blur', () => this.held.clear());
    let drag = null;
    listen(canvas, 'pointerdown', (e) => { if (this.firstPerson && e.button === 0) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } } });
    listen(canvas, 'pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId || !this.firstPerson || this.busy) return;
      this.tweens.cancel('camera'); const k = 0.0032 * (this.camera.fov / WALK_FOV);
      this.look((e.clientX - drag.x) * k, (e.clientY - drag.y) * k); drag.x = e.clientX; drag.y = e.clientY;
    });
    for (const t of ['pointerup', 'pointercancel']) listen(canvas, t, () => { drag = null; });
  }

  /** Hands the camera to another level, or to the tower. Its position is kept unless the caller moves it. */
  setBuilding(building) {
    this.building = building; this.returnView = null; this.held.clear(); this.velocity.set(0, 0); this.roomId = null;
    this.camera.near = building.near ?? 0.05; this.camera.far = building.far ?? 400; this.controls.maxDistance = building.reach ?? 260; this.controls.maxPolarAngle = building.maxPolar ?? 1.52; this.controls.minDistance = building.closest ?? 0.5; this.camera.updateProjectionMatrix();
  }
  get firstPerson() { return this.mode === 'walk' || this.mode === 'seat'; }
  /** True during a scripted move that must not be interrupted, such as sitting down. */
  get busy() { return this.scripted === true; }
  #setView(name) { if (this.view !== name) { this.view = name; this.onView?.(this); } }

  #key(e, down) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    this.running = e.shiftKey; const move = MOVE[e.code]; if (!move) return;
    if (!down) { this.held.delete(move); return; }
    if (this.firstPerson) { if (e.target.closest?.('#objects, [role=dialog], nav')) return; e.preventDefault(); this.press(move, true); }
    else if (this.mode === 'orbit' && e.target === this.canvas && e.code.startsWith('Arrow')) { e.preventDefault(); this.nudge(move); }
  }
  press(move, down) { if (down) { this.held.add(move); this.invalidate(); } else this.held.delete(move); }

  look(dYaw, dPitch) {
    this.yaw += dYaw; this.pitch = clamp(this.pitch + dPitch, -1.25, 1.1);
    if (this.mode === 'seat' && this.seat) { const d = Math.atan2(Math.sin(this.yaw - this.seat.yaw), Math.cos(this.yaw - this.seat.yaw)); this.yaw = this.seat.yaw + clamp(d, -1.75, 1.75); this.pitch = clamp(this.pitch, -1.05, 0.8); }
    this.aim();
  }
  aim() { this.camera.rotation.set(this.pitch + this.nod, this.yaw, 0, 'YXZ'); this.invalidate(); }
  anglesTo(target, from = this.camera.position) { const d = target.clone().sub(from).normalize(); return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.asin(clamp(d.y, -1, 1)) }; }

  nudge(move) {
    this.tweens.cancel('camera'); const s = new THREE.Spherical().setFromVector3(this.camera.position.clone().sub(this.controls.target));
    s.theta += { turnLeft: -0.12, turnRight: 0.12 }[move] ?? 0; s.phi = clamp(s.phi + ({ forward: -0.08, back: 0.08 }[move] ?? 0), 0.05, 1.52);
    this.camera.position.setFromSpherical(s).add(this.controls.target); this.#setView(null); this.controls.update(); this.invalidate();
  }
  zoom(factor) {
    if (this.mode !== 'orbit') return;
    const t = this.controls.target.clone(), o = this.camera.position.clone().sub(t); o.setLength(clamp(o.length() * factor, this.controls.minDistance, this.controls.maxDistance)); this.fly({ position: o.add(t), target: t, fov: this.camera.fov }, 0.25); this.#setView(null);
  }

  /** Eased camera move. Swings around the target when both ends look at it from a similar side. */
  fly({ position, target, quaternion, fov }, duration, done, { arc = true } = {}) {
    const cam = this.camera, p0 = cam.position.clone(), q0 = cam.quaternion.clone(), f0 = cam.fov, q1 = quaternion?.clone() ?? new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(position, target, cam.up));
    this.controls.enabled = false;
    const a = target && p0.clone().sub(target), b = target && position.clone().sub(target), la = a?.length() ?? 0, lb = b?.length() ?? 0, swing = arc && this.mode === 'orbit' && la > 0.2 && lb > 0.2 && a.angleTo(b) < 2.6;
    const qb = swing && new THREE.Quaternion().setFromUnitVectors(a.clone().normalize(), b.clone().normalize()), dir = swing && a.clone().normalize(), q = new THREE.Quaternion();
    this.tweens.run('camera', duration, (k) => {
      if (swing) cam.position.copy(dir).applyQuaternion(q.identity().slerp(qb, k)).multiplyScalar(la + (lb - la) * k).add(target); else cam.position.lerpVectors(p0, position, k);
      cam.quaternion.slerpQuaternions(q0, q1, k); cam.fov = f0 + (fov - f0) * k; cam.updateProjectionMatrix(); this.invalidate();
    }, () => { this.controls.enabled = this.mode === 'orbit'; done?.(); });
    if (this.mode === 'orbit' && target) this.controls.target.copy(target);
  }

  /** Distance at which a box fits the window, leaving room for the bars. */
  fit({ direction, target, fov, box }) {
    const cam = new THREE.PerspectiveCamera(fov, this.camera.aspect, 0.05, 900), t = new THREE.Vector3(...target), dir = new THREE.Vector3(...direction).normalize();
    const corners = [box.x0, box.x1].flatMap((x) => [box.z0, box.z1].flatMap((z) => [0, box.top && z === box.z0 ? box.top : 0.2].map((y) => new THREE.Vector3(x, y, z)))), low = innerHeight < 560 ? -0.3 : -0.57;
    // For each distance, slide the target over the floor until the box sits centred between the bars.
    const home = t.clone(), ahead = new THREE.Vector3(-dir.x, 0, -dir.z).normalize(), middle = (low + 0.86) / 2, tan = Math.tan(degToRad(fov / 2));
    const place = (d) => {
      t.copy(home); let span;
      for (let n = 0; n < 4; n++) {
        cam.position.copy(dir).multiplyScalar(d).add(t); cam.lookAt(t); cam.updateMatrixWorld(); const ps = corners.map((c) => c.clone().project(cam)), ys = ps.map((p) => p.y); span = { ps, lo: Math.min(...ys), hi: Math.max(...ys) };
        if (n < 3) t.addScaledVector(ahead, (((span.lo + span.hi) / 2 - middle) * tan * d) / Math.max(0.3, dir.y));
      }
      return span.ps.every((p) => p.z < 1 && Math.abs(p.x) < 0.94) && span.hi < 0.875 && span.lo > low - 0.015;
    };
    let near = 2, far = 260; for (let i = 0; i < 24; i++) { const mid = (near + far) / 2; if (place(mid)) far = mid; else near = mid; }
    place(far); return { position: dir.multiplyScalar(far).add(t), target: t.clone(), fov };
  }
  overview() { return this.building.pose ? this.building.pose(this) : this.levelPose(this.building); }
  /** The view of a whole level from above and in front. Needs only its bounds and height, so it can be worked out before the level exists. */
  levelPose({ bounds: B, height }) { const upright = this.camera.aspect < 0.85 && B.x1 - B.x0 > B.z1 - B.z0; /* in portrait, look along the long side */ return this.fit({ direction: upright ? [1, 1.9, 0.1] : [0.2, 1.3, 1], target: [(B.x0 + B.x1) / 2, 0, (B.z0 + B.z1) / 2 + 0.9], fov: 30, box: { ...B, top: height } }); }

  goTo(name, duration = 1.5) {
    const suite = this.building.suites?.[name], room = this.building.rooms[name] ?? suite, p = this.building.presets[name];
    if (suite && this.mode === 'walk') { this.walkFrom(new THREE.Vector3(suite.walk.from[0], EYE, suite.walk.from[1]), new THREE.Vector3(suite.walk.look[0], 1.2, suite.walk.look[1]), duration); return; }
    if (room && this.mode === 'walk') { this.startWalk(name, duration); return; }
    this.mode = 'orbit'; this.seat = null; this.held.clear(); this.returnView = null; this.nod = 0;
    this.fly(name === 'overview' ? this.overview() : room ? this.fit({ direction: [0.18, 1.02, 1], target: [(room.x0 + room.x1) / 2, 0.3, (room.z0 + room.z1) / 2], fov: 36, box: { ...room, top: 2 } })
      : { position: new THREE.Vector3(...p.position), target: new THREE.Vector3(...p.target), fov: p.fov }, duration, null, { arc: !room });
    this.view = name; this.onView?.(this);
  }

  startWalk(roomId = this.nearestRoom(), duration = 1.5) {
    const { from, look } = this.building.rooms[roomId].walk; this.walkFrom(new THREE.Vector3(from[0], EYE, from[1]), new THREE.Vector3(look[0], 1.2, look[1]), duration);
  }
  nearestRoom() { const t = this.mode === 'orbit' ? this.controls.target : this.camera.position; return this.building.rooms[this.view] ? this.view : this.view === 'overview' || !this.view ? this.building.home : this.building.roomAt(t.x, t.z) ?? this.building.home; }
  walkFrom(position, target, duration = 1.2, done) {
    this.mode = 'walk'; this.seat = null; this.returnView = null; this.velocity.set(0, 0); this.nod = 0; Object.assign(this, this.anglesTo(target, position));
    this.fly({ position, target, fov: WALK_FOV }, duration, done); this.view = 'walk'; this.roomId = this.building.roomAt(position.x, position.z); this.onView?.(this);
  }

  /** Eases toward an object without losing the sense of where you are. */
  focus(item) {
    item.group.updateWorldMatrix(true, true);
    const bounds = new THREE.Box3(); item.group.traverse((o) => { if (o.isMesh && !o.userData.decor && o.visible) bounds.expandByObject(o); });
    const sphere = bounds.getBoundingSphere(new THREE.Sphere()), centre = sphere.center, r = sphere.radius;
    if (this.mode === 'seat') return;
    if (this.mode === 'walk') { const a = this.anglesTo(centre); this.returnView ??= {}; this.#turn({ yaw: a.yaw, pitch: clamp(a.pitch, -1.25, 1.1) }, 48); return; }
    this.returnView ??= { position: this.camera.position.clone(), target: this.controls.target.clone(), fov: this.camera.fov, view: this.view };
    const dir = this.camera.position.clone().sub(centre), current = dir.length(); dir.normalize();
    if (item.front) {
      const f = new THREE.Vector3(item.front[0], 0, item.front[1]).applyQuaternion(item.group.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize(), flat = new THREE.Vector3(dir.x, 0, dir.z).normalize();
      if (flat.dot(f) < 0.55) { const side = Math.sign(f.clone().cross(flat).y) || 1; flat.copy(f).applyAxisAngle(UP, side * 0.55); dir.set(flat.x, 0.55, flat.z); }
    }
    const fov = 40, fit = r / Math.sin(degToRad(fov / 2)) / Math.min(1, this.camera.aspect), distance = clamp(current * 0.5, fit * 1.25 + 0.35, Math.max(fit * 1.7, 2.6));
    dir.copy(this.#clearDirection(item, centre, dir, distance));
    if (innerWidth < 760) centre.y -= distance * Math.tan(degToRad(fov / 2)) * 0.32; // the card sits below on phones
    this.#setView(null); this.fly({ position: centre.clone().addScaledVector(dir, distance), target: centre, fov }, 1.1);
  }

  /** Nearest viewing direction to the wanted one that no other furniture blocks. */
  #clearDirection(item, centre, wanted, distance) {
    const ray = new THREE.Raycaster(); ray.layers.enable(SOURCE_LAYER); const flat = new THREE.Vector3(wanted.x, 0, wanted.z).normalize(), room = this.building.rooms[item.room], targets = room ? [room.group] : [this.building.shell.group], start = clamp(Math.asin(clamp(wanted.y / wanted.length(), -1, 1)), 0.36, 0.95), size = new THREE.Box3().setFromObject(item.group).getSize(new THREE.Vector3());
    let best = null, least = Infinity;
    for (const tilt of [0, 0.25, 0.5, 0.75]) for (const turn of [0, 0.4, -0.4, 0.8, -0.8]) {
      const base = tilt * 0.9 + Math.abs(turn) * 0.5; if (base >= least) continue;
      const e = Math.min(1.25, start + tilt), dir = flat.clone().applyAxisAngle(UP, turn).multiplyScalar(Math.cos(e)).setY(Math.sin(e)), eye = centre.clone().addScaledVector(dir, distance); let blocked = 0;
      for (const [x, y] of [[0, 0], [0, 0.4], [0.35, 0.1], [-0.35, 0.1], [0, -0.3]]) {
        const to = centre.clone().addScaledVector(UP, y * size.y).addScaledVector(new THREE.Vector3(-dir.z, 0, dir.x).normalize(), x * Math.min(size.x, size.z)).sub(eye); ray.far = to.length(); ray.set(eye, to.normalize());
        let hit = ray.intersectObjects(targets, true).find((h) => !h.object.userData.blocks)?.object, own = false; while (hit) { if (hit === item.group) own = true; hit = hit.parent; }
        if (!own && ray.intersectObjects(targets, true).length) blocked++;
      }
      const outside = room && (eye.x < room.x0 - 0.3 || eye.x > room.x1 + 0.3 || eye.z < room.z0 - 0.3 || eye.z > room.z1 + 0.3) ? 0.4 : 0, cost = blocked * 1.6 + outside + base;
      if (cost < least) { least = cost; best = dir; }
    }
    return best;
  }

  #turn({ yaw, pitch }, fov) {
    const y0 = this.yaw, p0 = this.pitch, f0 = this.camera.fov, dy = Math.atan2(Math.sin(yaw - y0), Math.cos(yaw - y0));
    this.tweens.run('camera', 0.8, (k) => { this.yaw = y0 + dy * k; this.pitch = p0 + (pitch - p0) * k; this.camera.fov = f0 + (fov - f0) * k; this.camera.updateProjectionMatrix(); this.aim(); });
  }
  /** Undoes the last focus move. */
  release({ restore = true } = {}) {
    const v = this.returnView; this.returnView = null; if (!v) return;
    if (this.mode === 'walk') this.#turn({ yaw: this.yaw, pitch: this.pitch }, WALK_FOV);
    else if (this.mode === 'orbit' && restore) { this.fly(v, 1); this.#setView(v.view); }
  }

  /** Seated view. eye() is read every frame, so the head follows the chair. */
  settle({ eye, yaw, pitch }) { this.mode = 'seat'; this.seat = { eye, yaw }; this.yaw = yaw; this.pitch = pitch; this.scripted = false; this.camera.fov = WALK_FOV; this.camera.updateProjectionMatrix(); this.view = 'seat'; this.onView?.(this); this.aim(); }

  /** Zooms until a screen fills the window. Resolves through done; leaveScreen puts everything back. */
  enterScreen(screen, size, done) {
    this.saved = { mode: this.mode, position: this.camera.position.clone(), quaternion: this.camera.quaternion.clone(), fov: this.camera.fov, target: this.controls.target.clone(), view: this.view, yaw: this.yaw, pitch: this.pitch, seat: this.seat, returnView: this.returnView };
    this.mode = 'screen'; this.held.clear(); this.screen = { mesh: screen, size }; this.fly({ ...this.#screenPose(), fov: 36 }, 1.25, () => { this.#clip(); done(); });
  }
  #screenPose() {
    const { mesh, size } = this.screen; mesh.updateWorldMatrix(true, false);
    const c = mesh.getWorldPosition(new THREE.Vector3()), q = mesh.getWorldQuaternion(new THREE.Quaternion()), n = new THREE.Vector3(0, 0, 1).applyQuaternion(q), up = new THREE.Vector3(0, 1, 0).applyQuaternion(q), tan = Math.tan(degToRad(18)), bar = 76 / innerHeight, usable = 1 - bar - 0.05;
    const d = Math.max(size.height / usable, size.width / (0.95 * this.camera.aspect)) / (2 * tan); c.addScaledVector(up, -(bar / 2) * d * 2 * tan);
    return { position: c.clone().addScaledVector(n, d), target: c, quaternion: q };
  }
  /** Leaves out whatever stands between the eye and the computer, such as the back of its chair. */
  #clip() { this.camera.near = Math.max(0.05, this.camera.position.distanceTo(this.screen.mesh.getWorldPosition(new THREE.Vector3())) - 0.3); this.camera.updateProjectionMatrix(); this.invalidate(); }
  leaveScreen(done) {
    const s = this.saved; if (!s) return; this.camera.near = this.near; this.saved = null; this.screen = null;
    this.fly(s, 1, () => { Object.assign(this, { mode: s.mode, yaw: s.yaw, pitch: s.pitch, seat: s.seat, returnView: s.returnView, view: s.view }); this.controls.target.copy(s.target); this.controls.enabled = s.mode === 'orbit'; this.onView?.(this); done?.(); });
  }
  /** Screen rectangle in page pixels, for laying the live desktop over the glass. */
  screenRect() {
    const { mesh, size } = this.screen, r = this.canvas.getBoundingClientRect(); this.camera.updateMatrixWorld();
    const p = [[-1, 1], [1, -1]].map(([x, y]) => { const v = mesh.localToWorld(new THREE.Vector3((x * size.width) / 2, (y * size.height) / 2, 0)).project(this.camera); return [r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height]; });
    return { left: p[0][0], top: p[0][1], width: p[1][0] - p[0][0], height: p[1][1] - p[0][1] };
  }

  resize(aspect) {
    this.camera.aspect = aspect; this.camera.updateProjectionMatrix();
    if (this.mode === 'screen' && !this.tweens.has('camera')) { const p = this.#screenPose(); this.camera.position.copy(p.position); this.camera.quaternion.copy(p.quaternion); this.#clip(); }
    else if (this.mode === 'orbit' && (this.view === 'overview' || this.building.rooms[this.view] || this.building.suites?.[this.view])) this.goTo(this.view, 0);
  }

  /** What the walls should open up for, or null in first person. */
  get focusPoint() { return this.mode === 'orbit' ? this.controls.target : null; }
  /** Everyday near plane, restored after looking into a screen. */
  get near() { return this.building.near ?? 0.05; }

  /** Seen from far off, thin layers need a deeper near plane to stay apart; up close it has to be short. */
  #focusDepth() {
    if (this.building.near || this.mode === 'screen') return; const near = this.mode === 'orbit' ? clamp(this.camera.position.distanceTo(this.controls.target) * 0.05, 0.05, 2) : 0.05;
    if (Math.abs(near - this.camera.near) > this.camera.near * 0.08) { this.camera.near = near; this.camera.updateProjectionMatrix(); }
  }

  /** Returns true while the camera is travelling. */
  update(dt) {
    this.#focusDepth();
    if (this.tweens.has('camera') || this.busy) return true;
    if (this.mode === 'orbit') return this.controls.update();
    if (this.mode === 'screen') return false;
    const h = this.held, turn = h.has('turnLeft') - h.has('turnRight');
    if (this.mode === 'seat') {
      const side = turn + h.has('left') - h.has('right'), tip = h.has('forward') - h.has('back'); if (side || tip) this.look(side * dt * 1.5, tip * dt * 1.1);
      // Breathing: a slow rise and fall of a few millimetres, drawn at a relaxed rate.
      if (!calm.matches) { const before = Math.floor(this.clock * 24); this.clock += dt; if (Math.floor(this.clock * 24) !== before) { this.camera.position.copy(this.seat.eye()); this.camera.position.y += Math.sin(this.clock * 1.5) * 0.0055; this.nod = this.sipping ? this.nod : Math.sin(this.clock * 1.5 - 0.6) * 0.0025; this.aim(); } }
      return !!(side || tip);
    }
    if (turn) { this.yaw += turn * dt * 1.7; this.aim(); }
    const f = h.has('forward') - h.has('back'), s = h.has('right') - h.has('left'), n = Math.hypot(f, s) || 1, speed = this.running ? 3.3 : 1.9;
    const goal = new THREE.Vector2((-Math.sin(this.yaw) * f + Math.cos(this.yaw) * s) / n, (-Math.cos(this.yaw) * f - Math.sin(this.yaw) * s) / n).multiplyScalar(speed); this.velocity.lerp(goal, 1 - Math.exp(-dt * 11));
    if (!turn && !f && !s && this.velocity.length() < 0.01) return false;
    if (this.camera.fov < WALK_FOV - 0.5 && (f || s)) { this.camera.fov = WALK_FOV - (WALK_FOV - this.camera.fov) * Math.exp(-dt * 6); this.camera.updateProjectionMatrix(); this.returnView = null; }
    const from = this.camera.position, to = this.building.resolve(from, { x: from.x + this.velocity.x * dt, z: from.z + this.velocity.y * dt }, RADIUS); from.set(to.x, EYE, to.z);
    const room = this.building.roomAt(to.x, to.z); if (room !== this.roomId) { this.roomId = room; this.onView?.(this); }
    return true;
  }
}
