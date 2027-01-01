// The tower's typical floor: a 39 × 26 m plate round a central core.
// Floors are written as plans: zones, walls and pieces in plain coordinates. One plan makes the detailed floor,
// its miniature in the tower view, the evacuation drawing by the lifts, and the audit.
import { CATALOGUE } from '../furniture/catalogue.js';
import { THICK } from '../rooms/floorPlan.js';
import { CORE, FLIGHT, HEIGHT, LIFTS, PLATE, STAIR } from './dims.js';

const H = THICK / 2;
const FACE = { S: 0, E: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 }, round = (v) => Math.round(v * 1000) / 1000;
const stairHole = (south) => ({ x0: -2.25, x1: -0.98, z0: south - STAIR.length + 0.02, z1: south - 1.45 });

/** Records a layout. Coordinates are u (along x) and v (along z) from the frame's origin; a mirrored frame flips u. */
export class Plan {
  constructor(level, { ox = 0, oz = 0, sx = 1 } = {}, tenant = null) { Object.assign(this, { level, ox, oz, sx, tenant }); }
  at(u, v) { return [round(this.ox + this.sx * u), round(this.oz + v)]; }
  rect(u0, v0, u1, v1) { const [a, z0] = this.at(u0, v0), [b, z1] = this.at(u1, v1); return { x0: Math.min(a, b), x1: Math.max(a, b), z0: Math.min(z0, z1), z1: Math.max(z0, z1) }; }

  /** Open part of a floor: has a name and a floor finish, but no walls of its own. */
  zone(id, name, u0, v0, u1, v1, { floor = this.tenant?.floor ?? 'concrete', short, lights, view = true } = {}) {
    let key = this.tenant ? `${this.tenant.id}-${id}` : id; while (this.level.rooms[key]) key += '-b'; // the two wings may reuse a name
    const r = this.rect(u0, v0, u1, v1); this.level.rooms[key] = { name, short: short ?? name, ...r, tenant: this.tenant?.id, office: this.tenant?.name, lights, view };
    this.level.floors.push({ ...r, finish: floor }); return this;
  }
  /** Enclosed room. walls names the sides to build (others already exist); glass the glazed ones; doors maps a side to positions along it. */
  room(id, name, u0, v0, u1, v1, { walls = '', glass = '', doors = {}, finish, ...o } = {}) {
    this.zone(id, name, u0, v0, u1, v1, o);
    for (const s of walls) this.wall(...{ N: [u0, v0, u1, v0], S: [u0, v1, u1, v1], W: [u0, v0, u0, v1], E: [u1, v0, u1, v1] }[s], { glass: glass.includes(s), doors: doors[s], finish, into: { N: 1, S: -1, W: 1, E: -1 }[s], title: name });
    return this;
  }
  /** Straight wall. doors: a position, a list, or { at, w, kind, double, open }. into: +1 or -1 across the wall. */
  wall(u0, v0, u1, v1, { glass = false, doors = [], finish, into = 1, title, name, windows, outer, t, frame } = {}) {
    const along = Math.abs(u1 - u0) > Math.abs(v1 - v0) ? 0 : 1, A = this.at(u0, v0), B = this.at(u1, v1), lo = Math.min(A[along], B[along]), hi = Math.max(A[along], B[along]), line = A[1 - along], n = this.level.walls.length, flip = along ? 1 : this.sx, side = along ? into * this.sx : into;
    const spec = { name: name ?? `${this.tenant?.id ?? 'common'}-wall-${n}`, finish: finish ?? this.tenant?.wall ?? 'wall', t: t ?? (glass ? 0.07 : undefined), glass, frame: frame ?? (glass ? this.tenant?.metal ?? 'black' : undefined), outer, doors: [], windows: windows ?? [], theme: this.tenant?.theme };
    for (const d of [doors].flat()) {
      const { at, w = 0.95, kind = glass ? 'glass' : 'oak', double = false, open = true, label = title, height } = typeof d === 'object' ? d : { at: d }, c = along ? this.oz + at : this.ox + this.sx * at, base = { leaf: kind === 'open' ? null : kind, into: along ? [side, 0] : [0, side], open: kind === 'fire' ? false : open, height: height ?? (glass ? 2.16 : 2.1), place: label }, id = `${spec.name}-door-${spec.doors.length + 1}`;
      if (double) for (const [k, s] of [['left', -1], ['right', 1]]) spec.doors.push({ ...base, id: `${id}-${k}`, name: `${label ?? 'Entrance'}, ${k} door`, from: round(c + (s < 0 ? -w : 0)), to: round(c + (s < 0 ? 0 : w)), hinge: s < 0 ? 'from' : 'to' });
      else spec.doors.push({ ...base, id, name: `${label ?? 'Door'} door`, from: round(c - w / 2), to: round(c + w / 2), hinge: flip > 0 ? 'to' : 'from' });
    }
    // Runs go west to east and north to south, except outer walls, which run clockwise so their inside is on the left.
    const p = along ? [line, lo] : [lo, line], q = along ? [line, hi] : [hi, line], turnBack = outer && (outer[1] > 0 || outer[0] < 0); spec.a = turnBack ? q : p; spec.b = turnBack ? p : q;
    if (glass) { let from = lo + H; for (const d of [...spec.doors].sort((a, b) => a.from - b.from).concat({ from: hi - H, to: hi })) { if (d.from - from > 0.12) spec.windows.push({ from: round(from), to: round(d.from), y0: 0.05, y1: this.level.height - 0.06, bays: Math.max(1, Math.round((d.from - from) / 1.25)), sky: false }); from = d.to; } }
    this.level.walls.push(spec); return this;
  }
  /** Any catalogue piece. turn is a compass letter for the way its front faces, or radians. */
  put(type, u, v, turn = 0, o = {}) {
    if (typeof turn === 'object') { o = turn; turn = 0; } const a = typeof turn === 'string' ? FACE[turn] : turn, [x, z] = this.at(u, v), list = this.level.pieces, n = (this.level.count[type] = (this.level.count[type] ?? 0) + 1);
    list.push({ type, x, z, turn: this.sx * a, id: `${type}-${n}`, o: { seed: n + list.length, ...this.tenant?.defaults?.[type], ...o } }); return this;
  }
}
for (const type of Object.keys(CATALOGUE)) if (!(type in Plan.prototype)) Plan.prototype[type] = function (u, v, turn, o) { return this.put(type, u, v, turn, o); };

/** Opening a feature stair needs in the slab above its flight. Axis-aligned stairs only. */
export function flightHole(p, u, v, face) { const [x, z] = p.at(u, v), a = p.sx * FACE[face], dx = -Math.sin(a), dz = -Math.cos(a), w = FLIGHT.width / 2 + 0.02, ends = [0.9, FLIGHT.run].map((t) => [x + dx * t, z + dz * t]); return { x0: Math.min(ends[0][0], ends[1][0]) - Math.abs(dz) * w, x1: Math.max(ends[0][0], ends[1][0]) + Math.abs(dz) * w, z0: Math.min(ends[0][1], ends[1][1]) - Math.abs(dx) * w, z1: Math.max(ends[0][1], ends[1][1]) + Math.abs(dx) * w }; }

/* ---------- Floors ---------- */

const FACADES = {
  tall: (a, b) => [{ from: a, to: b, y0: 0.14, y1: 2.66, bays: Math.round((b - a) / 1.5), rail: 0.95 }],
  ribbon: (a, b) => [{ from: a, to: b, y0: 0.9, y1: 2.5, bays: Math.round((b - a) / 1.5) }],
  loft: (a, b) => { const n = Math.max(1, Math.round((b - a) / 3.1)), w = (b - a) / n; return Array.from({ length: n }, (_, i) => ({ from: a + i * w + 0.5, to: a + (i + 1) * w - 0.5, y0: 0.7, y1: 2.55, bays: 3, rail: 1.6 })); },
  bays: (a, b) => { const n = Math.max(1, Math.round((b - a) / 3.9)), w = (b - a) / n; return Array.from({ length: n }, (_, i) => ({ from: a + i * w + 0.35, to: a + (i + 1) * w - 0.35, y0: 0.45, y1: 2.6, bays: 2 })); },
};
export function emptyLevel(n, o = {}) { return { id: String(n), number: n, name: `Floor ${n}`, bounds: PLATE, height: HEIGHT, rooms: {}, walls: [], floors: [], pieces: [], count: {}, holes: [], ceilingHoles: [], tenants: [], home: 'lobby', slab: 'concrete', ...o }; }
const facade = (p, style, side, a, b, line, more) => { const outer = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }[side], long = side === 'N' || side === 'S'; p.wall(...(long ? [a, line, b, line] : [line, a, line, b]), { outer, windows: style ? FACADES[style](a + 0.45, b - 0.45) : [], name: `facade-${side}-${Math.round((a + 50) * 10)}`, ...more }); };

/** Lifts, two fire stairs, washrooms and risers: the same on every floor. */
export function addCore(level, { west = true, east = true, down = true, up = true } = {}) {
  const p = new Plan(level), { x: X, z: Z } = CORE, wood = 'woodWall';
  const room = (id, name, x0, z0, x1, z1, floor, o) => p.zone(id, name, x0, z0, x1, z1, { floor, view: false, ...o });
  p.wall(-X, Z, X, Z, { name: 'core-south', finish: wood, into: -1, doors: [{ at: STAIR.x, w: 0.95, kind: 'fire', label: 'Fire exit, stair 1' }, ...LIFTS.map((l) => ({ at: l.x, w: 1, kind: 'open' }))] });
  for (const [side, x, on] of [['west', -X, west], ['east', X, east]]) { if (!on) continue; p.wall(x, -13.09, x, Z, { name: `core-${side}`, into: side === 'west' ? 1 : -1, doors: [{ at: -5, w: 0.9, label: 'Washroom' }, side === 'west' ? { at: -8.55, w: 0.95, kind: 'fire', label: 'Fire exit, stair 2' } : { at: -10.3, w: 0.9, open: false, label: 'Comms room' }] }); }
  p.wall(-0.89, -2.49, -0.89, Z, { name: 'core-stair' }); p.wall(1.41, 0.71, 1.41, Z, { name: 'core-lifts' }); p.wall(-0.89, 0.71, X, 0.71, { name: 'core-riser' }); p.wall(-X, -2.49, X, -2.49, { name: 'core-wc-south' }); p.wall(-X, -7.6, X, -7.6, { name: 'core-wc-north' }); p.wall(0, -7.6, 0, -2.49, { name: 'core-wc' }); p.wall(-0.89, -13.09, -0.89, -7.6, { name: 'core-stair-2' });
  facade(p, null, 'N', -X, X, -13.09, { name: 'core-north' });
  room('stair-1', 'Fire exit, stair 1', -X, -2.49, -0.89, Z, 'concreteDark'); room('stair-2', 'Fire exit, stair 2', -X, -13.09, -0.89, -7.6, 'concreteDark'); room('riser', 'Service riser', -0.89, -2.49, X, 0.71, 'concreteDark', { lights: false });
  room('lift-a', 'Lift A', -0.89, 0.71, 1.41, Z, 'carpetCharcoal', { lights: false }); room('lift-b', 'Lift B', 1.41, 0.71, X, Z, 'carpetCharcoal', { lights: false }); room('wc-west', 'Washroom, west', -X, -7.6, 0, -2.49, 'mosaic'); room('wc-east', 'Washroom, east', 0, -7.6, X, -2.49, 'mosaic'); room('comms', 'Comms room', -0.89, -13.09, X, -7.6, 'concreteDark');
  for (const [i, south] of [STAIR.one, STAIR.two].entries()) { p.firestair(STAIR.x, south, { no: i + 1, down, up }); if (down) level.holes.push(stairHole(south)); }
  for (const l of LIFTS) p.lift(l.x, Z, { lift: l.id, title: l.name });
  p.washroom(-X + 0.09, -5.045, 'E').washroom(X - 0.09, -5.045, 'W', { mirror: true }).riser(1.41, -0.89).servers(1.4, -12.95).put('extinguisher', -3.35, Z + 0.1).put('floorsign', 1.41, Z + 0.1, { level: level.id }).put('evacuation', -1.28, Z + 0.1, { level: level.id });
  return p;
}
/** Lift lobby down to z = front, glazed on the south when it reaches the façade. */
function lobby(level, front = 13) { const p = new Plan(level); p.zone('lobby', 'Lift lobby', -CORE.x, CORE.z, CORE.x, front === 13 ? 13 : front, { floor: 'terrazzo', short: 'Lift lobby' }); if (front === 13) { facade(p, 'tall', 'S', -CORE.x, CORE.x, 13.09, { name: 'lobby-south' }); p.soft(-2.1, 12.2, 'N', { style: 'bench', seats: 3 }).plant(-3.2, 9.6, { kind: 'palm' }).plant(3.2, 12.4, { kind: 'snake' }).plant(3.15, 3.65, { kind: 'dragon' }); } else p.plant(3.15, 3.65, { kind: 'dragon' }); return p; }

const WING = (side) => ({ ox: side === 'W' ? PLATE.x0 : PLATE.x1, oz: PLATE.z0, sx: side === 'W' ? 1 : -1 });
/** Outer walls of one wing between two z values. */
function shellOf(level, side, tenant, z0, z1) {
  const p = new Plan(level, {}, null), w = side === 'W', x = w ? -19.59 : 19.59, c = w ? -CORE.x : CORE.x, [a, b] = w ? [x, c] : [c, x], more = (s) => ({ finish: tenant.shell ?? tenant.wall ?? 'wall', frame: tenant.metal, name: `${tenant.id}-${side}-facade-${s}` }), style = tenant.facade ?? 'tall';
  if (z0 <= -13) facade(p, style, 'N', a, b, -13.09, more('N')); if (z1 >= 13) facade(p, style, 'S', a, b, 13.09, more('S')); facade(p, style, side, z0 <= -13 ? -13.09 : z0, z1 >= 13 ? 13.09 : z1, x, more(side));
}
/** Name by the front door, on the lobby side. */
const doorSign = (p, u, v, face, o) => p.sign(u, v, face, { w: 1.5, h: 0.5, label: 'Entrance', ...o });

/** One wing as a single office. Plan frame: u from the façade (0) to the core (15.8), v from north (0) to south (26). */
export function half(level, side, tenant, draw) {
  level.tenants.push(tenant); shellOf(level, side, tenant, -13, 13); const p = new Plan(level, WING(side), tenant), at = tenant.entry ?? 20.6;
  p.wall(15.79, 16.09, 15.79, 26.09, { glass: true, into: -1, title: tenant.name, doors: { at, w: 0.9, double: true, label: tenant.name } }); new Plan(level, WING(side), { ...tenant, id: tenant.id }).put('sign', 15.84, at + 2, 'E', { w: 1.5, h: 0.5, in: 'lobby', brand: tenant.brand, text: tenant.name, label: 'Lift lobby' }); draw(p, { W: 15.7, D: 26 });
}
/** East wing as two offices either side of a public corridor. North: 15.7 × 16.1 m. South: 15.7 × 8.2 m, v from its own north wall. */
export function pair(level, north, south, drawNorth, drawSouth, side = 'E') {
  const w = side === 'W', c = new Plan(level, WING(side)), z = 16.13, z2 = 17.83; level.tenants.push(north, south);
  c.zone('corridor', 'Corridor', 0, z, 15.79, z2, { floor: 'terrazzo' }); facade(new Plan(level), 'tall', side, z - 13, z2 - 13, w ? -19.59 : 19.59, { name: 'corridor-window' }); c.plant(0.5, z + 0.5, { kind: 'dragon' });
  shellOf(level, side, north, -13, z - 13); shellOf(level, side, south, z2 - 13, 13);
  const p = new Plan(level, WING(side), north), q = new Plan(level, { ...WING(side), oz: z2 - 13 }, south), an = north.entry ?? 10.5, as = south.entry ?? 4.4;
  p.wall(0, z, 15.79, z, { glass: true, into: -1, title: north.name, doors: { at: an, w: 0.9, double: true, label: north.name } }); q.wall(0, 0, 15.79, 0, { glass: true, title: south.name }); q.wall(15.79, 0, 15.79, 26.09 - z2, { glass: true, into: -1, title: south.name, doors: { at: as, w: 0.9, double: true, label: south.name } });
  p.put('sign', an + 2, z + 0.05, 'S', { w: 1.5, h: 0.5, in: 'corridor', brand: north.brand, text: north.name, label: 'Corridor' }); q.put('sign', 15.84, as + 2, 'E', { w: 1.5, h: 0.5, in: 'lobby', brand: south.brand, text: south.name, label: 'Lift lobby' });
  drawNorth(p, { W: 15.7, D: z }); drawSouth(q, { W: 15.7, D: 26 - z2 });
}
/** Whole floor for one office: two wings joined by a front room south of the lifts (u -3.7 to 3.7, v 0 to 6.5). */
export function whole(level, tenant, { west, east, front }) {
  level.tenants.push(tenant); for (const s of ['W', 'E']) shellOf(level, s, tenant, -13, 13); const mid = new Plan(level, { oz: 6.5 }, tenant), { x: X } = CORE; facade(new Plan(level), tenant.facade ?? 'tall', 'S', -X, X, 13.09, { name: 'front-south', finish: tenant.shell ?? tenant.wall ?? 'wall', frame: tenant.metal });
  for (const s of [-1, 1]) mid.wall(s * X, 3.09 - 6.5, s * X, 0, { title: tenant.name }); mid.wall(-X, 0, X, 0, { glass: true, title: tenant.name, doors: { at: 0, w: 0.9, double: true, label: tenant.name } }); mid.put('sign', 2.4, -0.05, 'N', { w: 1.5, h: 0.5, in: 'lobby', brand: tenant.brand, text: tenant.name, label: 'Lift lobby' });
  west(new Plan(level, WING('W'), tenant)); east(new Plan(level, WING('E'), tenant)); front(mid);
}
/** Starts a typical floor: plate, core and lobby. */
export function typical(n, { lobbyTo = 13, core, ...o } = {}) { const level = emptyLevel(n, o); addCore(level, core); lobby(level, lobbyTo); return level; }
