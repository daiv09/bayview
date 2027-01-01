import { listen } from '../listen.js';
// Hover, click and centre-of-view picking. Walls block the view unless they are cut away.
import * as THREE from 'three';
import { SOURCE_LAYER } from '../core/batcher.js';

const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };

export class Picker {
  constructor({ canvas, camera, building, onHover, onPick }) {
    Object.assign(this, { canvas, camera, building, onHover }); this.ray = new THREE.Raycaster(); this.ray.layers.enable(SOURCE_LAYER); this.pointer = null; this.hovered = null; this.dirty = false; this.last = 0;
    let down = null;
    listen(canvas, 'pointermove', (e) => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) down.moved = true; if (e.pointerType === 'mouse') { this.pointer = { x: e.clientX, y: e.clientY }; this.dirty = true; this.pressed = e.buttons !== 0; } });
    listen(canvas, 'pointerleave', () => { this.pointer = null; this.dirty = true; });
    listen(canvas, 'pointerdown', (e) => { down = e.isPrimary ? { x: e.clientX, y: e.clientY, moved: e.button !== 0 } : null; });
    listen(canvas, 'pointerup', (e) => { if (down && !down.moved && e.isPrimary) onPick(this.at(e.clientX, e.clientY)); down = null; });
  }
  /** Looks at another building from now on. */
  reset(building) { this.building = building; this.hovered = null; this.dirty = true; }
  at(x, y) { const r = this.canvas.getBoundingClientRect(); return this.cast(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2); }
  /** First visible hit whose test passes; a solid wall ends the search. */
  hit(nx, ny, far = Infinity, accept = () => true) {
    this.camera.updateMatrixWorld(); this.ray.setFromCamera(new THREE.Vector2(nx, ny), this.camera); this.ray.far = far; this.ray.camera = this.camera;
    for (const h of this.ray.intersectObjects(this.building.roots(), true)) {
      if (!h.object.isMesh || h.object.userData.decor || !shown(h.object)) continue;
      if (h.object.userData.blocks) { if (h.object.material.opacity > 0.5) return null; continue; }
      let o = h.object; while (o && !o.userData.item) o = o.parent;
      if (o && accept(o.userData.item, h)) return { item: o.userData.item, ...h };
    }
    return null;
  }
  cast(nx = 0, ny = 0, far) { return this.hit(nx, ny, far)?.item ?? null; }
  /** Called once per frame; true when the hovered object changed. */
  update(now, moved) {
    if (!(this.dirty || moved) || (!this.pointer && !this.hovered) || now - this.last < (moved ? 120 : 30)) return false;
    this.dirty = false; this.last = now;
    const next = this.pointer && !this.pressed ? this.at(this.pointer.x, this.pointer.y) : null; this.onHover(next, this.pointer);
    if (next === this.hovered) return false; this.hovered = next; return true;
  }
}
