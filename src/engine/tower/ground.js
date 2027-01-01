// Ground floor: reception hall, directory, security gates, café, post room and the way out.
import { addCore, emptyLevel, Plan } from './plate.js';
import { CORE } from './dims.js';

const BRAND = { back: '#16202d', ink: '#ffffff', hue: '#ffc27a' };
export function groundFloor(directory) {
  const L = emptyLevel(0, { id: 'G', name: 'Ground floor', height: 4.2, slab: 'concrete', directory, home: 'hall', ceiling: 'ceiling' }), X = CORE.x; addCore(L, { down: true, up: true });
  const p = new Plan(L), open = (a, b, more) => ({ from: a, to: b, y0: 0.08, y1: 3.9, bays: Math.max(1, Math.round((b - a) / 1.5)), rail: 2.5, ...more }), glassy = (o) => p.wall(...o.line, { outer: o.outer, windows: o.windows, doors: o.doors, name: o.name, frame: 'ochre', title: o.title, into: o.into });
  p.zone('hall', 'Reception hall', -10.5, 6.6, 10.5, 13, { floor: 'marble', short: 'Reception' }).zone('lobby', 'Lift lobby', -X, CORE.z, X, 6.6, { floor: 'marble' });
  p.zone('lounge', 'Visitors’ lounge', -19.5, 6.6, -10.5, 13, { floor: 'plankOak', short: 'Lounge' }).zone('waiting', 'Garden court', 10.5, 6.6, 19.5, 13, { floor: 'plankOak', short: 'Garden court' });
  p.zone('cafe', 'Bay Coffee', -19.5, -13, -X, 6.6, { floor: 'chevronOak' }).zone('corridor', 'East corridor', X, 3.2, 19.5, 6.6, { floor: 'terrazzo', short: 'Corridor' });
  p.room('security', 'Security control', X, -4.2, 11.4, 3.2, { walls: 'SNE', doors: { S: 9.4 }, floor: 'carpetCharcoal', short: 'Security' }).room('post', 'Post room', X, -13, 11.4, -4.2, { walls: 'E', doors: { E: -6 }, floor: 'concrete' });
  p.room('events', 'Events room', 11.4, -13, 19.5, 3.2, { walls: 'S', glass: 'S', doors: { S: { at: 15.5, double: true, w: 0.9 } }, floor: 'carpetNavy', short: 'Events' });
  // Outer walls. The middle of the south front is all doors.
  glassy({ line: [-19.59, 13.09, 19.59, 13.09], outer: [0, 1], name: 'front', title: 'Main entrance', windows: [open(-19.1, -3.9), open(3.9, 19.1)], doors: [{ at: -2.5, double: true, w: 0.9, kind: 'glass', open: false, height: 2.5 }, { at: 0, w: 2.3, kind: 'open', height: 2.5 }, { at: 2.5, double: true, w: 0.9, kind: 'glass', open: false, height: 2.5 }], into: -1 });
  glassy({ line: [-19.59, -13.09, -X, -13.09], outer: [0, -1], name: 'north-west', windows: [open(-19.1, -4.2)] }); glassy({ line: [X, -13.09, 19.59, -13.09], outer: [0, -1], name: 'north-east', windows: [open(11.9, 19.1)] });
  glassy({ line: [-19.59, -13.09, -19.59, 13.09], outer: [-1, 0], name: 'west', title: 'Fire exit, west', windows: [open(-12.6, 2.4), open(5.4, 12.6)], doors: { at: 3.9, double: true, w: 0.95, kind: 'fire' }, into: 1 }); glassy({ line: [19.59, -13.09, 19.59, 13.09], outer: [1, 0], name: 'east', title: 'Fire exit, east', windows: [open(-12.6, 2.6), open(6.4, 12.6)], doors: { at: 4.9, double: true, w: 0.95, kind: 'fire' }, into: -1 });
  // Two feature walls frame the way to the lifts.
  p.wall(-10.5, 6.6, -X, 6.6, { finish: 'woodWall', name: 'reception-wall' }).wall(X, 6.6, 10.5, 6.6, { finish: 'wallCharcoal', name: 'directory-wall' });

  p.directory(7.1, 6.72, 'S', { w: 6, h: 1.5 }).infokiosk(4.6, 8.6, 'S').infokiosk(9.6, 8.6, 'S').rug(7.1, 9.2, { w: 6.2, d: 2.6 });
  p.reception(-7.1, 8.5, 'S', { w: 4.4, computer: 'monitor' }).poster(-7.1, 6.72, 'S', { text: 'Bayview Tower', sub: 'Welcome. Please sign in at the desk.', w: 4.2, h: 0.95, y: 1.38, back: BRAND.back }).plant(-10, 7.3, { kind: 'olive' }).plant(-4.3, 7.2, { kind: 'dragon' });
  p.turnstiles(0, 6.6, { n: 6 }).revolving(0, 12.95).soft(-4.9, 12.3, 'N', { style: 'bench', seats: 2 }).soft(5.2, 12.3, 'N', { style: 'bench', seats: 2 }).plant(-4.05, 12.5, { kind: 'snake' }).plant(4.2, 12.5, { kind: 'snake' });
  // The way out: green line from each stair, signs over each exit.
  p.route(0, 0, { points: [[-2.3, 3.5], [-2.3, 5.5], [-2.35, 7.4], [-2.35, 12.4]] }).route(0, 0, { points: [[-4.2, -8.55], [-5.4, -8.55], [-5.4, 3.9], [-18.9, 3.9]] }).route(0, 0, { points: [[3.2, 4.9], [18.9, 4.9]] });
  p.exitsign(-2.5, 12.95, 'N', { y: 2.9, w: 1 }).exitsign(2.5, 12.95, 'N', { y: 2.9, w: 1 }).exitsign(-19.45, 3.9, 'E', { y: 2.45, w: 1 }).exitsign(19.45, 4.9, 'W', { y: 2.45, w: 1 }).extinguisher(-19.5, 5.3, 'E').extinguisher(19.5, 6.25, 'W');

  p.lounge(-15.2, 10.2, { group: 'corner' }).plant(-18.9, 12.3, { kind: 'palm' }).plant(-18.9, 7.3, { kind: 'monstera' }).rack(-11.2, 6.8, 'S').lamp(-11.6, 12.3).lounge(15.1, 10.2, { group: 'circle', style: 'swivel' }).tree(18.4, 8).tree(18.4, 12).tree(11.9, 12).planter(11.6, 8, 'E', { w: 2 });
  p.kitchen(-11.6, -12.95, 'S', { w: 5.4 }).island(-11.6, -9.9, 'S', { w: 4.2, n: 5 }).pendants(-11.6, -9.9, { n: 4, gap: 1 }).cafe(-17.6, -11.2, { n: 2 }).cafe(-17.6, -8.4).cafe(-17.6, -5.6, { n: 2 }).cafe(-14.2, -6, { n: 4 }).cafe(-10.8, -6, { n: 4 }).cafe(-7.7, -6.4).booth(-17.4, -2.2, 'E').booth(-17.4, 0.9, 'E').lounge(-11.6, -1.6, { group: 'window', style: 'slat' }).planter(-14.4, -2.4, 'E', { w: 3 }).greenwall(-7.1, 6.5, 'N', { w: 4.6 }).plant(-4.3, 6, { kind: 'fig' }).plant(-4.3, -12.4, { kind: 'palm' }).vending(-3.85, -1.2, 'W').vending(-3.85, 0.1, 'W').shelves(-8, -2.4, { w: 2.4, h: 1.2 });
  p.crescent(7.4, 0.6, { n: 3, r: 4, computer: 'triple', show: ['Map', 'Dashboard'], chair: 'task' }).tv(6.2, -4.1, 'S', { w: 2.2, show: 'Map' }).tv(8.8, -4.1, 'S', { w: 2.2, show: 'Dashboard' }).cabinet(4.05, 2.1, 'E', { w: 1.4, top: false }).lockers(11.3, 0.6, 'W', { w: 1.6 }).plant(4.3, -3.6, { kind: 'snake' });
  p.parcels(5, -11.8).parcels(6.6, -12).shelves(9.6, -12.7, { w: 2.6, h: 1.8, steel: true }).cutting(7.6, -8.6, { }).lockers(7.4, -4.35, 'N', { w: 3.2 }).parcels(10.4, -10.4, 'E').copier(4, -7.6, 'E').bikes(5.2, -5.9, 'E');
  p.classroom(15.2, -4.6, { rows: 4, cols: 3, chair: 'sled' }).tv(15.4, -12.9, 'S', { w: 2.6 }).podium(12.6, -11.4).plant(18.9, -12.4, { kind: 'palm' }).plant(18.9, 2.5, { kind: 'dragon' }).cabinet(11.55, -0.4, 'E', { w: 2 }).art(11.55, -7, 'E', { seed: 5, w: 1, h: 0.7 });
  p.plant(16.5, 3.75, { kind: 'snake' }).art(13.2, 3.3, 'S', { seed: 3 }).poster(6, 3.3, 'S', { text: 'Security', w: 1, h: 0.3, y: 1.6 });
  p.zone('plaza', 'Entrance plaza', -19.5, 13.3, 19.5, 20, { floor: 'concreteWarm', view: false, lights: false }); L.floors.pop(); p.plaza(0, 13.2, { in: 'plaza' }).car(-9, 18.35, 'E', { model: 'saloon', colour: 'black', in: 'plaza', note: 'Waiting at the drop-off.' }).car(10.5, 18.35, 'E', { model: 'van', colour: 'white', in: 'plaza', note: 'Morning delivery.' });
  L.backdrops = [{ x: 0, z: 20.6, w: 90, h: 16, turn: Math.PI }]; return L;
}
