// Moving between places. One level is fully furnished at a time; the last few are kept so going back is instant.
// A change of level happens by lift, by stair, by climbing an office's own staircase, or from the tower view.
import * as THREE from 'three';
import { Batcher } from '../core/batcher.js';
import { EYE } from '../core/cameraRig.js';
import { sharedTextures } from '../core/materials.js';
import { showOnPad } from '../interactions/notepads.js';
import { Building } from '../rooms/building.js';
import { setupEnvironment } from '../rooms/lighting.js';
import { LIFTS, STAIR, STOREY } from './dims.js';
import { BOTTOM, levelLabel, levelTitle, planOf, TOP } from './program.js';

const KEEP = 3, { PI } = Math, wait = (ms) => new Promise((r) => setTimeout(r, ms));
/** Gives the browser a turn whenever a slice of work has used its time. Works in background tabs too. */
export function slicer(ms) { let t = performance.now(); return () => (performance.now() - t < ms ? undefined : new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { t = performance.now(); r(); }; c.port2.postMessage(0); })); }

export class Levels {
  /** show(stage) is called whenever the picture changes to another stage. */
  constructor({ renderer, services, tower, rig, tweens, veil, show, calm }) { Object.assign(this, { renderer, services, tower, rig, tweens, veil, show, calm }); this.cache = new Map(); this.stage = null; this.travelling = false; this.pads = new Map(); this.towerStage = { scene: tower.scene, building: tower, get sun() { return tower.sun; }, number: null }; }
  get number() { return this.stage?.number ?? null; }

  /** The furnished level, from the cache or built now in small slices. */
  load(n, slice = 10) {
    if (!this.cache.has(n)) this.cache.set(n, this.#build(n, slice).catch((e) => { this.cache.delete(n); throw e; })); const made = this.cache.get(n); this.cache.delete(n); this.cache.set(n, made); return made;
  }
  async #build(n, slice) {
    const scene = new THREE.Scene(), pause = slicer(slice); setupEnvironment(this.renderer, scene); const building = await new Building(scene, this.services, planOf(n)).assemble(pause); this.#extras(building); const batcher = await new Batcher().collect(scene, pause); scene.matrixWorldAutoUpdate = false;
    for (const [id, strokes] of this.pads.get(n) ?? []) { const pad = building.items.get(id)?.pad; if (pad) { pad.strokes = strokes.strokes; showOnPad(pad, strokes.drawing); } }
    const sun = scene.getObjectByName('daylight'), wash = scene.getObjectByName('ceiling-wash'); for (const l of [sun, wash]) { l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; } return { scene, building, batcher, sun, wash, number: n };
  }
  /** Whole-office views, and a close-up of the coffee machine where there is one. */
  #extras(b) {
    b.suites = {}; for (const t of b.level.tenants) { const own = Object.values(b.rooms).filter((r) => r.tenant === t.id); if (!own.length) continue; const box = { x0: Math.min(...own.map((r) => r.x0)), x1: Math.max(...own.map((r) => r.x1)), z0: Math.min(...own.map((r) => r.z0)), z1: Math.max(...own.map((r) => r.z1)) }; b.suites[t.id] = { id: t.id, name: t.name, ...box, walk: (own.find((r) => /reception|front|foyer/i.test(r.name)) ?? own[0]).walk, first: own[0].id }; }
    const m = b.machines[0]; if (m && !b.presets.coffee) { m.group.updateWorldMatrix(true, false); const p = m.group.getWorldPosition(new THREE.Vector3()), q = new THREE.Vector3(0, 0, 1).applyQuaternion(m.group.getWorldQuaternion(new THREE.Quaternion())); b.presets.coffee = { position: [p.x + q.x * 1.8, 1.6, p.z + q.z * 1.8], target: [p.x, 1.1, p.z], fov: 42 }; }
  }
  /** Frees the levels visited longest ago. */
  #trim() {
    for (const [n, made] of [...this.cache].slice(0, Math.max(0, this.cache.size - KEEP))) { if (n === this.number) continue; this.cache.delete(n); made.then((s) => {
      const notes = [...s.building.items.values()].filter((i) => i.pad?.strokes?.length).map((i) => [i.id, { strokes: i.pad.strokes, drawing: i.pad.drawing }]); if (notes.length) this.pads.set(n, notes);
      s.scene.traverse((o) => { if (o.isBatchedMesh) o.dispose(); o.geometry?.dispose(); for (const mat of [o.material].flat()) if (mat) { for (const k of ['map', 'emissiveMap']) if (mat[k] && !sharedTextures.has(mat[k])) mat[k].dispose(); mat.dispose(); } o.shadow?.map?.dispose(); });
    }); }
  }
  #swap(stage) { const old = this.stage; this.stage = stage; this.show(stage, old); this.#trim(); }
  async #ready(n) { const s = await this.load(n); s.scene.updateMatrixWorld(); await Promise.race([this.renderer.compileAsync(s.scene, this.rig.camera).catch(() => {}), wait(900)]); return s; }

  /* ---------- Ways to travel ---------- */

  async #journey(run) { if (this.travelling) return false; this.travelling = true; this.rig.scripted = true; try { await run(); } catch (e) { console.error(e); this.veil.note(null); await this.veil.open(); this.veil.say('That floor could not be opened. Try another one.'); return false; } finally { this.travelling = false; this.rig.scripted = false; this.rig.invalidate(); } return true; }
  /** Straight to a level's overview, or to one of its rooms or offices. */
  go(n, view = 'overview') {
    const { rig, tower } = this; if (n === this.number) { rig.goTo(view); return Promise.resolve(true); }
    return this.#journey(async () => {
      if (this.stage === this.towerStage && !this.calm.matches) {
        // The floors above lift away while the camera comes down, and the real floor takes the miniature's place.
        const made = this.#ready(n), plan = planOf(n), y = tower.slab(n); const pose = rig.levelPose(plan), up = new THREE.Vector3(0, y, 0); rig.fly({ position: pose.position.clone().add(up), target: pose.target.clone().add(up), fov: pose.fov }, 1.5); await Promise.all([tower.open(n), wait(1500)]); this.veil.note(`Opening ${levelTitle(n).toLowerCase()}…`); const stage = await made; this.veil.note(null);
        this.#swap(stage); rig.goTo('overview', 0); this.tweens.tick(1); if (view !== 'overview') rig.goTo(view);
      } else { await this.veil.close(levelTitle(n)); const stage = await this.#ready(n); this.#swap(stage); rig.mode = 'orbit'; rig.goTo('overview', 0); this.tweens.tick(1); if (view !== 'overview') rig.goTo(view); await this.veil.open(); }
    });
  }
  /** Back out to the whole building. */
  leave() {
    if (this.stage === this.towerStage) { this.rig.goTo('overview'); return Promise.resolve(true); } const { rig, tower } = this, n = this.number, walking = rig.mode !== 'orbit';
    return this.#journey(async () => {
      if (walking || n === null || this.calm.matches) { await this.veil.close('Bayview Tower'); this.#swap(this.towerStage); rig.mode = 'orbit'; rig.goTo('overview', 0); this.tweens.tick(1); await this.veil.open(); return; }
      const up = tower.slab(n), { position: p, quaternion: q } = rig.camera; this.#swap(this.towerStage); const opened = tower.open(n, 0); this.tweens.tick(1); await opened; p.y += up; rig.controls.target.y += up; rig.camera.quaternion.copy(q); rig.mode = 'orbit'; tower.close(1.3); rig.goTo('overview', 1.7);
    });
  }

  #at(x, z, yaw, pitch = -0.04) { const { rig } = this; rig.mode = 'walk'; rig.seat = null; rig.returnView = null; rig.nod = 0; rig.controls.enabled = false; rig.camera.fov = 62; rig.camera.updateProjectionMatrix(); rig.camera.position.set(x, EYE, z); rig.yaw = yaw; rig.pitch = pitch; rig.view = 'walk'; rig.roomId = rig.building.roomAt(x, z); rig.aim(); rig.onView?.(rig); }
  /** Walks the camera to a spot. y and the turn are optional. */
  #glide(to, time) { const { rig, tweens } = this, p = rig.camera.position, x0 = p.x, y0 = p.y, z0 = p.z, a0 = rig.yaw, b0 = rig.pitch, da = to.yaw === undefined ? 0 : Math.atan2(Math.sin(to.yaw - a0), Math.cos(to.yaw - a0)); return new Promise((done) => tweens.run('camera', time, (k) => { p.set(x0 + ((to.x ?? x0) - x0) * k, y0 + ((to.y ?? y0) - y0) * k, z0 + ((to.z ?? z0) - z0) * k); rig.yaw = a0 + da * k; rig.pitch = b0 + ((to.pitch ?? b0) - b0) * k; rig.aim(); }, done)); }

  /** Steps into a lift, rides it and steps out. */
  ride(n, lift) {
    if (n === this.number || this.stage === this.towerStage) return this.go(n); const { rig } = this;
    return this.#journey(async () => {
      const from = this.number, made = this.#ready(n), car = lift ?? this.stage.building.lifts.reduce((a, b) => (Math.abs(this.#liftX(b) - rig.camera.position.x) < Math.abs(this.#liftX(a) - rig.camera.position.x) ? b : a)), x = this.#liftX(car), near = rig.mode === 'walk' && Math.hypot(rig.camera.position.x - x, rig.camera.position.z - 4.9) < 5 && rig.camera.position.z > 3.3;
      if (near) await this.#glide({ x, z: 4.7, yaw: 0, pitch: -0.03 }, 1); else { await this.veil.close(''); this.#at(x, 4.7, 0); await this.veil.open(); }
      await new Promise((r) => car.set(true, 0.8, r)); await this.#glide({ x, z: 1.75, pitch: 0 }, 1.1); await Promise.all([this.#glide({ yaw: PI }, 0.9), new Promise((r) => setTimeout(() => car.set(false, 0.9, r), 250))]);
      // The display counts while the next floor is being set out behind the doors.
      const dir = Math.sign(n - from), steps = Math.abs(n - from), beat = Math.min(380, Math.max(70, 1800 / steps)); let here = from; for (let i = 0; i < steps - 1; i++) { await wait(beat); here += dir; car.show(levelLabel(here), dir); } const stage = await made; await wait(beat);
      const yaw = rig.yaw; this.#swap(stage); const arrive = stage.building.lifts.find((l) => l.id === car.id); this.#at(x, 1.75, yaw, 0); arrive.show(levelLabel(n)); car.show(levelLabel(from)); await wait(260);
      await new Promise((r) => arrive.set(true, 0.9, r)); await this.#glide({ x, z: 4.9 }, 1.2); arrive.set(false, 1.1); rig.roomId = rig.building.roomAt(x, 4.9); rig.onView?.(rig);
    });
  }
  #liftX(l) { return LIFTS.find((q) => q.id === l.id).x; }

  /** Through a fire door, up or down the protected stair, and out again. */
  stairs(no, n) {
    if (n < BOTTOM || n > TOP || n === this.number) return Promise.resolve(false); return this.#journey(async () => {
      const made = this.#ready(n); await this.veil.close(`Fire stair ${no}, ${n > this.number ? 'up' : 'down'} to ${levelTitle(n).toLowerCase()}`); const stage = await made; await wait(350); this.#swap(stage); if (no === 1) this.#at(STAIR.x, 4.3, PI); else this.#at(-5, -8.55, PI / 2); await this.veil.open();
    });
  }
  /** Up or down the open staircase inside an office, without a cut: both floors meet half way. */
  climb(n, ends, part) {
    const { rig } = this; if (rig.mode === 'orbit') return this.go(n); return this.#journey(async () => {
      const made = this.#ready(n), up = part === 'up', [a, b] = up ? [ends.foot, ends.head] : [ends.head, ends.foot], yaw = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], rise = (up ? 1 : -1) * STOREY, far = Math.hypot(rig.camera.position.x - a[0], rig.camera.position.z - a[1]) > 5;
      if (far) { await this.veil.close(''); this.#at(a[0], a[1], yaw); await this.veil.open(); } else await this.#glide({ x: a[0], z: a[1], yaw, pitch: up ? 0.12 : -0.3 }, 1); const stage = await made;
      await this.#glide({ x: mid[0], z: mid[1], y: EYE + rise / 2 }, 1.9); const { yaw: y1, pitch } = rig; this.#swap(stage); this.#at(mid[0], mid[1], y1, pitch); rig.camera.position.y = EYE - rise / 2; rig.aim(); await this.#glide({ x: b[0], z: b[1], y: EYE, pitch: -0.05 }, 1.9); rig.roomId = rig.building.roomAt(b[0], b[1]); rig.onView?.(rig);
    });
  }
}
