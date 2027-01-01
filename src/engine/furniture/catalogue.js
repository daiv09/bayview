// Every piece a floor layout can ask for. For each type:
//   build(ctx, group, options)  the detailed, selectable furniture, front toward +z
//   foot(options)               floor it needs, [x0, x1, z0, z1], for the layout audit
//   mass(options)               a few coloured boxes for the tower view: [x, z, turn, w, d, h, y, colour slot]
import { addCluster, clusterMass, PLANS, turned } from './clusters.js';
import { addArt, addRug, addWaterDispenser, addMagazineRack, addWhiteboard } from './decor.js';
import * as D from './dividers.js';
import { addPrinter } from './equipment.js';
import { addArcade, addExtra, EXTRAS } from './extras.js';
import { addCounter, addIsland, addKitchen, addVending } from './kitchen.js';
import { addBooth, addCafe, addFloorLamp, addLounge, addSoft, LOUNGES, softSize } from './lounge.js';
import { addClassroom, addMeeting, addTiers, seatsRound } from './meeting.js';
import { addGreenWall, addPlant, addPlanter, PLANTS, plantSize } from './plants.js';
import { addSwivelChair } from './seating.js';
import { addCabinet, addShelfItem } from './storage.js';
import { addCurvedDesk, addExecutiveDesk, addTable, DESK } from './tables.js';
import { addMachine } from './imac.js';
import { addNotepad, addPenHolder } from './deskItems.js';
import * as THREE from 'three';
import { screenMode } from '../core/materials.js';
import { CORE_PIECES } from '../tower/core.js';
import { GROUND_PIECES } from '../tower/groundPieces.js';
import { VEHICLE_PIECES } from '../tower/vehicles.js';

const { PI } = Math, centred = (w, d) => [-w / 2, w / 2, -d / 2, d / 2], backed = (w, d) => [-w / 2, w / 2, 0, d], facts = (o) => ({ Location: o.label });
const block = (w, d, h, slot, { z = 0, y = 0, x = 0 } = {}) => [x, z, 0, w, d, h, y, slot];
const seatMass = (x, z, t, slot = 'fabric') => [[x, z, t, 0.46, 0.46, 0.1, 0.4, slot], [...turned(x, z, t, 0, 0.22), t, 0.44, 0.07, 0.48, 0.5, slot]];

export const CATALOGUE = {};
for (const type of Object.keys(PLANS)) CATALOGUE[type] = {
  build: addCluster, mass: clusterMass,
  foot(o) {
    const p = PLANS[type](o), b = [Infinity, -Infinity, Infinity, -Infinity], add = (x, z) => { b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], z); };
    for (const t of p.tops) for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(...turned(t.x, t.z, t.turn, (sx * t.w) / 2, (sz * t.d) / 2)); for (const s of p.seats ?? p.tops) { const [x, z] = turned(s.x, s.z, s.turn, 0, s.d / 2 + 0.24); for (const k of [-0.3, 0.3]) { add(x + k, z); add(x, z + k); } } if (p.end) add(p.end.x + p.end.w / 2, 0); if (p.planter) add(p.planter[0] - 0.24, 0); if (p.arc) { add(-p.arc.r, -p.arc.r); add(p.arc.r, 0.9); } return b;
  },
};
const wallPiece = (w, h, y, slot) => ({ foot: (o) => backed(o.w ?? w, 0.1), mass: (o) => [block(o.w ?? w, 0.06, h, slot, { z: 0.05, y })] });

Object.assign(CATALOGUE, {
  /* ---- rooms ---- */
  meeting: { build: addMeeting, foot: (o) => { const w = o.w ?? 2.4, d = o.d ?? (o.shape === 'round' ? w : 1.1); return centred(w + (o.ends === false ? 0 : 1.3), d + 1.3); }, mass: (o) => { const w = o.w ?? 2.4, d = o.d ?? (o.shape === 'round' ? w : 1.1); return [block(w * 0.95, d * 0.95, 0.08, 'oak', { y: 0.68 }), block(w * 0.5, d * 0.4, 0.68, 'dark'), ...seatsRound({ ...o, w, d }).flatMap(([x, z, t]) => seatMass(x, z, t, o.chair === 'sled' || o.chair === 'exec' ? 'leather' : 'fabric'))]; } },
  classroom: { build: addClassroom, foot: (o) => centred((o.cols ?? 2) * 2, (o.rows ?? 3) * 1.5), mass: (o) => { const out = [], { rows = 3, cols = 2 } = o; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = (c - (cols - 1) / 2) * 2, z = (r - (rows - 1) / 2) * 1.5 - 0.25; out.push(block(1.5, 0.55, 0.06, 'oak', { x, z, y: 0.68 }), ...seatMass(x - 0.37, z + 0.45, 0), ...seatMass(x + 0.37, z + 0.45, 0)); } return out; } },
  tiers: { build: addTiers, foot: (o) => backed(o.w ?? 4, 2.4), mass: (o) => [0, 1, 2].map((i) => block(o.w ?? 4, 0.8, 0.4 * (3 - i), 'oak', { z: 0.4 + i * 0.8 })) },
  lounge: { build: addLounge, foot: (o) => centred(...LOUNGES[o.group]), mass: (o) => { const [w, d] = LOUNGES[o.group]; return [block(w * 0.9, d * 0.9, 0.02, 'rug'), block(w * 0.5, 0.75, 0.42, 'linen', { z: -d * 0.34 }), block(w * 0.5, 0.2, 0.75, 'linen', { z: -d * 0.43 }), block(w * 0.26, d * 0.22, 0.4, 'oak'), block(0.75, 0.75, 0.6, 'linen', { x: -w * 0.33, z: d * 0.2 }), block(0.75, 0.75, 0.6, 'linen', { x: w * 0.33, z: d * 0.2 })]; } },
  booth: { build: addBooth, foot: () => centred(2.75, 1.55), mass: () => [block(0.8, 1.5, 0.45, 'linen', { x: -0.95 }), block(0.8, 1.5, 0.45, 'linen', { x: 0.95 }), block(0.14, 1.5, 1.3, 'linen', { x: -1.28 }), block(0.14, 1.5, 1.3, 'linen', { x: 1.28 }), block(0.6, 1.2, 0.06, 'oak', { y: 0.68 })] },
  cafe: { build: addCafe, foot: () => centred(1.9, 1.9), mass: (o) => [block(0.66, 0.66, 0.06, 'oak', { y: 0.7 }), block(0.1, 0.1, 0.7, 'dark'), ...Array.from({ length: o.n ?? 3 }, (_, i) => { const a = (i / (o.n ?? 3)) * 2 * PI + 0.3; return block(0.42, 0.42, 0.5, 'linen', { x: Math.sin(a) * 0.72, z: Math.cos(a) * 0.72 }); })] },
  soft: { build: (ctx, g, o) => addSoft(ctx, g, { ...o, turn: PI, facts: facts(o) }), foot: (o) => centred(...softSize(o.style, o.seats)), mass: (o) => { const [w, d] = softSize(o.style, o.seats); return [block(w, d, 0.42, 'linen'), block(w, 0.18, 0.8, 'linen', { z: -d / 2 + 0.1 })]; } },
  lamp: { build: (ctx, g, o) => addFloorLamp(ctx, g, { ...o, facts: facts(o) }), foot: () => centred(0.4, 0.4), mass: () => [block(0.04, 0.04, 1.4, 'dark'), block(0.36, 0.36, 0.26, 'glow', { y: 1.35 })] },
  chair: { build: (ctx, g, o) => addSwivelChair(ctx, g, { ...o, at: [0, 0], turn: PI, facts: facts(o), slide: 0.1 }), foot: () => centred(0.7, 0.7), mass: () => seatMass(0, 0, PI) },

  /* ---- a person's own office ---- */
  exec: { foot: (o) => [-(o.w ?? 2.1) / 2 - 0.05, (o.w ?? 2.1) / 2 + 0.05, -1.45, 1.5], mass: (o) => [block(o.w ?? 2.1, 0.95, 0.74, 'oak'), ...seatMass(0, -0.85, PI, 'leather'), ...seatMass(-0.55, 0.95, 0), ...seatMass(0.55, 0.95, 0)],
    build(ctx, g, o) { // Owner sits behind the desk, at -z, facing visitors.
      const f = facts(o), w = o.w ?? 2.1, desk = addExecutiveDesk(ctx, g, { id: `${o.id}/desk`, name: 'Executive desk', note: 'Broad timber desk with drawers on the owner’s side.', facts: f, at: [0, 0], turn: PI, w, d: 0.95, panels: o.panels !== false }); const mac = addMachine(ctx, desk, { type: o.computer ?? 'imac', prefix: `${o.id}/computer`, facts: f, at: [0.1, DESK.height + 0.002, -0.22], turn: 0.08, mode: screenMode(o.show ?? 'Desktop') });
      addSwivelChair(ctx, desk, { id: `${o.id}/chair`, facts: f, at: [0, 0.8], executive: true, computer: mac, slide: 0.35 }); addNotepad(ctx, desk, { id: `${o.id}/notepad`, facts: f, at: [-0.55, DESK.height + 0.002, 0.18], turn: 0.1, v: 3 }); addPenHolder(ctx, desk, { id: `${o.id}/pens`, facts: f, at: [w / 2 - 0.25, DESK.height + 0.002, -0.22], v: 0 });
      if (o.visitors !== 0) for (const s of [-1, 1]) addSwivelChair(ctx, g, { id: `${o.id}/visitor-${s < 0 ? 1 : 2}`, name: 'Visitor chair', facts: f, at: [s * 0.55, 0.92], rest: s * 0.2, style: o.chair === 'task' ? undefined : o.chair ?? 'sled' });
    } },
  /** Straight reception counter; staff behind it at -z. */
  reception: { foot: (o) => [-(o.w ?? 2.6) / 2, (o.w ?? 2.6) / 2, -1.35, 0.45], mass: (o) => [block(o.w ?? 2.6, 0.5, 1.05, 'oak', { z: 0.18 }), block((o.w ?? 2.6) - 0.1, 0.5, 0.74, 'white', { z: -0.25 }), ...seatMass(0, -0.95, PI)],
    build(ctx, g, o) {
      const w = o.w ?? 2.6, f = facts(o); addCounter(ctx, g, { id: `${o.id}/counter`, w, facts: f });
      const q = new THREE.Group(); q.rotation.y = PI; q.position.z = -0.2; g.add(q); const n = w > 3.4 ? 2 : 1; for (let i = 0; i < n; i++) { const x = n > 1 ? (i - 0.5) * w * 0.45 : 0, mac = addMachine(ctx, q, { type: o.computer ?? 'imac', prefix: `${o.id}/computer-${i + 1}`, facts: f, at: [x, 0.74, -0.1], mode: i, reach: 0.27 }); addSwivelChair(ctx, q, { id: `${o.id}/chair-${i + 1}`, facts: f, at: [x, 0.68], computer: mac, slide: 0.3, rest: 0.1 }); }
      addPlant(ctx, g, { id: `${o.id}/plant`, kind: 3, at: [w / 2 - 0.3, 0.2], y: 1.08, facts: f, seed: 2, shared: true });
    } },
  /** The original curved reception desk. */
  curvedesk: { foot: () => centred(3.5, 3.5), mass: () => Array.from({ length: 7 }, (_, i) => { const a = (i - 3) * 0.36; return [Math.sin(a) * 1.35, Math.cos(a) * 1.35, a, 0.6, 0.66, 0.95, 0, 'oak']; }),
    build(ctx, g, o) { const f = facts(o); addCurvedDesk(ctx, g, { id: `${o.id}/desk`, facts: f, at: [0, 0], from: PI / 2 - 1.25, to: PI / 2 + 1.25 }); const q = new THREE.Group(); q.position.z = 1.3; q.rotation.y = PI; g.add(q); const mac = addMachine(ctx, q, { type: o.computer ?? 'imac', prefix: `${o.id}/computer`, facts: f, at: [0, 0.74, 0], mode: 0, reach: 0.26 }); addSwivelChair(ctx, q, { id: `${o.id}/chair`, facts: f, at: [0, 0.95], computer: mac, slide: 0.3 }); } },

  /* ---- kitchens ---- */
  kitchen: { build: addKitchen, foot: (o) => backed(o.w ?? 3.6, 0.7), mass: (o) => { const w = o.w ?? 3.6; return [block(0.68, 0.62, 1.8, 'silver', { x: -w / 2 + 0.34, z: 0.32 }), block(w - 0.72, 0.6, 0.86, 'oak', { x: 0.36, z: 0.31 }), block(w - 0.72, 0.62, 0.05, 'white', { x: 0.36, z: 0.31, y: 0.86 })]; } },
  island: { build: addIsland, foot: (o) => [-(o.w ?? 2.4) / 2, (o.w ?? 2.4) / 2, -0.45, 0.85], mass: (o) => [block(o.w ?? 2.4, 0.8, 0.95, 'oak'), ...Array.from({ length: 3 }, (_, i) => block(0.34, 0.34, 0.7, 'fabric', { x: (i - 1) * ((o.w ?? 2.4) / 3), z: 0.62 }))] },
  vending: { build: addVending, foot: () => backed(0.9, 0.78), mass: () => [block(0.9, 0.75, 1.8, 'accent', { z: 0.38 })] },
  water: { build: (ctx, g, o) => addWaterDispenser(ctx, g, { id: o.id, at: [0, 0.18], facts: facts(o) }), foot: () => backed(0.4, 0.4), mass: () => [block(0.32, 0.32, 1, 'white', { z: 0.18 }), block(0.26, 0.26, 0.36, 'water', { z: 0.18, y: 1 })] },

  /* ---- storage and dividers ---- */
  cabinet: { foot: (o) => backed(o.w ?? 1.6, (o.d ?? 0.42) + 0.04), mass: (o) => [block(o.w ?? 1.6, o.d ?? 0.42, o.h ?? 0.78, 'oak', { z: (o.d ?? 0.42) / 2 })],
    build(ctx, g, o) { const w = o.w ?? 1.6, h = o.h ?? 0.78; addCabinet(ctx, g, { id: o.id, name: o.name ?? (h > 1.3 ? 'Tall cabinet' : 'Low credenza'), note: o.note ?? (h > 1.3 ? 'Hinged doors with shelves behind.' : 'Sideboard with hinged doors.'), facts: facts(o), at: [0, 0.01], w, h, d: o.d ?? 0.42, bays: o.bays ?? 'LRLRLRLR'.slice(0, Math.max(1, Math.round(w / 0.5))), shelves: h > 1.3 ? 4 : 1, handleY: h > 1.3 ? -0.05 : 0.1, solid: false }); ctx.solidRect(g, w, (o.d ?? 0.42) + 0.04, [0, (o.d ?? 0.42) / 2 + 0.02]); if (h < 1.3 && o.top !== false) { if (o.top === 'printer') addPrinter(ctx, g, { id: `${o.id}/printer`, at: [0, h, 0.2], facts: facts(o) }); else { addShelfItem(ctx, g, { id: `${o.id}/files`, type: ['binders', 'books', 'files'][(o.seed ?? 0) % 3], at: [-w / 2 + 0.16, h + 0.003, 0.2], count: 6, facts: facts(o) }); addPlant(ctx, g, { id: `${o.id}/plant`, kind: 3, at: [w / 2 - 0.2, 0.2], y: h, facts: facts(o), seed: o.seed, shared: true }); } } } },
  shelves: { build: D.addShelves, foot: (o) => centred(o.w ?? 2, 0.36), mass: (o) => [block(o.w ?? 2, 0.32, o.h ?? 1.5, 'oak')] },
  lockers: { build: D.addLockers, foot: (o) => backed(o.w ?? 2.4, 0.48), mass: (o) => [block(o.w ?? 2.4, 0.44, 1.8, 'white', { z: 0.22 })] },
  planter: { build: (ctx, g, o) => addPlanter(ctx, g, { ...o, facts: facts(o) }), foot: (o) => centred(o.w ?? 1.6, 0.5), mass: (o) => [block(o.w ?? 1.6, 0.36, 0.5, 'oak'), block((o.w ?? 1.6) * 0.96, 0.46, 0.4, 'leaf', { y: 0.5 })] },
  curve: { build: D.addCurve, foot: (o) => { const r = o.r ?? 1.6, s = Math.min(PI, o.sweep ?? 2.6); return [-r * Math.sin(s / 2), r * Math.sin(s / 2), -r - 0.05, -r * Math.cos(s / 2)]; }, mass: (o) => { const r = o.r ?? 1.6, s = o.sweep ?? 2.6, n = Math.ceil(s / 0.4); return Array.from({ length: n }, (_, i) => { const a = PI - s / 2 + ((i + 0.5) * s) / n; return [Math.sin(a) * r, Math.cos(a) * r, a, (r * s) / n + 0.04, 0.08, o.h ?? 1.45, 0, o.colour ?? 'accent']; }); } },
  slats: { build: D.addSlats, foot: (o) => centred(o.w ?? 2.4, 0.14), mass: (o) => [block(o.w ?? 2.4, 0.08, 2, 'oak')] },
  phones: { build: D.addPhones, foot: (o) => backed((o.n ?? 2) * 1.12, 1.15), mass: (o) => Array.from({ length: o.n ?? 2 }, (_, i) => block(1.04, 1.05, 2.1, o.colour ?? 'accent', { x: (i - ((o.n ?? 2) - 1) / 2) * 1.12, z: 0.54 })) },
  column: { build: D.addColumn, foot: () => centred(0.5, 0.5), mass: () => [block(0.48, 0.48, 2.6, 'white')] },
  pendants: { build: D.addPendants, foot: () => null, mass: () => [] },
  board: { build: D.addMobileBoard, foot: () => centred(1.8, 0.5), mass: () => [block(1.6, 0.05, 1, 'white', { y: 0.85 })] },

  /* ---- plants ---- */
  plant: { build: (ctx, g, o) => addPlant(ctx, g, { id: o.id, kind: PLANTS[o.kind ?? 'fig'], at: [0, 0], seed: o.seed ?? 1, facts: facts(o), shared: true }), foot: (o) => { const [w] = plantSize(PLANTS[o.kind ?? 'fig']); return centred(w, w); }, mass: (o) => { const [w, h] = plantSize(PLANTS[o.kind ?? 'fig']); return [block(w * 0.8, w * 0.8, h * 0.24, 'white'), block(w * 1.5, w * 1.5, h * 0.45, 'leaf', { y: h * 0.5 })]; } },

  /* ---- on the wall ---- */
  tv: { build: D.addTv, ...wallPiece(1.5, 0.85, 0.9, 'dark') }, sign: { build: D.addSign, ...wallPiece(2.2, 0.7, 1.07, 'accent') }, moodboard: { build: D.addMoodboard, ...wallPiece(2.2, 1.05, 0.78, 'white') }, clocks: { build: D.addClocks, ...wallPiece(1.4, 0.3, 1.4, 'dark') },
  greenwall: { build: (ctx, g, o) => addGreenWall(ctx, g, { ...o, facts: facts(o) }), ...wallPiece(2.4, 1.5, 0.3, 'leaf') },
  art: { build: (ctx, g, o) => addArt(ctx, g, { id: o.id, at: [0, 1.52, 0.005], w: o.w ?? 0.7, h: o.h ?? 0.52, seed: o.seed ?? 1, wall: null, facts: facts(o) }), ...wallPiece(0.7, 0.5, 1.27, 'accent') },
  whiteboard: { build: (ctx, g, o) => addWhiteboard(ctx, g, { id: o.id, at: [0, 1.35, 0.005], w: o.w ?? 1.8, wall: null, facts: facts(o) }), ...wallPiece(1.8, 0.95, 0.9, 'white') },

  /* ---- singles ---- */
  rug: { build: (ctx, g, o) => addRug(ctx, g, { id: o.id, at: [0, 0], w: o.w ?? 3, d: o.d ?? 2.2, round: o.round }), foot: () => null, mass: (o) => [block(o.w ?? 3, o.d ?? 2.2, 0.015, 'rug')] },
  table: { build: (ctx, g, o) => void addTable(ctx, g, { id: o.id, name: o.name ?? 'Side table', note: o.note ?? 'Small occasional table.', facts: facts(o), at: [0, 0], round: o.round, w: o.w ?? 0.6, d: o.d ?? 0.6, h: o.h ?? 0.5 }), foot: (o) => centred(o.w ?? 0.6, o.d ?? o.w ?? 0.6), mass: (o) => [block(o.w ?? 0.6, o.d ?? o.w ?? 0.6, 0.06, 'oak', { y: (o.h ?? 0.5) - 0.06 })] },
  rack: { build: (ctx, g, o) => addMagazineRack(ctx, g, { id: o.id, at: [0, 0.2], facts: facts(o) }), foot: () => backed(0.75, 0.4), mass: () => [block(0.7, 0.3, 1.2, 'oak', { z: 0.2 })] },
  arcade: { build: addArcade, foot: () => backed(0.7, 0.75), mass: () => [block(0.68, 0.68, 1.8, 'accent', { z: 0.38 })] },
});
const EXTRA_MASS = { copier: [1.15, 'white'], plotter: [1.05, 'white'], servers: [1.88, 'dark'], pingpong: [0.76, 'cobalt'], pool: [0.85, 'bottle'], model: [1, 'oak'], samples: [1.8, 'oak'], robot: [1.4, 'orange'], workbench: [0.95, 'oak'], fume: [1.9, 'white'], freezer: [1.85, 'white'], aquarium: [1.3, 'water'], cutting: [0.95, 'oak'], console: [0.85, 'dark'], piano: [1.15, 'dark'], rail: [1.5, 'burgundy'], backdrop: [0.03, 'blush'], mats: [0.02, 'sage'], safe: [1.1, 'dark'] };
for (const [type, [, , , [w, d], back]] of Object.entries(EXTRAS)) { const [h, slot] = EXTRA_MASS[type] ?? [1, 'dark']; CATALOGUE[type] = { build: addExtra, foot: () => (back ? backed(w, d) : centred(w, d)), mass: () => [block(w * 0.92, d * 0.92, h, slot, { z: back ? d / 2 : 0 })] }; }
Object.assign(CATALOGUE, CORE_PIECES, GROUND_PIECES, VEHICLE_PIECES);
