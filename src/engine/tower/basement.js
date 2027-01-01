// Basement car park, 52 × 34 m: 57 marked bays, charging points, accessible bays, motorcycles and bicycles.
import * as THREE from 'three';
import { rng } from '../core/kit.js';
import { addCore, emptyLevel, Plan } from './plate.js';
import { CORE } from './dims.js';

const B = { x0: -26, x1: 26, z0: -17, z1: 17 }, { PI } = Math, FONT = 'Figtree, system-ui, sans-serif';
const COLOURS = ['silver', 'black', 'white', 'navy', 'burgundy', 'charcoal', 'sky', 'bottle', 'terracotta', 'cream', 'cobalt', 'mustard', 'red', 'stone'];
const MIX = ['hatch', 'saloon', 'suv', 'estate', 'hatch', 'saloon', 'suv', 'micro', 'sports', 'estate', 'pickup', 'hatch'];

/** All bays as data: centre, width, which way the nose points, what it is for. */
function bays() {
  const out = [], row = (x0, n, z, dir, kind, w = 2.5) => { for (let i = 0; i < n; i++) out.push({ x: x0 + (i + 0.5) * w, z, dir, kind, w, d: 5 }); };
  row(-25, 8, -14.5, 'S', 'staff'); row(5, 8, -14.5, 'S', 'staff');
  row(-20.4, 6, -3, 'N', 'staff'); row(5.4, 6, -3, 'N', 'staff'); row(-20.4, 6, 2, 'S', 'ev'); row(5.4, 6, 2, 'S', 'visitor');
  row(-25, 6, 14.5, 'N', 'visitor'); row(-9.9, 5, 14.5, 'N', 'access', 3.6); row(8.5, 4, 14.5, 'N', 'visitor'); row(18.9, 2, 14.5, 'N', 'van', 3.2);
  out.forEach((b, i) => { b.no = i + 1; }); return out;
}
/** Every line, number and arrow on the floor, painted on one sheet. */
function markings(list) {
  const k = 60, c = document.createElement('canvas'); c.width = (B.x1 - B.x0) * k; c.height = (B.z1 - B.z0) * k; const g = c.getContext('2d'), r = rng(31); g.fillStyle = '#85888a'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 160; i++) { const x = r() * c.width, y = r() * c.height, q = 60 + r() * 260, gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, r() < 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - q, y - q, q * 2, q * 2); }
  g.translate(-B.x0 * k, -B.z0 * k); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; const fill = { ev: 'rgba(58,150,98,.55)', access: 'rgba(44,98,176,.6)', visitor: null, van: 'rgba(217,166,43,.28)' };
  for (const b of list) {
    const x0 = b.x - b.w / 2, z0 = b.z - b.d / 2; if (fill[b.kind]) { g.fillStyle = fill[b.kind]; g.fillRect(x0 + 0.06, z0, b.w - 0.12, b.d); } g.strokeStyle = '#f4f4f0'; g.lineWidth = 0.1; const back = b.dir === 'S' ? z0 : z0 + b.d, mouth = b.dir === 'S' ? z0 + b.d : z0; g.beginPath(); g.moveTo(x0, mouth); g.lineTo(x0, back); g.lineTo(x0 + b.w, back); g.lineTo(x0 + b.w, mouth); g.stroke();
    g.save(); g.translate(b.x, mouth + (b.dir === 'S' ? 0.45 : -0.45)); g.fillStyle = '#f4f4f0'; g.font = `600 0.52px ${FONT}`; g.fillText(b.no, 0, 0); g.restore(); if (b.label) { g.save(); g.translate(b.x, b.z); g.font = `600 0.26px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(b.label, 0, b.dir === 'S' ? 1.55 : -1.55); g.restore(); }
    if (b.kind === 'access') { g.strokeStyle = '#fff'; g.lineWidth = 0.13; g.beginPath(); g.arc(b.x - 0.04, b.z + 0.2, 0.52, 0.5, 4.2); g.stroke(); g.beginPath(); g.moveTo(b.x - 0.06, b.z - 0.62); g.lineTo(b.x, b.z + 0.1); g.lineTo(b.x + 0.5, b.z + 0.1); g.lineTo(b.x + 0.72, b.z + 0.66); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x - 0.08, b.z - 0.9, 0.16, 0, 7); g.fill(); g.lineWidth = 0.07; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(x0 + b.w - 0.95, z0 + 0.1 + i * 0.52); g.lineTo(x0 + b.w - 0.08, z0 + 0.6 + i * 0.52); g.stroke(); } }
  }
  const arrow = (x, z, a) => { g.save(); g.translate(x, z); g.rotate(a); g.fillStyle = '#f4f4f0'; g.beginPath(); g.moveTo(-1.1, -0.1); g.lineTo(0.3, -0.1); g.lineTo(0.3, -0.4); g.lineTo(1.1, 0); g.lineTo(0.3, 0.4); g.lineTo(0.3, 0.1); g.lineTo(-1.1, 0.1); g.fill(); g.restore(); };
  for (const x of [-18, -11, 11, 18]) arrow(x, -8.6, 0); for (const x of [-20, -12, 12, 19]) arrow(x, 8.6, PI); arrow(-23.3, -1.5, -PI / 2); arrow(23.3, -2.4, PI / 2); arrow(23.2, 7.2, 0); arrow(23.2, 10.2, PI);
  g.fillStyle = '#f4f4f0'; for (let i = 0; i < 8; i++) g.fillRect(-2.9 + i * 0.75, 5.7, 0.42, 5.9); // zebra from the lifts to the accessible bays
  g.strokeStyle = '#d9a62b'; g.lineWidth = 0.12; g.strokeRect(-4.1, 5.45, 8.2, 0.02); g.fillStyle = 'rgba(217,166,43,.5)'; g.fillRect(-25.9, 4.6, 5.2, 0.1); return c;
}

/** tenants: names used for reserved bays. */
export function basement(tenants) {
  const L = emptyLevel(-1, { id: 'B1', name: 'Basement car park', bounds: B, slab: 'asphalt', daylight: 0, fill: 1.5, ceiling: 'concreteWall', home: 'lobby', tenants: [] }), X = CORE.x; addCore(L, { down: false, up: true }); const p = new Plan(L), r = rng(77), list = bays();
  const zone = (id, name, ...a) => p.zone(id, name, ...a, { floor: 'asphalt' }); zone('north-west', 'North-west bays', -26, -17, -X, -5.5); zone('bikes', 'Bike store', -X, -17, X, -13.09); zone('north-east', 'North-east bays', X, -17, 26, -5.5); zone('west', 'Charging bays', -26, -5.5, -X, 5.4); zone('east', 'Visitor bays', X, -5.5, 26, 5.4); zone('south', 'South aisle', -26, 5.4, 26, 17); p.zone('lobby', 'Lift lobby', -X, CORE.z, X, 5.4, { floor: 'terrazzo' });
  for (const [a, b, c, d, outer, name] of [[-26.09, -17.09, 26.09, -17.09, [0, -1], 'north'], [-26.09, 17.09, 26.09, 17.09, [0, 1], 'south'], [-26.09, -17.09, -26.09, 17.09, [-1, 0], 'west']]) p.wall(a, b, c, d, { outer, name, finish: 'concreteWall' });
  p.wall(26.09, -17.09, 26.09, 17.09, { outer: [1, 0], name: 'east', finish: 'concreteWall', title: 'Ramp', doors: { at: 8.7, w: 6.2, kind: 'open', height: 2.6 } });
  p.wall(-X, 5.4, X, 5.4, { glass: true, title: 'Lift lobby', doors: { at: 0, double: true, w: 0.9 } }); for (const s of [-1, 1]) p.wall(s * X, CORE.z, s * X, 5.4, { glass: true, name: `lobby-${s}` });

  let t = 0; for (const b of list) {
    if (b.kind === 'staff') b.label = b.owner = tenants[t++ % tenants.length]; else b.label = { ev: 'Electric only', visitor: 'Visitor', access: '', van: 'Deliveries' }[b.kind];
    if (b.kind === 'access' ? b.no % 2 : r() < 0.14) continue; const van = b.kind === 'van', model = van ? 'van' : b.kind === 'ev' ? ['saloon', 'micro', 'suv', 'hatch'][b.no % 4] : b.kind === 'access' ? ['suv', 'estate'][b.no % 2] : MIX[(r() * 12) | 0];
    p.car(b.x - (b.kind === 'access' ? 0.45 : 0), b.z + (r() - 0.5) * 0.12 + (b.dir === 'S' ? 0.06 : -0.06), b.dir, { model, colour: van ? ['white', 'mustard'][b.no % 2] : COLOURS[(r() * 14) | 0], bay: String(b.no), owner: b.owner, ev: b.kind === 'ev' ? 35 + ((r() * 60) | 0) : undefined });
  }
  for (let i = 0; i < 3; i++) p.charger(-17.9 + i * 5, -0.5); for (const x of [-20.75, 20.75]) p.column(x, -0.5); for (const z of [-11.55, 11.6]) for (const x of z < 0 ? [-20, -12.5, -5, 5, 12.5, 20] : [-17.5, -10, 8.3, 13.5, 18.7]) p.column(x, z);
  for (let i = 0; i < 3; i++) p.motorcycle(-3.1 + i * 0.95, -15.7, 'S', { colour: ['red', 'black', 'cobalt'][i], scooter: i === 1 }); p.motorcycle(-0.1, -15.7, 'S', { colour: 'cream', scooter: true }).bicycles(2.2, -15.9, 'S', { n: 5 });
  p.poster(-1.6, -16.95, 'S', { text: 'Motorcycles', w: 1.6, h: 0.36, y: 1.5 }).poster(2.2, -16.95, 'S', { text: 'Bicycles', w: 1.4, h: 0.36, y: 1.5 });
  p.paystation(3.62, 4.5, 'W').plant(-3.2, 4.9, { kind: 'snake' }).kiosk(24.4, 4.1).barrier(23.6, 5.5, -PI / 2).ramp(26.05, 8.7, 'E', { in: 'south' }).extinguisher(-25.95, 9, 'E').extinguisher(25.95, -9, 'W').hangsign(0, 5.52, 'S', { in: 'south' }).exitsign(-25.95, -8.6, 'E').exitsign(25.95, -6.6, 'W').pipes(-15, -8.8, { w: 20 }).pipes(15, -8.8, { w: 20 }).pipes(0, 8.9, { w: 50 });
  p.poster(-14, -16.95, 'S', { text: 'B1  Tenants', w: 3, h: 0.5, y: 1.55 }).poster(14, -16.95, 'S', { text: 'B1  Tenants', w: 3, h: 0.5, y: 1.55 }).poster(-25.95, 2, 'E', { text: 'Electric charging', w: 2.6, h: 0.5, y: 1.55, back: '#1f6b43' });
  L.backdrops = [{ x: 42.4, z: 8.7, y: 5, w: 14, h: 9, turn: -PI / 2 }];
  L.markings = { list, draw: () => { const map = new THREE.CanvasTexture(markings(list)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return map; } }; return L;
}
