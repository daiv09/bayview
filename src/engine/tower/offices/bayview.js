// The original Bayview office, moved into the east wing of floor 7 unchanged: same rooms, walls and furniture.
// Only its surroundings differ. The west side now meets the core, so its two small windows became a washroom door,
// and the south windows look onto a gallery that runs from the lifts to the front doors.
import { FURNISH } from '../../rooms/index.js';
import { CORRIDOR, ROOMS, WALLS } from '../../rooms/floorPlan.js';
import { Plan } from '../plate.js';

const DX = 8.5, DZ = -7.8, shift = (r) => ({ ...r, x0: r.x0 + DX, x1: r.x1 + DX, z0: r.z0 + DZ, z1: r.z1 + DZ });
export const BAYVIEW = { id: 'bayview', name: 'Bayview Office', line: 'Where the tower began', mark: 'wave', brand: { back: '#26364d', hue: '#8db8c9', ink: '#ffffff' }, theme: null };

export function bayview(level) {
  level.tenants.push(BAYVIEW); level.furnish = { ...level.furnish };
  for (const [id, room] of Object.entries(ROOMS)) { level.rooms[id] = { ...shift(room), tenant: 'bayview', office: 'Bayview Office' }; level.furnish[id] = FURNISH[id]; }
  const all = { x0: 3.71, x1: 19.59, z0: -13.09, z1: 10.89 }; level.floors.push({ ...all, finish: 'tile' }); (level.lit ??= []).push(shift(CORRIDOR));
  for (const w of WALLS) {
    const along = Math.abs(w.b[0] - w.a[0]) > 0.01 ? DX : DZ, move = (o) => ({ ...o, from: o.from + along, to: o.to + along }), spec = { ...w, a: [w.a[0] + DX, w.a[1] + DZ], b: [w.b[0] + DX, w.b[1] + DZ], windows: (w.windows ?? []).map(move), doors: (w.doors ?? []).map(move), tenant: 'bayview' };
    if (w.name === 'south') { spec.outer = undefined; spec.windows = spec.windows.map((o) => ({ ...o, sky: false })); }
    if (w.name === 'west') { spec.outer = undefined; spec.windows = []; spec.doors = [{ id: 'bayview-washroom', name: 'Washroom door', from: -5.45, to: -4.55, hinge: 'to', into: [-1, 0], open: true, leaf: 'oak', place: 'Main Workstation Hall' }]; spec.b = [spec.b[0], -13.09]; spec.a = [spec.a[0], 10.98]; }
    level.walls.push(spec);
  }
  // Stand-ins for the tower view only: the rooms above are furnished by their own factories.
  const m = (type, x, z, turn = 0, o = {}) => ({ type, x: x + DX, z: z + DZ, turn, o }), P = Math.PI;
  level.miniature = [m('bench', -0.55, -1.3, 0, { n: 4, w: 1.5 }), m('bench', -0.55, 2.35, 0, { n: 4, w: 1.5 }), m('cabinet', -3.66, -5.1, 0, { w: 2, h: 2.05 }), m('cabinet', 3.05, -5.1, 0, { w: 3.1 }), m('exec', 8, -3, 0), m('cabinet', 6.1, 0.1, 0, { w: 2.3, h: 1.88 }), m('exec', 8.7, 3.3, 0), m('kitchen', 5.9, 5.4, 0, { w: 3.6, coffee: true }), m('cafe', 6.4, 9.2), m('bench', 9.3, 9.1, 0, { n: 2, sides: 1, w: 1.5 }), m('cabinet', 4.9, 11.4, 0, { w: 2, h: 1.5 }), m('exec', 8.1, 13.3, 0, { w: 2.7 }), m('lounge', 8.1, 16.9, 0, { group: 'circle' }), m('lounge', -2, 8.2, 0, { group: 'circle' }), m('lounge', -2.2, 12.9, 0, { group: 'corner' }), m('curvedesk', -2.5, 16.7, P / 2), m('plant', -4.2, -3.5, 0, { kind: 'fig' }), m('plant', -4.2, 4.6, 0, { kind: 'rubber' }), m('plant', 10.5, -4.7, 0, { kind: 'fig' }), m('plant', 10.5, 10.7, 0, { kind: 'fig' }), m('plant', -4.2, 18, 0, { kind: 'rubber' })];
  // The gallery outside the front doors, along the south façade.
  const p = new Plan(level); p.zone('gallery', 'South gallery', 3.71, 10.98, 19.5, 13, { floor: 'terrazzo', short: 'Gallery' });
  p.wall(3.71, 13.09, 19.59, 13.09, { outer: [0, 1], name: 'gallery-south', windows: [{ from: 4.2, to: 19.1, y0: 0.14, y1: 2.66, bays: 10, rail: 0.95 }] }); p.wall(19.59, 10.98, 19.59, 13.09, { outer: [1, 0], name: 'gallery-east', windows: [{ from: 11.4, to: 12.7, y0: 0.14, y1: 2.66, bays: 1 }] });
  p.sign(3.6, 8.4, 'W', { w: 1.5, h: 0.5, in: 'lobby', brand: BAYVIEW.brand, text: BAYVIEW.name, label: 'Lift lobby' });
  p.soft(15.5, 12.4, 'N', { style: 'bench', seats: 3 }).plant(18.9, 12.3, { kind: 'palm' }).plant(13.2, 12.4, { kind: 'snake' }).planter(7.6, 12.5, { w: 2.4 });
}
