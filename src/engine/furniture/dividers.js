// Things that shape a room without a wall, and things that hang on one.
import * as THREE from 'three';
import { Assembly, box, cyl, rng } from '../core/kit.js';
import { SCREEN_MODES, screenMode, screenTexture } from '../core/materials.js';
import { openable, switchableScreen } from '../interactions/openable.js';
import { arcPlate } from './clusters.js';
import { addProp } from './prop.js';
import { addSoft } from './lounge.js';

const { PI } = Math, font = (w, s) => `${w} ${s}px Figtree, system-ui, sans-serif`;
export function textTexture(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export const face = (w, h, map, name, basic = false) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ name, map, toneMapped: false }) : new THREE.MeshStandardMaterial({ name, map, roughness: 0.85 }));

/** Open shelving seen from both sides, filled with books, boxes and plants. */
export function addShelves(ctx, g, o) {
  const w = o.w ?? 2, h = o.h ?? 1.5, r = rng((o.seed ?? 1) + 7), tiers = Math.round(h / 0.38), bays = Math.max(1, Math.round(w / 0.8)), bw = w / bays;
  addProp(ctx, g, { id: o.id, name: h > 1.7 ? 'Library shelves' : 'Open shelving', kind: 'Storage', note: 'Open on both sides, so it divides the room and lets light through.', facts: { Location: o.label }, size: [w, 0.34] }, (a, m) => {
    for (let i = 0; i <= bays; i++) a.add(o.steel ? m.black : m.oak, box(o.steel ? 0.022 : 0.03, h, 0.34, { r: 0, grain: 'y' }), [-w / 2 + i * bw, h / 2, 0]); for (let k = 0; k <= tiers; k++) a.add(m.oak, box(w, 0.024, 0.34, { r: 0 }), [0, 0.05 + (k * (h - 0.062)) / tiers, 0]);
    const cs = [m.navy, m.terracotta, m.cream, m.teal, m.mustard, m.charcoal, m.white, m.burgundy], step = (h - 0.062) / tiers;
    for (let i = 0; i < bays; i++) for (let k = 0; k < tiers; k++) { const x0 = -w / 2 + i * bw + 0.04, y = 0.062 + k * step, q = r(); if (q < 0.16) continue; if (q < 0.3) { a.add(cs[(r() * 8) | 0], box(bw * 0.55, step * 0.6, 0.27, { r: 0 }), [x0 + bw * 0.45, y + step * 0.3, 0]); continue; } let x = x0; const end = x0 + (bw - 0.08) * (0.5 + r() * 0.5); while (x < end - 0.04) { const t = 0.025 + r() * 0.035, bh = step * (0.55 + r() * 0.33); a.add(cs[(r() * 8) | 0], box(t, bh, 0.22, { r: 0 }), [x + t / 2, y + bh / 2, 0]); x += t + 0.002; } }
  });
}
/** Bank of lockers; the first door in each bay opens. Origin at the back. */
export function addLockers(ctx, g, o) {
  const { mats: m } = ctx, n = Math.round((o.w ?? 2.4) / 0.4), w = n * 0.4, facts = { Location: o.label }, pale = o.front ? m[o.front] : m.white;
  addProp(ctx, g, { id: o.id, name: 'Lockers', kind: 'Storage', note: 'Personal lockers, three high.', facts, size: [w, 0.45], back: true }, (a) => { a.add(pale, box(w, 1.72, 0.42, { r: 0 }), [0, 0.92, 0.21]).add(m.black, box(w - 0.04, 0.06, 0.4, { r: 0 }), [0, 0.03, 0.2]).add(m.oak, box(w, 0.03, 0.45, { r: 0 }), [0, 1.795, 0.215]); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) if (i % 3 || k !== 1) { const x = -w / 2 + 0.2 + i * 0.4, y = 0.35 + k * 0.57; a.add((i + k) % 5 === 0 ? m.accent : pale, box(0.39, 0.555, 0.018, { r: 0.003 }), [x, y, 0.43]).add(m.black, cyl(0.014, 0.014, 0.012, 10), [x + 0.14, y, 0.445], [PI / 2, 0, 0]); } });
  for (let i = 0; i < n; i += 3) { const d = new Assembly(`${o.id}/door-${i / 3 + 1}`).add(m.accent, box(0.39, 0.555, 0.018, { r: 0.003 }), [0.2, 0, 0.009]).add(m.black, cyl(0.014, 0.014, 0.012, 10), [0.34, 0, 0.024], [PI / 2, 0, 0]).build(); d.name = `${o.id}/door-${i / 3 + 1}`; d.position.set(-w / 2 + i * 0.4, 0.92, 0.422); g.add(d); ctx.register(d, { name: 'Locker door', kind: 'Cupboard door', note: 'Swings on its own hinge.', facts, instant: true, front: [0, 1], ...openable(ctx, d, { prop: 'rotation', axis: 'y', open: -1.7, duration: 0.6 }) }); }
}
/** Curved free-standing screen. sweep in radians; opens toward +z. */
export function addCurve(ctx, g, o) {
  const r = o.r ?? 1.6, sweep = o.sweep ?? 2.6, h = o.h ?? 1.45, { mats: m } = ctx, a0 = -PI / 2 - sweep / 2;
  addProp(ctx, g, { id: o.id, name: 'Curved screen', kind: 'Divider', note: 'Tall upholstered screen bent into an arc.', facts: { Location: o.label } }, (a) => a.add(o.colour ? m[o.colour] : m.accent, arcPlate(r - 0.05, r + 0.05, a0, a0 + sweep, h, 30), [0, h + 0.04, 0]).add(m.chrome, arcPlate(r - 0.03, r + 0.03, a0, a0 + sweep, 0.04, 30), [0, 0.04, 0]));
  const n = Math.ceil((sweep * r) / 0.6); for (let i = 0; i < n; i++) { const t = a0 + ((i + 0.5) * sweep) / n; ctx.solidAt(g, [Math.cos(t) * r, Math.sin(t) * r], 0.16); }
}
/** Row of vertical timber slats, floor to ceiling. */
export function addSlats(ctx, g, o) {
  const w = o.w ?? 2.4; addProp(ctx, g, { id: o.id, name: 'Slatted screen', kind: 'Divider', note: 'Upright timber fins that filter the view.', facts: { Location: o.label }, size: [w, 0.12] }, (a, m) => { const n = Math.round(w / 0.14); for (let i = 0; i < n; i++) a.add(m.oak, box(0.035, o.h ?? 2.1, 0.11, { r: 0, grain: 'y' }), [-w / 2 + (i + 0.5) * (w / n), (o.h ?? 2.1) / 2, 0]); a.add(m.black, box(w, 0.03, 0.12, { r: 0 }), [0, 0.015, 0]); });
}
/** One-person phone booths in a row, with a stool and shelf in each. Origin at the back. */
export function addPhones(ctx, g, o) {
  const n = o.n ?? 2, { mats: m } = ctx, shell = o.colour ? m[o.colour] : m.accent;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 1.12, q = new THREE.Group(), id = `${o.id}/booth-${i + 1}`; q.position.set(x, 0, 0); g.add(q);
    addProp(ctx, q, { id, name: 'Phone booth', kind: 'Equipment', note: 'Felt-lined box for one call at a time.', facts: { Location: o.label }, size: undefined, key: `phone:${o.colour}` }, (a) => { a.add(shell, box(1.08, 2.12, 0.07, { r: 0.01 }), [0, 1.08, 0.04]); for (const s of [-1, 1]) a.add(shell, box(0.07, 2.12, 1.06, { r: 0.01 }), [s * 0.505, 1.08, 0.55]); a.add(m.charcoal, box(0.96, 0.03, 1.02, { r: 0 }), [0, 0.02, 0.55]).add(m.oak, box(0.94, 0.03, 0.3, { r: 0 }), [0, 1.0, 0.23]).add(m.glow, box(0.5, 0.01, 0.05, { r: 0 }), [0, 2.08, 0.12]); });
    for (const [px, pz, sx, sz] of [[0, 0.04, 0.55, 0.05], [-0.505, 0.55, 0.04, 0.54], [0.505, 0.55, 0.04, 0.54]]) ctx.solidBox(q, [px, pz], [sx, sz]);
    addSoft(ctx, q, { id: `${id}/stool`, style: 'stool', at: [0, 0.6], facts: { Location: o.label } });
    const d = new Assembly(`${id}/door`).add(m.black, box(0.93, 0.05, 0.035, { r: 0 }), [0.475, 0.06, 0]).add(m.black, box(0.93, 0.05, 0.035, { r: 0 }), [0.475, 2.06, 0]).add(m.black, box(0.04, 2.0, 0.035, { r: 0 }), [0.03, 1.06, 0]).add(m.black, box(0.04, 2.0, 0.035, { r: 0 }), [0.92, 1.06, 0]).add(m.tint, box(0.86, 1.95, 0.008, { r: 0 }), [0.475, 1.06, 0]).add(m.chrome, cyl(0.01, 0.01, 0.3, 8), [0.87, 1.05, 0.04]).build(); d.name = `${id}/door`; d.position.set(-0.47, 0, 1.06); q.add(d);
    const swing = openable(ctx, d, { prop: 'rotation', axis: 'y', open: -1.5, duration: 0.8, solid: 'always' }); ctx.register(d, { name: 'Booth door', kind: 'Door', note: 'Glazed door with a soft seal.', facts: { Location: o.label }, instant: true, ...swing }); if (i % 2 === 0) swing.set(true);
  }
}
export function addColumn(ctx, g, o) { addProp(ctx, g, { id: o.id, name: 'Column', kind: 'Structure', note: 'Part of the tower frame.', facts: {}, size: [0.5, 0.5] }, (a, m) => a.add(o.round ? m.wall : m.concreteWall, o.round ? cyl(0.25, 0.25, 1.9, 28) : box(0.48, 1.9, 0.48, { r: 0.01 }), [0, 0.95, 0])); }
export function addPendants(ctx, g, o) { const n = o.n ?? 3, gap = o.gap ?? 0.9; addProp(ctx, g, { id: o.id, name: 'Pendant lights', kind: 'Lighting', note: 'Spun metal shades on long flexes.', facts: { Location: o.label } }, (a, m) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * gap; a.add(m.black, cyl(0.004, 0.004, 0.95, 5), [x, 2.42, 0]).add(m.accent, cyl(0.035, 0.17, 0.17, 24, true), [x, 1.88, 0]).add(m.white, cyl(0.033, 0.166, 0.166, 24, true).scale(-1, 1, 1), [x, 1.878, 0]).add(m.glow, new THREE.SphereGeometry(0.045, 12, 8), [x, 1.84, 0]); } }); }

/* ---------- On the wall: origin is the floor under it, front +z ---------- */

export function addTv(ctx, g, o) {
  const w = o.w ?? 1.5, h = w * 0.5625, y = o.y ?? 1.32, { mats: m } = ctx, q = new Assembly(o.id).add(m.black, box(w + 0.03, h + 0.03, 0.05, { r: 0.006 }), [0, y, 0.03]).build({ cast: false }), s = face(w, h, null, 'screen', true); s.name = 'screen'; s.position.set(0, y, 0.0565); q.add(s); q.name = o.id; g.add(q); ctx.mount(null, q);
  const d = switchableScreen(ctx, s, SCREEN_MODES, screenTexture, screenMode(o.show ?? 'Dashboard')); ctx.register(q, { name: 'Wall display', kind: 'Equipment', note: 'Large screen for sharing work.', facts: { Location: o.label, Size: `${w.toFixed(1)} m wide` }, front: [0, 1], status: d.status, actions: d.actions });
}
/** Tenant name on the wall. */
export function addSign(ctx, g, o) {
  const w = o.w ?? 2.2, h = o.h ?? 0.7, t = ctx.tenant ?? { name: o.text, mark: 'A' }, map = textTexture(1024, Math.round((1024 * h) / w), (x, cw, ch) => { const { back = '#26364d', ink = '#ffffff', hue = '#8db8c9' } = o.brand ?? t.brand ?? {}; x.fillStyle = back; x.fillRect(0, 0, cw, ch); drawMark(x, t.mark, ch * 0.5, ch * 0.5, ch * 0.27, hue); x.fillStyle = ink; x.textBaseline = 'middle'; let s = ch * 0.36; const label = o.text ?? t.name; x.font = font(600, s); const room = cw - ch * 1.1; const len = x.measureText(label).width; if (len > room) x.font = font(600, (s *= room / len)); x.fillText(label, ch * 0.95, ch * 0.53); });
  const q = new Assembly(o.id).add(ctx.mats.black, box(w, h, 0.03, { r: 0.004 }), [0, o.y ?? 1.42, 0.02]).build({ cast: false }), p = face(w - 0.02, h - 0.02, map, 'sign'); p.position.set(0, o.y ?? 1.42, 0.0365); q.add(p); q.name = o.id; g.add(q); ctx.mount(null, q); ctx.register(q, { name: 'Company sign', kind: 'Sign', note: t.line ?? '', facts: { Location: o.label }, front: [0, 1] });
}
/** Simple geometric marks, one per tenant. */
export function drawMark(x, mark, cx, cy, r, colour) {
  x.fillStyle = x.strokeStyle = colour; x.lineWidth = r * 0.26; x.lineCap = 'round'; x.beginPath();
  ({ ring: () => { x.arc(cx, cy, r * 0.8, 0, 7); x.stroke(); }, half: () => { x.arc(cx, cy, r, 0, PI); x.fill(); x.beginPath(); x.arc(cx, cy - r * 0.15, r * 0.55, PI, 0); x.fill(); }, peak: () => { x.moveTo(cx - r, cy + r * 0.8); x.lineTo(cx, cy - r * 0.9); x.lineTo(cx + r, cy + r * 0.8); x.fill(); }, bars: () => { [0.9, 1.7, 1.25].forEach((h, i) => x.fillRect(cx - r + i * r * 0.72, cy + r - h * r, r * 0.5, h * r)); }, wave: () => { for (const k of [-0.5, 0.1, 0.7]) { x.beginPath(); x.moveTo(cx - r, cy + k * r); x.bezierCurveTo(cx - r * 0.3, cy + (k - 0.7) * r, cx + r * 0.3, cy + (k + 0.7) * r, cx + r, cy + k * r); x.stroke(); } }, grid: () => { for (const a of [-0.55, 0.55]) for (const b of [-0.55, 0.55]) x.fillRect(cx + a * r - r * 0.4, cy + b * r - r * 0.4, r * 0.8, r * 0.8); }, leaf: () => { x.moveTo(cx - r * 0.8, cy + r * 0.8); x.quadraticCurveTo(cx - r, cy - r, cx + r * 0.9, cy - r * 0.9); x.quadraticCurveTo(cx + r, cy + r, cx - r * 0.8, cy + r * 0.8); x.fill(); }, hex: () => { for (let i = 0; i < 6; i++) x.lineTo(cx + Math.cos(i * PI / 3) * r, cy + Math.sin(i * PI / 3) * r); x.closePath(); x.fill(); }, cross: () => { x.moveTo(cx - r * 0.7, cy - r * 0.7); x.lineTo(cx + r * 0.7, cy + r * 0.7); x.moveTo(cx + r * 0.7, cy - r * 0.7); x.lineTo(cx - r * 0.7, cy + r * 0.7); x.stroke(); }, dot: () => { x.arc(cx - r * 0.3, cy, r * 0.65, 0, 7); x.fill(); x.beginPath(); x.arc(cx + r * 0.72, cy - r * 0.4, r * 0.28, 0, 7); x.fill(); } }[mark] ?? (() => { x.arc(cx, cy, r, 0, 7); x.fill(); }))();
}
/** Pinned swatches, sketches and photographs. */
export function addMoodboard(ctx, g, o) {
  const w = o.w ?? 2.2, r = rng(o.seed ?? 4); addProp(ctx, g, { id: o.id, name: 'Pinboard', kind: 'Wall board', note: 'Swatches, sketches and photographs, pinned as the work changes.', facts: { Location: o.label }, wall: true }, (a, m) => { a.add(o.felt ? m[o.felt] : m.sand, box(w, 1.05, 0.025, { r: 0.003 }), [0, 1.3, 0.013]); const cs = [m.paper, m.accent, m.paper, m.terracotta, m.sky, m.paper, m.mustard, m.charcoal]; for (let i = 0; i < w * 9; i++) { const pw = 0.1 + r() * 0.16, ph = 0.1 + r() * 0.14; a.add(cs[(r() * 8) | 0], box(pw, ph, 0.003, { r: 0 }), [(r() - 0.5) * (w - 0.3), 1.3 + (r() - 0.5) * 0.76, 0.028 + i * 0.0005], [0, 0, (r() - 0.5) * 0.14]); } });
}
/** Three or four clocks with city names. */
export function addClocks(ctx, g, o) {
  const cities = o.cities ?? ['London', 'New York', 'Tokyo']; addProp(ctx, g, { id: o.id, name: 'World clocks', kind: 'Wall art', note: cities.join(', ') + '.', facts: { Location: o.label }, wall: true }, (a, m) => cities.forEach((_, i) => { const x = (i - (cities.length - 1) / 2) * 0.5, h = 1.1 + i * 1.7, t = 0.4 + i * 1.1; a.add(m.black, cyl(0.17, 0.17, 0.03, 32), [x, 1.55, 0.016], [PI / 2, 0, 0]).add(m.paper, cyl(0.155, 0.155, 0.004, 32), [x, 1.55, 0.033], [PI / 2, 0, 0]).add(m.black, box(0.012, 0.085, 0.003, { r: 0 }), [x + Math.sin(h) * 0.036, 1.55 + Math.cos(h) * 0.036, 0.037], [0, 0, -h]).add(m.black, box(0.008, 0.13, 0.003, { r: 0 }), [x + Math.sin(t) * 0.056, 1.55 + Math.cos(t) * 0.056, 0.04], [0, 0, -t]); }));
}
/** Sheet of glass or white laminate on wheels, with a real-looking scribble. */
export function addMobileBoard(ctx, g, o) {
  const { mats: m } = ctx, q = new THREE.Group(); q.name = o.id; g.add(q); q.add(new Assembly(o.id).add(m.aluminium, box(1.6, 1.0, 0.025, { r: 0.004 }), [0, 1.35, 0]).add(m.black, box(0.04, 1.8, 0.04, { r: 0 }), [-0.83, 0.95, 0]).add(m.black, box(0.04, 1.8, 0.04, { r: 0 }), [0.83, 0.95, 0]).add(m.black, box(0.05, 0.05, 0.56, { r: 0 }), [-0.83, 0.07, 0]).add(m.black, box(0.05, 0.05, 0.56, { r: 0 }), [0.83, 0.07, 0]).build());
  const map = textTexture(640, 400, (x) => { const r = rng(o.seed ?? 2); x.fillStyle = '#fdfdfc'; x.fillRect(0, 0, 640, 400); x.lineWidth = 4; ['#2f6ea8', '#26364d', '#a9593c'].forEach((c, k) => { x.strokeStyle = c; x.strokeRect(50 + k * 195, 50, 140, 84); x.beginPath(); x.moveTo(190 + k * 195, 92); if (k < 2) x.lineTo(240 + k * 195, 92); x.stroke(); for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(54 + k * 195, 190 + i * 40); x.lineTo(110 + k * 195 + r() * 70, 188 + i * 40); x.stroke(); } }); });
  for (const s of [1, -1]) { const f = face(1.55, 0.95, map, 'whiteboard'); f.position.set(0, 1.35, s * 0.014); if (s < 0) f.rotation.y = PI; q.add(f); } ctx.solidRect(q, 1.75, 0.4); ctx.register(q, { name: 'Mobile whiteboard', kind: 'Wall board', note: 'Double-sided board on a wheeled frame.', facts: { Location: o.label }, front: [0, 1] });
}
