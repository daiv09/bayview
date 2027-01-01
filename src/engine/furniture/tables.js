// Desks and tables.
import * as THREE from 'three';
import { Assembly, box, contactShadow, cyl } from '../core/kit.js';
import { addPedestal } from './storage.js';

export const DESK = { width: 1.5, depth: 0.75, height: 0.74 };

/** Steel-framed oak desk. Its back edge sits on z = 0.02 and the user sits at +z. */
export function deskTemplate(m, w = DESK.width, d = DESK.depth) {
  const a = new Assembly('desk'), T = DESK.height, zc = d / 2 + 0.02;
  a.add(m.oak, box(w - 0.006, 0.032, d, { r: 0.006 }), [0, T - 0.016, zc]);
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.045);
    for (const z of [0.09, d - 0.05]) a.add(m.black, box(0.045, T - 0.032, 0.045), [x, (T - 0.032) / 2, z]);
    a.add(m.black, box(0.045, 0.04, d - 0.18), [x, T - 0.054, zc]);
  }
  a.add(m.black, box(w - 0.12, 0.04, 0.03), [0, T - 0.054, 0.09]).add(m.white, box(w - 0.14, 0.34, 0.016), [0, T - 0.24, 0.065]).add(m.black, cyl(0.03, 0.03, 0.004, 20), [-0.55, T + 0.001, 0.1]);
  return a.build();
}

/** Free-standing executive or team table, centred on its origin. Drawers face +z. */
export function addExecutiveDesk(ctx, parent, { id, name, note, facts, at: [x, z], turn = 0, w = 2.2, d = 0.95, drawers = true, panels = true }) {
  const { mats: m } = ctx, T = DESK.height, g = new THREE.Group(); g.name = `${id}-set`; g.position.set(x, 0, z); g.rotation.y = turn; parent.add(g);
  const a = new Assembly(id).add(m.oak, box(w, 0.045, d, { r: 0.008, seg: 2 }), [0, T - 0.0225, 0]);
  if (panels) { for (const s of [-1, 1]) a.add(m.oak, box(0.045, T - 0.045, d - 0.12, { grain: 'y' }), [s * (w / 2 - 0.06), (T - 0.045) / 2, 0]); a.add(m.oak, box(w - 0.16, 0.5, 0.025), [0, T - 0.3, -d / 2 + 0.14]); }
  else { for (const s of [-1, 1]) for (const k of [-1, 1]) a.add(m.black, box(0.055, T - 0.045, 0.055), [s * (w / 2 - 0.08), (T - 0.045) / 2, k * (d / 2 - 0.08)]); for (const k of [-1, 1]) a.add(m.black, box(w - 0.2, 0.05, 0.03), [0, T - 0.072, k * (d / 2 - 0.08)]); }
  const desk = a.build(); desk.add(contactShadow(w * 1.1, d * 1.35, 0.3)); g.add(desk); ctx.solid(desk);
  ctx.register(desk, { name, kind: 'Desk', note, facts: { ...facts, Size: `${w.toFixed(2)} × ${d.toFixed(2)} × 0.74 m` } });
  if (drawers) for (const s of [-1, 1]) addPedestal(ctx, g, { id: `${id}/drawers-${s < 0 ? 'left' : 'right'}`, facts: { ...facts, Side: s < 0 ? 'Left' : 'Right' }, at: [s * (w / 2 - 0.3), 0.08], oak: panels, h: 0.64, d: d * 0.6 });
  return g;
}

export function addTable(ctx, parent, { id, name, note, facts, at: [x, z], turn = 0, round = false, w = 1.1, d = 0.55, h = 0.42, shelf = false }) {
  const { mats: m } = ctx, a = new Assembly(id);
  if (round) a.add(m.oak, cyl(w / 2, w / 2 - 0.008, 0.032, 48), [0, h - 0.016, 0]).add(m.black, cyl(0.032, 0.032, h - 0.04, 20), [0, h / 2, 0]).add(m.black, cyl(w * 0.27, w * 0.29, 0.02, 36), [0, 0.01, 0]);
  else {
    a.add(m.oak, box(w, 0.035, d, { r: 0.008, seg: 2 }), [0, h - 0.0175, 0]);
    for (const s of [-1, 1]) for (const k of [-1, 1]) a.add(m.oak, box(0.045, h - 0.035, 0.045, { grain: 'y' }), [s * (w / 2 - 0.05), (h - 0.035) / 2, k * (d / 2 - 0.05)]);
    if (shelf) a.add(m.oak, box(w - 0.1, 0.02, d - 0.08), [0, h * 0.35, 0]);
  }
  const g = a.build(); g.name = id; g.position.set(x, 0, z); g.rotation.y = turn; g.add(contactShadow(w * 1.25, (round ? w : d) * 1.35, 0.35)); parent.add(g); ctx.solid(g);
  ctx.register(g, { name, kind: 'Table', note, facts });
  return g;
}

/** Curved reception desk: a working surface inside an arc, with a raised counter along its outer edge. */
export function addCurvedDesk(ctx, parent, { id, facts, at: [x, z], from, to, inner = 0.98, outer = 1.68 }) {
  const { mats: m } = ctx, g = new THREE.Group(); g.name = id; g.position.set(x, 0, z); parent.add(g);
  const ring = (r0, r1, h, pad = 0) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, from - pad, to + pad, false); s.absarc(0, 0, r0, to + pad, from - pad, true); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 40 }).rotateX(Math.PI / 2); };
  // The shape is drawn in x-y and laid flat, so an angle in the plan is atan2(z, x).
  const oakUV = (geo) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, Math.atan2(p.getZ(i), p.getX(i)) * 1.5 + p.getY(i) * 0.01, Math.hypot(p.getX(i), p.getZ(i)) + p.getY(i)); return geo; };
  const a = new Assembly(id)
    .add(m.oak, oakUV(ring(inner, outer, 0.035)), [0, DESK.height, 0])
    .add(m.oak, oakUV(ring(outer - 0.05, outer, 0.98)), [0, 1.03, 0])
    .add(m.oak, oakUV(ring(outer - 0.24, outer + 0.06, 0.035, 0.02)), [0, 1.065, 0])
    .add(m.black, ring(outer - 0.06, outer - 0.01, 0.06), [0, 0.06, 0]);
  for (const t of [from + 0.02, to - 0.02]) { const r = (inner + outer) / 2; a.add(m.oak, box(outer - inner, 0.7, 0.035, { grain: 'y' }), [Math.cos(t) * r, 0.355, Math.sin(t) * r], [0, -t, 0]); }
  const desk = a.build(); desk.name = id; g.add(desk);
  ctx.register(desk, { name: 'Reception desk', kind: 'Desk', note: 'Curved light-oak desk with a raised visitor counter.', facts });
  const n = 9; for (let i = 0; i < n; i++) { const t = from + ((to - from) * (i + 0.5)) / n, r = (inner + outer) / 2; ctx.solidAt(g, [Math.cos(t) * r, Math.sin(t) * r], 0.34); }
  return g;
}
