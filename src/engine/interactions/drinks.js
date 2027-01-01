// Brewing, carrying and drinking. A cup is a real object: it moves from the tray to the spout to your hand
// to whichever table you put it down on, and its level follows what you have drunk.
import * as THREE from 'three';
import { DRINKS } from '../furniture/deskItems.js';

const HAND = { at: new THREE.Vector3(0.185, -0.195, -0.42), turn: -0.5 }, calm = matchMedia('(prefers-reduced-motion: reduce)');

/** A dozen soft sprites that rise, widen and fade. */
class Steam {
  constructor() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const map = new THREE.CanvasTexture(c); this.group = new THREE.Group(); this.group.userData.decor = true; this.t = 0;
    this.puffs = Array.from({ length: 12 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0 })); s.raycast = () => {}; s.userData.decor = true; s.userData.phase = i / 12; s.userData.seed = i * 2.4; this.group.add(s); return s; });
  }
  update(dt, strength) {
    this.t += dt;
    for (const s of this.puffs) { const k = (this.t * 0.42 + s.userData.phase) % 1, a = s.userData.seed; s.position.set(Math.sin(a + k * 3.4) * 0.011 + Math.cos(a) * 0.014, k * 0.15, Math.cos(a * 1.7 + k * 2.6) * 0.01 + Math.sin(a) * 0.012); s.scale.setScalar(0.022 + k * 0.05); s.material.opacity = Math.sin(k * Math.PI) * 0.3 * strength; }
  }
}

export class Drinks {
  constructor({ scene, rig, tweens, building, picker, hud, shadows, invalidate, select }) {
    Object.assign(this, { rig, tweens, building, picker, hud, shadows, invalidate, select }); this.held = null; this.busy = false; this.steams = []; this.sway = 0;
    this.#stage(scene);
  }
  #stage(scene) { this.loose = new THREE.Group(); this.loose.name = 'loose-cups'; this.loose.userData.loose = true; scene?.add(this.loose, this.rig.camera); }
  /** Moves to another level. A cup in the hand comes along. */
  setLevel(scene, building, from) {
    const item = this.held; this.list = null; this.tweens.cancel('hand'); this.tweens.cancel('brew'); for (const s of this.steams) s?.group.removeFromParent(); this.building = building; this.#stage(scene); if (!item) return; this.busy = false; this.rig.sipping = false;
    from?.batcher?.release(item.group); item.room = null; for (const k of ['Location', 'Station', 'Office']) delete item.facts[k]; item.facts.Room = 'In your hand'; item.id = `carried/${item.group.name}`; building.adopt?.(item);
  }
  #machineOf(item) { return this.building.machines?.find((m) => m.onTray === item); }
  #refresh(item) { this.hud.refresh(item, false); for (const m of this.building.machines ?? []) this.hud.refresh(m.item, false); this.hud.showHand(this.held); this.invalidate(); }
  #free(item) { const m = this.#machineOf(item); if (m) m.onTray = null; }

  /* ---------- Machine ---------- */

  brew(machine, drink) {
    if (machine.busy) { this.hud.say('The machine is already making a drink.'); return; }
    let item = machine.onTray;
    if (item && item.cup.level > 0.01) { this.hud.say('Take the full cup off the tray first.'); return; }
    item ??= (this.held && machine.cups.includes(this.held) && this.held.cup.level < 0.01 ? this.held : null) ?? machine.cups.find((c) => c !== this.held && c.cup.level < 0.01 && c.group.parent === machine.group) ?? machine.cups.find((c) => c !== this.held && c.cup.level < 0.01) ?? machine.cups.find((c) => c !== this.held);
    const d = DRINKS[drink], cup = item.cup, g = item.group, { tweens } = this;
    if (item === this.held) { this.held = null; this.hud.showHand(null); }
    machine.busy = `Making ${d.label.toLowerCase()}`; machine.panel.show(d.label); machine.onTray = item; cup.setLevel(0);
    machine.group.attach(g); const from = g.position.clone(), q0 = g.quaternion.clone(), q1 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.35), near = from.distanceTo(machine.spot) < 0.01;
    this.hud.refresh(machine.item);
    tweens.run('brew', near ? 0.2 : 1, (k) => { g.position.lerpVectors(from, machine.spot, k); g.position.y += Math.sin(k * Math.PI) * 0.06; g.position.z += Math.sin(k * Math.PI) * 0.1; g.quaternion.slerpQuaternions(q0, q1, k); this.shadows(); }, () => {
      cup.fill(drink, 0); machine.streamMat.color.set(d.colour); machine.streamMat.opacity = drink === 'water' ? 0.6 : 0.94;
      cup.heat = 45;
      tweens.run('brew', d.pour, (_, t) => {
        // Stream starts at the spout, falls, holds while the cup fills, then thins out.
        const flow = Math.min(1, t / 0.07), end = Math.max(0, (t - 0.93) / 0.07), fill = THREE.MathUtils.clamp((t - 0.07) / 0.86, 0, 1); cup.setLevel(d.fill * fill);
        const surface = machine.spot.y + cup.liquid.position.y, length = (machine.spout - surface) * flow * (1 - end * 0.999), width = (1 + Math.sin(t * 90) * 0.1) * (1 - end * 0.7);
        machine.streams.forEach((s) => { s.visible = length > 0.002; s.position.y = machine.spout - (machine.spout - surface) * end; s.scale.set(width, Math.max(0.001, length), width); });
        machine.panel.show(d.label, fill); this.invalidate();
      }, () => { machine.streams.forEach((s) => { s.visible = false; }); machine.busy = null; machine.panel.show('Enjoy', 1); this.hud.refresh(machine.item); this.hud.refresh(item, false); this.hud.say(`${d.label} is ready. Take the cup.`); });
    });
  }

  /* ---------- Hand ---------- */

  pickUp(item) {
    const { rig } = this; if (this.busy || this.#machineOf(item)?.busy) { this.hud.say('Wait for the cup to fill.'); return; }
    if (this.held === item) return;
    if (this.held) { const old = this.held, spot = item.group.getWorldPosition(new THREE.Vector3()); this.#set(old, spot); }
    if (rig.mode === 'orbit') this.#stepUpTo(item);
    this.#free(item); const g = item.group, cam = rig.camera; this.held = item; this.busy = true; cam.updateMatrixWorld(true); cam.attach(g);
    const p0 = g.position.clone(), q0 = g.quaternion.clone(), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, HAND.turn, 0));
    this.tweens.run('hand', rig.tweens.has('camera') ? 1.3 : 0.7, (k) => { g.position.lerpVectors(p0, HAND.at, k); g.quaternion.slerpQuaternions(q0, q1, k); this.shadows(); }, () => { this.busy = false; this.#refresh(item); });
    this.#refresh(item); this.hud.say(`${item.cup.describe()}. Press Space to drink, X to put it down.`);
  }
  /** From the model view, walk to within reach of the cup first. */
  #stepUpTo(item) {
    const c = item.group.getWorldPosition(new THREE.Vector3()), b = this.building, room = b.rooms[item.room] ?? b.rooms[b.home]; let best = null, least = Infinity;
    for (const r of [0.6, 0.8, 1, 1.3, 1.7]) for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; if (x < room.x0 || x > room.x1 || z < room.z0 || z > room.z1) continue; const cost = r + 0.1 * Math.abs(a - 1.57); if (cost < least && b.isFree(x, z, 0.25)) { least = cost; best = new THREE.Vector3(x, 1.62, z); } }
    this.rig.walkFrom(best ?? new THREE.Vector3(room.walk.from[0], 1.62, room.walk.from[1]), c, 1.2);
  }

  drink() {
    const item = this.held; if (!item || this.busy) return; const { cup, group: g } = item, { rig } = this;
    if (!rig.firstPerson) return;
    if (cup.level < 0.01) { this.hud.say('The cup is empty. Refill it at a coffee machine.'); return; }
    this.busy = true; rig.sipping = true; const full = DRINKS[cup.drink].fill, l0 = cup.level, l1 = Math.max(0, l0 - full / 5) < 0.02 ? 0 : l0 - full / 5, mouth = new THREE.Vector3(0.012, -0.085, -0.185), tiltMax = 0.75 + (1 - l1 / full) * 0.45;
    const ease = (x) => { const t = THREE.MathUtils.clamp(x, 0, 1); return t * t * (3 - 2 * t); };
    this.tweens.run('hand', 2.1, (_, t) => {
      const lift = ease(t / 0.3) - ease((t - 0.74) / 0.26), tip = ease((t - 0.2) / 0.22) - ease((t - 0.68) / 0.2), sip = ease((t - 0.36) / 0.32);
      g.position.lerpVectors(HAND.at, mouth, lift); g.position.y += Math.sin(THREE.MathUtils.clamp((t - 0.38) / 0.3, 0, 1) * Math.PI * 4) * 0.0022;
      g.rotation.set(tip * tiltMax, HAND.turn * (1 - lift * 0.5), 0, 'YXZ'); cup.liquid.rotation.x = -tip * tiltMax * 0.42; cup.setLevel(l0 + (l1 - l0) * sip);
      rig.nod = tip * 0.11; rig.aim();
    }, () => { rig.sipping = false; rig.nod = 0; rig.aim(); cup.liquid.rotation.x = 0; this.busy = false; this.#refresh(item); this.hud.say(cup.level < 0.01 ? 'You finished it.' : cup.describe()); });
  }

  putDown() {
    const item = this.held; if (!item || this.busy) return;
    // Look for a level surface in front of you, starting at the view centre and sweeping down.
    const flat = (it, h) => it !== item && h.point.y > 0.3 && h.point.y < 1.35 && !it.cup && h.face.normal.clone().transformDirection(h.object.matrixWorld).y > 0.9, wrong = (it, h) => flat(it, h);
    let spot = null; for (const y of [0, -0.15, -0.3, -0.45, -0.6, -0.75, -0.9, 0.15]) { const h = this.picker.hit(0, y, 2.1, wrong); if (h) { spot = h.point; break; } }
    if (!spot) { this.hud.say('Face a table or counter to put the cup down.'); return; }
    this.busy = true; const g = item.group; this.loose.attach(g); const p0 = g.position.clone(), q0 = g.quaternion.clone(), q1 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), this.rig.yaw + 0.4);
    this.held = null; this.tweens.run('hand', 0.75, (k) => { g.position.lerpVectors(p0, spot, k); g.position.y += Math.sin(k * Math.PI) * 0.05; g.quaternion.slerpQuaternions(q0, q1, k); this.shadows(); }, () => { this.busy = false; this.#settle(item); this.#refresh(item); });
    this.#refresh(item); this.hud.say('Cup put down.');
  }
  #set(item, at) { this.loose.attach(item.group); item.group.position.copy(at); item.group.quaternion.identity(); this.held = null; this.#settle(item); }
  #settle(item) { const v = item.group.position, id = this.building.roomAt(v.x, v.z), r = this.building.rooms[id]; item.room = id; item.facts.Room = r?.name ?? 'Central hallway'; if (r?.office) item.facts.Office = r.office; else delete item.facts.Office; delete item.facts.Location; delete item.facts.Station; delete item.facts.Faces; }

  /** Steam and hand sway. Returns true while something is visibly moving. */
  update(dt) {
    const { rig } = this; let moving = false;
    if (this.held) {
      const g = this.held.group; g.visible = rig.firstPerson;
      if (rig.mode === 'walk' && !this.busy) { const v = rig.velocity.length(); this.sway += dt * v * 5.2; const k = Math.min(1, v / 1.9) * (calm.matches ? 0 : 1); g.position.set(HAND.at.x + Math.sin(this.sway) * 0.004 * k, HAND.at.y + Math.abs(Math.cos(this.sway)) * 0.006 * k, HAND.at.z); }
    }
    const hot = []; for (const it of this.cups()) { const c = it.cup; if (c.heat > 0 && c.level > 0.01) { c.heat -= dt; hot.push(it); } }
    hot.sort((a, b) => b.cup.heat - a.cup.heat);
    for (let i = 0; i < 2; i++) {
      const it = calm.matches ? null : hot[i]; if (!it && !this.steams[i]) continue; const s = (this.steams[i] ??= new Steam());
      if (!it) { s.group.removeFromParent(); continue; }
      if (s.group.parent !== it.group) { it.group.add(s.group); } s.group.position.y = 0.03 + it.cup.liquid.position.y;
      const near = it.group.getWorldPosition(new THREE.Vector3()).distanceTo(rig.camera.position) < 7; s.group.visible = near; if (near) { s.update(dt, Math.min(1, it.cup.heat / 12)); moving = true; }
    }
    return moving;
  }
  cups() { return (this.list ??= [...this.building.items.values()].filter((i) => i.cup)); }
}
