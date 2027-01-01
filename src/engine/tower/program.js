// The building's programme: which level is which, who is on it, and how to get its plan.
import { basement } from './basement.js';
import { groundFloor } from './ground.js';
import { levelLabel } from './core.js';
import { LOW } from './offices/floors1to8.js';
import { MID } from './offices/floors9to16.js';
import { HIGH } from './offices/floors17to24.js';

const OFFICE_FLOORS = { ...LOW, ...MID, ...HIGH };
export const TOP = 24, BOTTOM = -1;

const plans = new Map();
/** Plans are cheap data; furniture is only built for the level you visit. Plans are made once and kept. */
export function planOf(number) {
  if (!plans.has(number)) plans.set(number, number === 0 ? groundFloor(directory()) : number < 0 ? basement(offices().map((o) => o.name)) : OFFICE_FLOORS[number]());
  return plans.get(number);
}
/** Every office once, with all the floors it occupies. */
let list = null;
export function offices() {
  if (list) return list; const seen = new Map();
  for (let n = 1; n <= TOP; n++) for (const t of planOf(n).tenants) { if (!seen.has(t.id)) seen.set(t.id, { id: t.id, name: t.name, line: t.line, mark: t.mark, brand: t.brand, floors: [] }); seen.get(t.id).floors.push(n); }
  return (list = [...seen.values()]);
}
/** Floor by floor, top first, for the wall in the lobby and the panel on screen. */
let rows = null;
export function directory() {
  if (rows) return rows; rows = [];
  for (const o of offices()) { const top = o.floors.at(-1); let row = rows.find((r) => r.number === o.floors[0]); if (!row) rows.push((row = { number: o.floors[0], top, floors: o.floors, label: o.floors.length > 1 ? `${o.floors[0]}–${top}` : String(top), names: [], ids: [], count: 0 })); row.names.push(o.name); row.ids.push(o.id); row.count++; }
  rows.sort((a, b) => b.number - a.number); rows.push({ number: 0, top: 0, floors: [0], label: 'G', names: ['Reception', 'Bay Coffee', 'Post room', 'Events'], ids: [], count: 0 }, { number: -1, top: -1, floors: [-1], label: 'B1', names: ['Car park', 'Charging', 'Bike store'], ids: [], count: 0 }); return rows;
}
/** What to call a level in one line. */
export const levelTitle = (n) => (n === 0 ? 'Ground floor' : n < 0 ? 'Basement car park' : `Floor ${n}`);
export const levelTenants = (n) => (n > 0 ? planOf(n).tenants.map((t) => t.name) : directory().find((r) => r.number === n).names);
export { levelLabel };
