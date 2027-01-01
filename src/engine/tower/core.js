// The parts of the building core: lifts, fire stairs, washrooms, signs, and the open stairs inside multi-floor offices.
import * as THREE from 'three';
import { Assembly, box, cyl } from '../core/kit.js';
import { face, textTexture } from '../furniture/dividers.js';
import { addProp } from '../furniture/prop.js';
import { FLIGHT, STOREY } from './dims.js';

const { PI } = Math, FONT = 'Figtree, system-ui, sans-serif';
const block = (w, d, h, slot, { z = 0, y = 0, x = 0 } = {}) => [x, z, 0, w, d, h, y, slot];
export const levelLabel = (n) => (n === 0 ? 'G' : n < 0 ? `B${-n}` : String(n));

/** Green running-figure sign. */
function exitTexture() {
  return textTexture(512, 192, (g) => {
    g.fillStyle = '#0f7a45'; g.fillRect(0, 0, 512, 192); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round';
    g.beginPath(); g.arc(112, 44, 17, 0, 7); g.fill(); g.lineWidth = 20; g.beginPath(); g.moveTo(104, 72); g.lineTo(92, 112); g.lineTo(120, 134); g.lineTo(112, 168); g.stroke(); g.beginPath(); g.moveTo(92, 112); g.lineTo(70, 142); g.lineTo(38, 142); g.stroke(); g.lineWidth = 13; g.beginPath(); g.moveTo(104, 76); g.lineTo(136, 92); g.lineTo(156, 78); g.stroke(); g.beginPath(); g.moveTo(100, 76); g.lineTo(70, 84); g.lineTo(60, 106); g.stroke();
    g.lineWidth = 7; g.strokeRect(176, 24, 62, 146); g.font = `600 66px ${FONT}`; g.textBaseline = 'middle'; g.fillText('Fire exit', 262, 99);
  });
}
let exitMap = null;
export function addExitSign(ctx, parent, { id, at, turn = 0, w = 0.72, label }) {
  const g = new Assembly(id).add(ctx.mats.exitGreen, box(w, w * 0.375, 0.03, { r: 0.004 }), [0, 0, 0]).build({ cast: false }), f = face(w - 0.02, w * 0.375 - 0.02, (exitMap ??= exitTexture()), 'exit-sign', true); f.position.z = 0.0165; g.add(f); const b = f.clone(); b.rotation.y = PI; b.position.z = -0.0165; g.add(b);
  g.name = id; g.position.set(...at); g.rotation.y = turn; parent.add(g); ctx.mount(null, g); ctx.register(g, { name: 'Fire exit sign', kind: 'Safety', note: 'Lit day and night, on its own battery.', facts: { Location: label ?? 'Above the fire door' }, front: [0, 1] });
}

/** Lift at a wall line: cabin behind (toward -z), sliding doors in the opening, call panel and floor display in front. */
function addLift(ctx, g, o) {
  const { mats: m, building } = ctx, level = building.level, c = document.createElement('canvas'); c.width = 160; c.height = 80; const pen = c.getContext('2d'), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const show = (text, arrow = 0) => { pen.fillStyle = '#0b0c0e'; pen.fillRect(0, 0, 160, 80); pen.fillStyle = '#ffb45c'; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.font = `600 56px ${FONT}`; pen.fillText(text, 96, 43); if (arrow) { pen.beginPath(); pen.moveTo(16, 40 + arrow * 14); pen.lineTo(48, 40 + arrow * 14); pen.lineTo(32, 40 - arrow * 14); pen.fill(); } map.needsUpdate = true; ctx.invalidate(); };
  show(levelLabel(level.number)); const readout = (x, y, z, turn) => { const s = face(0.3, 0.15, map, 'lift-display', true); s.position.set(x, y, z); s.rotation.y = turn; s.userData.moves = true; return s; };
  const cabin = new Assembly(`${o.id}/cabin`).add(m.silver, box(2.12, 2.3, 0.03, { r: 0 }), [0, 1.15, -2.26]).add(m.mirror, box(1.7, 1.15, 0.01, { r: 0 }), [0, 1.5, -2.24]).add(m.chrome, cyl(0.016, 0.016, 1.8, 10), [0, 0.92, -2.19], [0, 0, PI / 2]);
  for (const s of [-1, 1]) cabin.add(m.silver, box(0.03, 2.3, 2.2, { r: 0 }), [s * 1.045, 1.15, -1.19]).add(m.woodWall, box(0.008, 1.1, 1.8, { r: 0 }), [s * 1.027, 1.45, -1.25]).add(m.silver, box(0.53, 2.3, 0.03, { r: 0 }), [s * 0.79, 1.15, -0.13]);
  cabin.add(m.silver, box(1.06, 0.2, 0.03, { r: 0 }), [0, 2.2, -0.13]); const shell = cabin.build({ cast: false }); shell.name = `${o.id}/cabin`; g.add(shell);
  const lid = new Assembly(`${o.id}/lid`).add(m.ceiling, box(2.12, 0.03, 2.2, { r: 0 }), [0, 2.32, -1.19]).add(m.glow, box(1.5, 0.006, 0.08, { r: 0 }), [0, 2.302, -0.7]).add(m.glow, box(1.5, 0.006, 0.08, { r: 0 }), [0, 2.302, -1.7]).build({ cast: false }); g.add(lid); ctx.above(lid);
  ctx.register(shell, { name: o.title, kind: 'Lift', note: 'Thirteen-person cabin serving the car park to floor 24.', facts: { Location: 'Lift lobby' }, front: [0, 1], actions: [{ id: 'ride', label: () => 'Choose a floor', run: () => ctx.app.chooseFloor(record) }] });
  for (const [x, hx, hz, z] of [[-1.05, 0.03, 1.1, -1.19], [1.05, 0.03, 1.1, -1.19], [0, 1.06, 0.03, -2.27], [-0.79, 0.27, 0.04, -0.13], [0.79, 0.27, 0.04, -0.13]]) ctx.solidBox(g, [x, z], [hx, hz]);

  const pad = new Assembly(`${o.id}/panel`).add(m.chrome, box(0.26, 0.74, 0.016, { r: 0.006 }), [0, 1.28, 0]); for (let i = 0; i < 26; i++) pad.add(i % 7 === 3 ? m.glow : m.white, cyl(0.02, 0.02, 0.008, 14), [-0.075 + (i % 3) * 0.075, 1.0 + Math.floor(i / 3) * 0.058, 0.01], [PI / 2, 0, 0]);
  const panel = pad.build({ cast: false }); panel.name = `${o.id}/panel`; panel.position.set(0.76, 0, -0.155); panel.rotation.y = PI; panel.add(readout(0, 1.58, 0.0105, 0)); g.add(panel);
  ctx.register(panel, { name: 'Lift buttons', kind: 'Lift', note: 'One button per floor, from the car park to the top.', facts: { Location: o.title }, front: [0, 1], actions: [{ id: 'ride', label: () => 'Choose a floor', run: () => ctx.app.chooseFloor(record) }] });

  const doors = new THREE.Group(); doors.name = `${o.id}/doors`; doors.userData.moves = true; g.add(doors); const leaves = [-1, 1].map((s) => { const l = new Assembly(`${o.id}/leaf`).add(m.silver, box(0.5, 2.1, 0.035, { r: 0.002 }), [0, 1.05, 0]).add(m.chrome, box(0.44, 2.0, 0.004, { r: 0 }), [0, 1.05, 0.0185]).build(); l.position.set(s * 0.25, 0, 0.03); doors.add(l); return l; });
  const block1 = (on) => ctx.setBlock(doors, on, [0.5, 0.12]), key = `lift:${doors.uuid}`; ctx.later(() => block1(true));
  const record = { id: o.lift, name: o.title, group: g, open: false, show,
    set(open, time = 0.9, done) { record.open = open; const from = leaves[1].position.x - 0.25, to = open ? 0.5 : 0; block1(true); const put = (k) => { const x = 0.25 + from + (to - from) * k; leaves[0].position.x = -x; leaves[1].position.x = x; ctx.shadows(); }; ctx.tweens.run(key, time, put, () => { block1(!open); ctx.changed(doors); done?.(); }); } };
  building.lifts.push(record);
  ctx.register(doors, { name: `${o.title} doors`, kind: 'Lift', note: 'Brushed steel doors. Open them and step in, or go straight to a floor.', facts: { Location: 'Lift lobby' }, front: [0, 1], status: () => (record.open ? 'Open' : `Closed, at ${level.name.toLowerCase()}`), actions: [{ id: 'ride', label: () => 'Choose a floor', run: () => ctx.app.chooseFloor(record) }, { id: 'open', label: () => (record.open ? 'Close doors' : 'Call the lift'), run: () => record.set(!record.open) }] });

  const call = new Assembly(`${o.id}/call`).add(m.chrome, box(0.1, 0.2, 0.012, { r: 0.004 }), [0, 1.1, 0]).add(m.glow, cyl(0.018, 0.018, 0.006, 14), [0, 1.14, 0.008], [PI / 2, 0, 0]).add(m.white, cyl(0.018, 0.018, 0.006, 14), [0, 1.07, 0.008], [PI / 2, 0, 0]).build({ cast: false }); call.name = `${o.id}/call`; call.position.set(-0.68, 0, 0.097); g.add(call); ctx.mount(null, call);
  const over = new Assembly(`${o.id}/indicator`).add(m.black, box(0.36, 0.2, 0.03, { r: 0.004 }), [0, 2.32, 0]).build({ cast: false }); over.add(readout(0, 2.32, 0.017, 0)); over.position.z = 0.105; over.name = `${o.id}/indicator`; g.add(over); ctx.mount(null, over);
  ctx.register(call, { name: 'Lift call button', kind: 'Lift', note: 'Calls the lift to this floor.', facts: { Location: o.title }, front: [0, 1], instant: true, status: () => (record.open ? 'Lift is here' : 'Ready'), actions: [{ id: 'call', label: () => 'Call the lift', run: () => record.set(true) }] });
}

/** Enclosed stair with half landings. Origin: inner south end; the flight climbs north on the west side and falls on the east. */
function addFireStair(ctx, g, o) {
  const { mats: m } = ctx, a = new Assembly(`${o.id}/flights`), rise = STOREY / 20, run = 0.26;
  for (let i = 0; i < 10; i++) { const z = -1.45 - run * (i + 0.5); if (o.up) a.add(m.concreteWall, box(1.22, rise, run + 0.02, { r: 0 }), [-0.69, rise * (i + 0.5), z]).add(m.mustard, box(1.22, 0.004, 0.035, { r: 0 }), [-0.69, rise * (i + 1) + 0.002, z + run / 2 - 0.02]); if (o.down) a.add(m.concreteWall, box(1.2, rise, run + 0.02, { r: 0 }), [0.68, -rise * (i + 0.5) - 0.01, z]).add(m.mustard, box(1.2, 0.004, 0.035, { r: 0 }), [0.68, -rise * i - 0.006, z + run / 2 - 0.02]); }
  if (o.up) a.add(m.concreteWall, box(2.62, 0.14, 1.24, { r: 0 }), [0, rise * 10 - 0.07, -4.67]); if (o.down) { a.add(m.concreteDark, box(2.62, 0.14, 1.24, { r: 0 }), [0, -rise * 10 - 0.07, -4.67]); for (const s of [0.03, 1.33]) a.add(m.concreteDark, box(0.03, 3.2, 3.9, { r: 0 }), [s, -1.72, -3.35]); a.add(m.concreteDark, box(2.6, 1.7, 0.03, { r: 0 }), [0, -0.95, -5.27]); }
  const rail = (x, y0, y1, z0, z1) => { const len = Math.hypot(y1 - y0, z1 - z0); a.add(m.black, cyl(0.02, 0.02, len, 8), [x, (y0 + y1) / 2, (z0 + z1) / 2], [Math.atan2(z1 - z0, y1 - y0), 0, 0]); }; if (o.up) rail(-0.06, 0.95, 0.95 + rise * 10, -1.4, -4.05); if (o.down) { rail(0.1, 0.95, 0.95 - rise * 10, -1.4, -4.05); a.add(m.black, box(0.03, 0.95, 0.03, { r: 0 }), [0.02, 0.48, -1.42]); }
  const flights = a.build(); flights.name = `${o.id}/flights`; g.add(flights); ctx.solidRect(flights, 2.64, 3.85, [0, -3.38]);
  const go = (to, label) => ({ id: label, label: () => label, run: () => ctx.app.takeStairs(o.no, to) }), n = ctx.building.level.number;
  ctx.register(flights, { name: `Fire stair ${o.no}`, kind: 'Safety', note: 'Protected concrete stair, clear from the top floor to the street.', facts: { Width: '1.20 m', Serves: 'Every floor' }, actions: [...(n > 0 ? [go(0, 'Evacuate to ground')] : []), ...(o.up && n < 24 ? [go(n + 1, 'Go up one floor')] : []), ...(o.down ? [go(n - 1, 'Go down one floor')] : [])] });
  if (o.no === 1) addExitSign(ctx, g, { id: `${o.id}/sign`, at: [0, 2.34, 0.2], label: 'Lift lobby, stair 1' }); else addExitSign(ctx, g, { id: `${o.id}/sign`, at: [-1.52, 2.34, -0.85], turn: -PI / 2, label: 'West wing, stair 2' });
}

/** Cubicles along the back, basins on one side. Origin: middle of the entrance wall, front into the room. */
function addWashroom(ctx, g, o) {
  const label = { Location: o.label };
  const q = new THREE.Group(); q.position.z = 3.56; q.rotation.y = PI; g.add(q);
  addProp(ctx, q, { id: `${o.id}/cubicles`, name: 'Washroom cubicles', kind: 'Washroom', note: 'Four cubicles, one of them accessible.', facts: label, key: 'cubicles' }, (a, m) => {
    for (let i = 0; i <= 4; i++) a.add(m.sage, box(0.03, 1.85, 1.45, { r: 0 }), [-2.42 + i * 1.21, 1.0, 0.73]);
    for (let i = 0; i < 4; i++) { const x = -1.815 + i * 1.21; a.add(m.sage, box(0.28, 1.85, 0.03, { r: 0 }), [x - 0.46, 1.0, 1.45]).add(m.sage, box(0.28, 1.85, 0.03, { r: 0 }), [x + 0.46, 1.0, 1.45]).add(m.sage, box(0.62, 1.8, 0.025, { r: 0 }), [x - 0.06, 1.0, 1.2], [0, 1.0, 0]); a.add(m.gloss, box(0.38, 0.36, 0.17, { r: 0.03, seg: 2 }), [x, 0.62, 0.12]).add(m.gloss, cyl(0.18, 0.12, 0.38, 20).scale(1, 1, 1.25), [x, 0.2, 0.42]).add(m.white, cyl(0.19, 0.19, 0.03, 20).scale(1, 1, 1.25), [x, 0.41, 0.42]); }
  }); ctx.solidRect(q, 4.9, 1.5, [0, 0.75]);
  const b = new THREE.Group(); b.position.set(-2.44, 0, 1.15); b.rotation.y = PI / 2; g.add(b);
  addProp(ctx, b, { id: `${o.id}/basins`, name: 'Wash basins', kind: 'Washroom', note: 'Two basins under a long mirror.', facts: label, size: [1.5, 0.5], back: true, key: 'basins' }, (a, m) => { a.add(m.terrazzo, box(1.5, 0.08, 0.5, { r: 0.006 }), [0, 0.84, 0.25]).add(m.oak, box(1.44, 0.3, 0.44, { r: 0 }), [0, 0.65, 0.23]).add(m.mirror, box(1.5, 0.8, 0.012, { r: 0 }), [0, 1.42, 0.01]); for (const s of [-0.38, 0.38]) a.add(m.gloss, cyl(0.19, 0.14, 0.1, 26), [s, 0.92, 0.26]).add(m.grey, cyl(0.16, 0.16, 0.004, 26), [s, 0.968, 0.26]).add(m.chrome, cyl(0.012, 0.012, 0.2, 10), [s, 0.98, 0.07]).add(m.chrome, box(0.02, 0.016, 0.13, { r: 0 }), [s, 1.075, 0.12]); });
  const d = new THREE.Group(); d.position.set(2.44, 0, 1.0); d.rotation.y = -PI / 2; g.add(d); addProp(ctx, d, { id: `${o.id}/dryer`, name: 'Hand dryer', kind: 'Washroom', note: 'Warm-air dryer.', facts: label, key: 'dryer' }, (a, m) => a.add(m.chrome, box(0.28, 0.42, 0.18, { r: 0.03, seg: 2 }), [0, 1.15, 0.1]).add(m.steel, box(0.3, 0.9, 0.02, { r: 0 }), [0, 0.5, 0.01]));
}
function addRiser(ctx, g, o) {
  addProp(ctx, g, { id: o.id, name: 'Service riser', kind: 'Structure', note: 'Water, drainage, power and data, running the height of the tower.', facts: {}, cast: false }, (a, m) => { for (const [x, z, r, c] of [[-1.9, -1, 0.11, 'chrome'], [-1.55, -1, 0.11, 'chrome'], [-1.15, -1.05, 0.07, 'fireRed'], [-0.85, -1.05, 0.07, 'fireRed'], [-0.4, -1.1, 0.05, 'sky'], [-0.22, -1.1, 0.05, 'sky'], [1.2, -0.9, 0.22, 'silver'], [1.75, -0.9, 0.22, 'silver']]) a.add(m[c], cyl(r, r, 2.85, 16), [x, 1.43, z]); a.add(m.silver, box(1.5, 2.85, 0.5, { r: 0 }), [1.2, 1.43, 1.1]).add(m.black, box(0.5, 2.85, 0.12, { r: 0 }), [-1.6, 1.43, 1.35]).add(m.grey, box(0.9, 1.5, 0.3, { r: 0.01 }), [-0.4, 0.9, 1.25]); });
}

/** Big floor number with who is on it. */
function addFloorSign(ctx, g, o) {
  const { level } = ctx.building, map = textTexture(768, 640, (x) => {
    x.fillStyle = '#1f2a3a'; x.fillRect(0, 0, 768, 640); x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.font = `600 250px ${FONT}`; x.fillText(levelLabel(level.number), 48, 250); x.fillStyle = '#9fb3c8'; x.font = `500 42px ${FONT}`; x.fillText(level.number ? (level.number > 0 ? 'Floor' : 'Car park') : 'Ground', 52, 322); x.fillRect(52, 356, 664, 3);
    const names = level.tenants.map((t) => t.name); x.fillStyle = '#fff'; names.slice(0, 3).forEach((n, i) => { let s = 54; x.font = `600 ${s}px ${FONT}`; while (x.measureText(n).width > 664) x.font = `600 ${--s}px ${FONT}`; x.fillText(n, 52, 428 + i * 76); });
  });
  const q = new Assembly(o.id).add(ctx.mats.black, box(0.92, 0.77, 0.02, { r: 0.003 }), [0, 1.45, 0]).build({ cast: false }), f = face(0.9, 0.75, map, 'floor-sign'); f.position.set(0, 1.45, 0.0115); q.add(f); q.name = o.id; g.add(q); ctx.mount(null, q);
  ctx.register(q, { name: 'Floor sign', kind: 'Sign', note: level.tenants.map((t) => t.name).join(', ') || level.name, facts: { Location: 'Between the lifts' }, front: [0, 1], actions: [{ id: 'directory', label: () => 'Open the directory', run: () => ctx.app.openDirectory() }] });
}
/** Evacuation drawing made from the level's own walls. */
function addEvacuation(ctx, g, o) {
  const { level } = ctx.building, B = level.bounds, map = textTexture(900, 680, (x) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, 900, 680); x.fillStyle = '#0f7a45'; x.fillRect(0, 0, 900, 74); x.fillStyle = '#fff'; x.font = `600 38px ${FONT}`; x.fillText(`Evacuation plan, ${level.name.toLowerCase()}`, 28, 50);
    const k = Math.min(840 / (B.x1 - B.x0 + 1), 520 / (B.z1 - B.z0 + 1)), X = (v) => 450 + (v - (B.x0 + B.x1) / 2) * k, Z = (v) => 360 + (v - (B.z0 + B.z1) / 2) * k; x.lineCap = 'butt';
    for (const r of ['stair-1', 'stair-2']) { const q = level.rooms[r]; if (!q) continue; x.fillStyle = '#9ad7b6'; x.fillRect(X(q.x0), Z(q.z0), (q.x1 - q.x0) * k, (q.z1 - q.z0) * k); }
    for (const w of level.walls) { x.strokeStyle = w.glass ? '#7d9fb5' : '#26292d'; x.lineWidth = w.outer ? 7 : w.glass ? 2 : 4; const along = Math.abs(w.a[0] - w.b[0]) > Math.abs(w.a[1] - w.b[1]) ? 0 : 1, lo = Math.min(w.a[along], w.b[along]), hi = Math.max(w.a[along], w.b[along]); let p = lo; for (const d of [...w.doors].sort((a, b) => a.from - b.from).concat({ from: hi, to: hi })) { x.beginPath(); x.moveTo(...(along ? [X(w.a[0]), Z(p)] : [X(p), Z(w.a[1])])); x.lineTo(...(along ? [X(w.a[0]), Z(d.from)] : [X(d.from), Z(w.a[1])])); x.stroke(); p = d.to; } }
    x.strokeStyle = '#0f7a45'; x.lineWidth = 7; x.setLineDash([16, 9]); for (const pts of [[[-9, 9], [-2.3, 7], [-2.3, 3.6]], [[9, 9], [-1.9, 6.2], [-1.9, 3.6]], [[-9, -4], [-9, -8.55], [-4.2, -8.55]]]) { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(X(a), Z(b)) : x.moveTo(X(a), Z(b)))); x.stroke(); } x.setLineDash([]);
    x.fillStyle = '#d23a2e'; x.beginPath(); x.arc(X(-1.28), Z(3.7), 11, 0, 7); x.fill(); x.font = `500 24px ${FONT}`; x.fillText('You are here', 30, 656); x.fillStyle = '#0f7a45'; x.fillText('Two protected stairs. Do not use the lifts.', 210, 656);
  });
  const q = new Assembly(o.id).add(ctx.mats.silver, box(0.62, 0.47, 0.014, { r: 0.003 }), [0, 1.45, 0]).build({ cast: false }), f = face(0.6, 0.453, map, 'evacuation-plan'); f.position.set(0, 1.45, 0.0085); q.add(f); q.name = o.id; g.add(q); ctx.mount(null, q);
  ctx.register(q, { name: 'Evacuation plan', kind: 'Safety', note: 'Drawn from this floor’s real walls, with both escape stairs in green.', facts: { Location: 'Beside the lifts' }, front: [0, 1] });
}

/** Open stair inside an office. Origin: its foot; climbs toward -z. part 'up' is the flight, 'down' the opening above it. */
function addFeatureStair(ctx, g, o) {
  const { mats: m } = ctx, { run, steps, width: w } = FLIGHT, a = new Assembly(`${o.id}/flight`), y0 = o.part === 'down' ? -STOREY : 0, rise = STOREY / steps, tread = run / steps, tilt = Math.atan2(STOREY, run), len = Math.hypot(STOREY, run);
  const low = new Assembly(`${o.id}/lower`), down = o.part === 'down';
  for (let i = 0; i < steps - 1; i++) (down && i < 9 ? low : a).add(m.oak, box(w - 0.06, 0.045, tread + 0.03, { r: 0.004 }), [0, y0 + rise * (i + 1) - 0.0225, -tread * (i + 0.5)]);
  for (const s of [-1, 1]) { (down ? low : a).add(m.black, box(0.03, 0.22, len, { r: 0 }), [s * (w / 2 - 0.015), y0 + STOREY / 2 - 0.1, -run / 2], [tilt, 0, 0]).add(m.tint, box(0.012, 0.8, len - 0.5, { r: 0 }), [s * (w / 2 - 0.015), y0 + STOREY / 2 + 0.55, -run / 2], [tilt, 0, 0]).add(m.oak, box(0.045, 0.045, len - 0.45, { r: 0.006 }), [s * (w / 2 - 0.015), y0 + STOREY / 2 + 1.0, -run / 2], [tilt, 0, 0]); }
  if (down) { low.add(m[o.floor ?? 'plankOak'], box(16, 0.02, 15, { r: 0 }), [0, -STOREY - 0.01, -6.4]).add(m.wall, box(16, STOREY - 0.15, 0.04, { r: 0 }), [0, -STOREY / 2 - 0.06, 1.04]).add(m.wall, box(16, STOREY - 0.15, 0.04, { r: 0 }), [0, -STOREY / 2 - 0.06, -13.8]); for (const s of [-1, 1]) low.add(m.wall, box(0.04, STOREY - 0.15, 15, { r: 0 }), [s * 8, -STOREY / 2 - 0.06, -6.4]); for (const s of [-1, 1]) a.add(m.tint, box(0.014, 0.95, run + 0.1, { r: 0 }), [s * (w / 2 + 0.05), 0.48, -run / 2]).add(m.oak, box(0.05, 0.04, run + 0.16, { r: 0.006 }), [s * (w / 2 + 0.05), 0.97, -run / 2]); a.add(m.tint, box(w + 0.1, 0.95, 0.014, { r: 0 }), [0, 0.48, 0.05]).add(m.oak, box(w + 0.16, 0.04, 0.05, { r: 0.006 }), [0, 0.97, 0.05]); }
  if (down) { // From above, only the top half of the well is drawn: the rest would show past the edge of the slab.
    const l = low.build(); g.add(l); ctx.above(l); const well = new Assembly(`${o.id}/well`).add(m.bezel, box(w, 0.01, run * 0.86, { r: 0 }), [0, -STOREY * 0.48, -run * 0.56]).build({ cast: false }); g.add(well); ctx.above(well, false);
  }
  const q = a.build(); q.name = `${o.id}/flight`; g.add(q); ctx.solidRect(q, w + 0.12, run - 0.1, [0, -run / 2 + 0.05]);
  const ends = {}; ctx.later(() => { q.updateWorldMatrix(true, false); for (const [k, z] of [['foot', 0.6], ['head', -run - 0.55]]) { const v = q.localToWorld(new THREE.Vector3(0, 0, z)); ends[k] = [v.x, v.z]; } });
  ctx.register(q, { name: o.part === 'down' ? 'Open stair, down' : 'Open stair, up', kind: 'Structure', note: 'Oak treads between glass, linking this office’s floors without a trip to the lifts.', facts: { Leads: `to floor ${o.to}` }, actions: [{ id: 'climb', label: () => (o.part === 'down' ? `Go down to floor ${o.to}` : `Go up to floor ${o.to}`), run: () => ctx.app.climb(o.to, ends, o.part) }] });
}

const extinguisher = (a, m) => { for (const [x, c] of [[-0.12, 'black'], [0.1, 'mustard']]) a.add(m.fireRed, cyl(0.075, 0.075, 0.42, 20), [x, 0.33, 0.1]).add(m.fireRed, new THREE.SphereGeometry(0.075, 18, 8, 0, 2 * PI, 0, PI / 2), [x, 0.54, 0.1]).add(m[c], box(0.1, 0.1, 0.155, { r: 0 }), [x, 0.42, 0.1]).add(m.black, cyl(0.02, 0.02, 0.08, 10), [x, 0.64, 0.1]).add(m.black, cyl(0.009, 0.009, 0.3, 8), [x + 0.07, 0.48, 0.13], [0.15, 0, -0.15]); a.add(m.fireRed, box(0.34, 0.2, 0.008, { r: 0 }), [0, 1.2, 0.005]); };
export const CORE_PIECES = {
  lift: { build: addLift, foot: () => null, mass: () => [block(2.1, 2.2, 2.6, 'silver', { z: -1.2 })] },
  firestair: { build: addFireStair, foot: () => null, mass: () => [block(2.6, 1.2, 1.7, 'white', { z: -4.6 }), block(1.2, 2.6, 0.9, 'white', { x: -0.68, z: -2.7 })] },
  washroom: { build: addWashroom, foot: () => null, mass: () => [block(4.8, 1.45, 1.8, 'sage', { z: 2.8 })] },
  riser: { build: addRiser, foot: () => null, mass: () => [block(4, 2.8, 2.4, 'dark')] },
  extinguisher: { build: (ctx, g, o) => addProp(ctx, g, { id: o.id, name: 'Fire extinguishers', kind: 'Safety', note: 'Foam and carbon dioxide, checked every year.', facts: { Location: o.label }, size: [0.4, 0.24], back: true, key: 'extinguisher' }, extinguisher), foot: () => [-0.2, 0.2, 0, 0.25], mass: () => [block(0.3, 0.15, 0.6, 'red', { z: 0.1 })] },
  exitsign: { build: (ctx, g, o) => addExitSign(ctx, g, { id: o.id, at: [0, o.y ?? 2.34, 0.02], w: o.w, label: o.label }), foot: () => null, mass: () => [] },
  floorsign: { build: addFloorSign, foot: () => null, mass: () => [] },
  evacuation: { build: addEvacuation, foot: () => null, mass: () => [] },
  openstair: { build: addFeatureStair, foot: () => [-0.72, 0.72, -FLIGHT.run - 0.1, 0.15], mass: (o) => (o.part === 'down' ? [block(1.4, FLIGHT.run, 0.95, 'water', { z: -FLIGHT.run / 2 })] : Array.from({ length: 6 }, (_, i) => block(1.24, FLIGHT.run / 6, 0.12, 'oak', { z: -((i + 0.5) * FLIGHT.run) / 6, y: (STOREY * (i + 0.6)) / 6 }))) },
};
