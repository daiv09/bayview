// The whole office on one sheet. Metres, north is -z, floor at y = 0.
// Rooms are clear inside dimensions; walls are centre lines with their openings.
export const HEIGHT = 2.9;
export const THICK = 0.18;

export const ROOMS = {
  hall: { name: 'Main Workstation Hall', short: 'Hall', x0: -4.7, x1: 4.7, z0: -5.2, z1: 5.2 },
  boss: { name: 'Boss Cabin', short: 'Boss cabin', x0: 4.88, x1: 11, z0: -5.2, z1: -0.09 },
  accounts: { name: 'Accounts', short: 'Accounts', x0: 4.88, x1: 11, z0: 0.09, z1: 5.2 },
  staff: { name: 'Staff Room', short: 'Staff room', x0: 3.78, x1: 11, z0: 5.38, z1: 11.2 },
  centre: { name: 'Centre Head', short: 'Centre head', x0: 3.78, x1: 11, z0: 11.38, z1: 15 },
  counsellor: { name: 'Counsellor Room', short: 'Counsellor', x0: 3.78, x1: 11, z0: 15.18, z1: 18.6 },
  lounge: { name: 'Waiting Lounge', short: 'Lounge', x0: -4.7, x1: 1.52, z0: 5.38, z1: 11.2 },
  reception: { name: 'Reception', short: 'Reception', x0: -4.7, x1: 3.6, z0: 11.38, z1: 18.6 },
};
/** Not a room of its own, but lit and walkable like one. */
export const CORRIDOR = { x0: 1.7, x1: 3.6, z0: 5.38, z1: 11.38 };
export const BOUNDS = { x0: -4.7, x1: 11, z0: -5.2, z1: 18.6 };

const W = BOUNDS.x0 - THICK / 2, E = BOUNDS.x1 + THICK / 2, N = BOUNDS.z0 - THICK / 2, S = BOUNDS.z1 + THICK / 2, h = THICK / 2;
const sash = { y0: 1, y1: 2.35 };

/**
 * a → b runs clockwise round the building for outer walls, so the left-hand side of the run faces indoors.
 * Openings give world coordinates along the wall. `into` is the side a door leaf swings to.
 */
export const WALLS = [
  { name: 'north', outer: [0, -1], a: [W - h, N], b: [E + h, N], windows: [{ from: -2.5, to: 4.55, y0: 1.18, y1: 2.6, bays: 5 }, { from: 5.25, to: 10.15, y0: 1.18, y1: 2.6, bays: 4 }] },
  { name: 'east', outer: [1, 0], a: [E, N + h], b: [E, S - h], windows: [
    { from: -4.3, to: -1.6, ...sash, bays: 2 }, { from: 1.5, to: 3.9, ...sash, bays: 2 }, { from: 7.6, to: 10, ...sash, bays: 2 }, { from: 12.1, to: 14.3, ...sash, bays: 2 }] },
  { name: 'south', outer: [0, 1], a: [E + h, S], b: [W - h, S], windows: [{ from: 4.2, to: 10.6, y0: 0.95, y1: 2.4, bays: 5 }, { from: -4.5, to: 1.4, y0: 0.24, y1: 2.5, bays: 4 }],
    doors: [{ id: 'entrance-left', name: 'Front door, left leaf', from: 1.75, to: 2.65, leaf: 'glass', hinge: 'from', into: [0, -1], height: 2.35 }, { id: 'entrance-right', name: 'Front door, right leaf', from: 2.65, to: 3.55, leaf: 'glass', hinge: 'to', into: [0, -1], height: 2.35 }] },
  { name: 'west', outer: [-1, 0], a: [W, S - h], b: [W, N + h], windows: [{ from: -2.5, to: -0.3, ...sash, bays: 2 }, { from: 1.2, to: 3.4, ...sash, bays: 2 }] },

  { name: 'hall-east', a: [4.79, -5.2], b: [4.79, 5.2], doors: [
    { id: 'boss-door', name: 'Boss Cabin door', from: -1.6, to: -0.65, hinge: 'to', into: [1, 0], open: true },
    { id: 'accounts-door', name: 'Accounts door', from: 2.5, to: 3.45, hinge: 'to', into: [1, 0], open: true }] },
  { name: 'boss-accounts', a: [4.88, 0], b: [11, 0] },
  { name: 'hall-south', a: [-4.7, 5.29], b: [11, 5.29], doors: [{ id: 'hall-opening', from: 1.75, to: 3.55, leaf: null, height: 2.35 }] },
  { name: 'lounge-east', a: [1.61, 5.38], b: [1.61, 11.38], doors: [{ id: 'lounge-door', name: 'Lounge door', from: 8.9, to: 9.85, hinge: 'to', into: [-1, 0], open: true }] },
  { name: 'corridor-east', a: [3.69, 5.38], b: [3.69, 18.6], doors: [
    { id: 'staff-door', name: 'Staff Room door', from: 8.6, to: 9.55, hinge: 'to', into: [1, 0], open: true },
    { id: 'centre-door', name: 'Centre Head door', from: 13.7, to: 14.65, hinge: 'to', into: [1, 0], open: true },
    { id: 'counsellor-door', name: 'Counsellor Room door', from: 16.6, to: 17.55, hinge: 'to', into: [1, 0], open: true }] },
  { name: 'lounge-south', a: [-4.7, 11.29], b: [1.52, 11.29], doors: [{ id: 'corridor-door', name: 'Corridor door', from: 0.35, to: 1.3, hinge: 'to', into: [0, 1], framed: true }] },
  { name: 'staff-south', a: [3.78, 11.29], b: [11, 11.29] },
  { name: 'centre-south', a: [3.78, 15.09], b: [11, 15.09] },
];

export const centreOf = (r) => [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2];
export const roomAt = (x, z) => Object.keys(ROOMS).find((k) => { const r = ROOMS[k]; return x >= r.x0 - h && x <= r.x1 + h && z >= r.z0 - h && z <= r.z1 + h; }) ?? null;
