// Floors 1 to 8. In a wing, u runs from the façade (0) to the core (15.7) and v from north (0) to south (26).
import { half, pair, typical, whole } from '../plate.js';
import { tenant } from './tenant.js';
import { bayview } from './bayview.js';

/* ---------- 1: insurance, photography, travel ---------- */
const marlow = tenant('marlow', 'Marlow Finch Insurance', 'Cover for homes, boats and small businesses', 'half', ['navy', 'mustard'], { wood: 'oak', seat: 'navy', sofa: 'linen', screen: 'sky', rug: 'carpetNavy' }, { floor: 'carpetGrey', defaults: { bench: { storage: true } } });
const northlight = tenant('northlight', 'Northlight Studio', 'Portraits, products and places', 'dot', ['charcoal', 'mustard'], { wood: 'birch', seat: 'charcoal', sofa: 'mustard', screen: 'cream', rug: 'carpetCharcoal' }, { floor: 'concrete', facade: 'loft', shell: 'brickWhite' });
const juniper = tenant('juniper', 'Juniper Travel', 'Journeys planned by people who have been', 'wave', ['teal', 'blush'], { wood: 'walnut', seat: 'teal', sofa: 'terracotta', screen: 'mint', rug: 'carpetSand' }, { floor: 'plankWalnut', wall: 'wallSand' });
const floor1 = () => {
  const L = typical(1);
  half(L, 'W', marlow, (s) => {
    s.room('director', 'Director', 0, 0, 5.2, 4.8, { walls: 'SE', glass: 'S', doors: { S: 4.2 }, floor: 'plankOak' }).room('claims', 'Claims meeting room', 5.2, 0, 11.4, 4.8, { walls: 'SE', glass: 'S', doors: { S: 6.4 }, short: 'Meeting' });
    s.zone('records', 'Records', 11.4, 0, 15.79, 9.4).zone('floor', 'Underwriting', 0, 4.8, 11.4, 18.4).zone('pantry', 'Pantry', 11.4, 9.4, 15.79, 16.1, { floor: 'plankOak' }).zone('front', 'Reception', 8, 18.4, 15.79, 26, { floor: 'plankOak' }).zone('lounge', 'Client lounge', 0, 18.4, 8, 26, { floor: 'plankOak' }).zone('link', 'Print corner', 11.4, 16.1, 15.79, 18.4);
    s.exec(2.5, 2.1, 'S', { chair: 'task' }).plant(0.5, 4.2, { kind: 'fig' }).cabinet(5.1, 1.4, 'W', { w: 1.6 }).meeting(8.2, 2.3, { w: 2.8, d: 1.2, shape: 'race' }).tv(11.3, 2.3, 'W', { show: 'Dashboard' });
    s.bench(5.2, 7.6, { n: 5 }).bench(5.2, 11.4, { n: 5, computer: 'dual' }).bench(5.2, 15.2, { n: 5 }).plant(0.5, 17.6, { kind: 'dragon' }).plant(10.6, 5.6, { kind: 'rubber' });
    s.cabinet(13.4, 0.15, 'S', { w: 3.2, h: 1.9 }).cabinet(11.55, 7.2, 'E', { w: 2.2 }).art(11.48, 2.3, 'E', { seed: 4 }).kitchen(15.7, 12.6, 'W', { w: 4.2 }).cafe(12.6, 11.4).cafe(12.6, 14.2, { n: 2 }).copier(15.7, 17.2, 'W').planter(11.4, 17.3, 'E', { w: 1.8 });
    s.reception(11.3, 22.4, 'E').plant(8.6, 25.3, { kind: 'palm' }).soft(13.2, 25.1, 'N', { seats: 3 }).lounge(3.2, 22.4, { group: 'facing' }).shelves(8, 21.2, 'E', { w: 3.4, h: 1.2 }).plant(0.6, 25.3, { kind: 'monstera' }).rack(7.6, 18.6, 'S');
  });
  pair(L, northlight, juniper, (s) => {
    s.zone('studio', 'Studio floor', 0, 0, 9.4, 9.4).room('edit', 'Edit suite', 9.4, 0, 15.79, 5.6, { walls: 'WS', doors: { S: 10.6 }, finish: 'wallCharcoal', floor: 'carpetCharcoal' }).zone('team', 'Producers', 9.4, 5.6, 15.79, 16.13).zone('wardrobe', 'Wardrobe and lounge', 0, 9.4, 9.4, 16.13, { floor: 'plankPale', short: 'Wardrobe' });
    s.backdrop(2.3, 2.4, 'S').backdrop(6.4, 2.4, 'S', { colour: 'sky' }).softbox(0.7, 4.3, 0.5).softbox(4.35, 4.6, -0.4).softbox(8.4, 4.4, -0.6).tripod(2.3, 5.6, 'N').tripod(6.4, 5.8, 'N').crates(1.2, 8.4).soft(6.6, 8, 'N', { style: 'stool' }).table(7.7, 7.6, { round: true, w: 0.5 });
    s.bench(12.4, 1, { n: 3, sides: 1, w: 1.6, computer: 'wide', show: ['Timeline', 'Canvas'], chair: 'ribbed', screens: false }).art(9.5, 3, 'E', { seed: 8, w: 1, h: 0.7 }).moodboard(13.2, 5.7, 'S', { w: 3 }).teamtable(12.1, 9.4, { n: 2, chair: 'shell', computer: 'laptop' }).kitchen(15.7, 12.8, 'W', { w: 3.4 }).plant(9.9, 7.2, { kind: 'snake' });
    s.rail(1.2, 11.2, 'E').rail(2.4, 11.2, 'E').mannequin(1, 13.4, { colour: 'mustard' }).shelves(6.4, 9.7, { w: 2.6, h: 1.2 }).lounge(5.7, 12.9, { group: 'poufs' }).plant(0.7, 15.3, { kind: 'palm' });
  }, (s) => {
    s.zone('advice', 'Advice desks', 0, 0, 9, 8.17).zone('arrivals', 'Arrivals lounge', 9, 0, 15.79, 8.17, { short: 'Arrivals' }); s.wall(9, 0.1, 9, 4.4, { finish: 'wallClay' });
    s.exec(1.6, 2.1, 'S', { w: 1.6, computer: 'laptop', show: 'Map', chair: 'shell' }).exec(4.5, 2.1, 'S', { w: 1.6, show: 'Map', chair: 'shell' }).exec(7.3, 2.1, 'S', { w: 1.6, computer: 'laptop', show: 'Map', chair: 'shell' }).exec(3, 6.3, 'N', { w: 1.6, show: 'Map', chair: 'shell' }).globe(6.2, 6.6).plant(0.5, 7.6, { kind: 'palm' }).cabinet(8.9, 7.1, 'W', { w: 1.5 });
    s.clocks(9.1, 2.4, 'E', { cities: ['Lisbon', 'Nairobi', 'Kyoto', 'Lima'], w: 2 }).lounge(11.9, 2.6, { group: 'circle', style: 'slat' }).soft(11, 7.4, 'N', { style: 'slat', seats: 3 }).rack(13.2, 7.6, 'N').plant(15.1, 7.5, { kind: 'olive' }).plant(15.1, 0.7, { kind: 'monstera' });
  });
  return L;
};

/* ---------- 2: interiors on half concrete, half timber (reference 2); recruiters on the diagonal (reference 7) ---------- */
const fernhill = tenant('fernhill', 'Fernhill Interiors', 'Rooms with something growing in them', 'leaf', ['bottle', 'sage'], { wood: 'birch', seat: 'charcoal', sofa: 'cream', cushion: 'sage', screen: 'cream', rug: 'carpetSand', counter: 'whiteTop' }, { floor: 'concrete', metal: 'charcoal' });
const copperline = tenant('copperline', 'Copperline Recruitment', 'The right person, the first time', 'cross', ['terracotta', 'cream'], { wood: 'oak', seat: 'burgundy', sofa: 'sand', screen: 'walnut', frame: 'ebony', rug: 'carpetRust' }, { floor: 'carpetSand', facade: 'bays', wall: 'wallSand' });
const floor2 = () => {
  const L = typical(2);
  half(L, 'W', fernhill, (s) => {
    s.room('oval', 'Oval room', 0, 0, 6.6, 6, { walls: 'SE', glass: 'SE', doors: { E: 4.9 } }).zone('spine', 'Concrete spine', 6.6, 0, 9.6, 19, { view: false }).zone('kitchen', 'Kitchen', 9.6, 0, 15.79, 8.8, { floor: 'plankPale' }).zone('west', 'Studio west', 0, 6, 6.6, 19, { short: 'Studio west' }).zone('east', 'Studio east', 9.6, 8.8, 15.79, 19, { floor: 'plankPale', short: 'Studio east' }).zone('lounge', 'Lounge', 0, 19, 9.6, 26).zone('front', 'Reception', 9.6, 19, 15.79, 26, { floor: 'plankPale' });
    s.meeting(3.3, 3, { shape: 'oval', w: 2.8, d: 1.5, n: 8 }).plant(0.6, 0.7, { kind: 'rubber' }).plant(0.6, 5.3, { kind: 'dragon' });
    s.island(12, 4.6, 'N', { w: 2.8 }).kitchen(15.7, 11.9, 'W', { w: 4.6 }).greenwall(15.7, 1.6, 'W', { w: 2.4 }).soft(12, 7.3, 'N', { style: 'bench', seats: 4 }).plant(10.1, 1.1, { kind: 'olive' }).cafe(12.2, 1.5, { n: 4 });
    s.bench(3.3, 10.2, 'E', { n: 3, screens: true, computer: 'laptop', show: ['Canvas', 'Drawing'] }).bench(3.3, 15.6, 'E', { n: 3, computer: 'laptop', show: ['Canvas', 'Drawing'] }).bench(11.8, 14.5, 'E', { n: 3, computer: 'imac', show: ['Canvas', 'Drawing'] }).planter(6.6, 10.3, 'E', { w: 3 }).planter(6.6, 15.4, 'E', { w: 3 });
    s.lounge(3.6, 22.8, { group: 'corner', style: 'block' }).soft(7.6, 21.6, 'W').soft(7.6, 23.8, 'W').plant(0.7, 19.7, { kind: 'monstera' }).plant(0.6, 25.3, { kind: 'palm' }).samples(15.7, 17.6, 'W').planter(11.2, 19, { w: 3 }).reception(12.3, 24.2, 'N').plant(9.9, 25.3, { kind: 'fig' }).plant(15.1, 25.3, { kind: 'palm' }).moodboard(15.7, 15.2, 'W', { w: 1.8 });
  });
  half(L, 'E', copperline, (s) => {
    s.zone('floor', 'Consultants', 0, 0, 11.6, 16.4).zone('cubicles', 'Call cubicles', 11.6, 0, 15.79, 9.6).zone('store', 'Files and print', 11.6, 9.6, 15.79, 16.4, { short: 'Files' }).room('interview-1', 'Interview room one', 0, 20.6, 4.2, 26, { walls: 'NE', glass: 'E', doors: { E: 22 }, short: 'Interview 1' }).room('interview-2', 'Interview room two', 4.2, 20.6, 8.4, 26, { walls: 'NE', glass: 'N', doors: { N: 7.4 }, short: 'Interview 2' }).zone('hall', 'Gallery', 0, 16.4, 8.4, 20.6, { view: false }).zone('front', 'Reception', 8.4, 16.4, 15.79, 26, { floor: 'chevronOak' });
    s.zigzag(5.2, 3, { n: 4, computer: ['laptop', 'monitor'], chair: 'loop' }).zigzag(5.2, 8, { n: 4, computer: ['monitor', 'laptop'], chair: 'loop' }).zigzag(5.2, 13, { n: 4, computer: ['laptop', 'monitor'], chair: 'loop' });
    s.cubicles(15.7, 11.6, 'W', { n: 3, computer: 'monitor', chair: 'loop' }).cabinet(13.4, 0.1, 'S', { w: 3, d: 0.5 }).soft(12.6, 5.6, 'E', { style: 'bench', seats: 2 }).shelves(11.7, 2.4, 'E', { w: 2.4, h: 1.2 }).copier(15.7, 15.4, 'W').lamp(0.5, 0.6).lamp(11, 0.6).lamp(11, 15.8).plant(0.6, 15.8, { kind: 'dragon' });
    s.meeting(2.1, 23.4, { shape: 'round', w: 1.1, n: 3, chair: 'sled' }).meeting(6.3, 23.4, { shape: 'round', w: 1.1, n: 3, chair: 'sled' }).art(2.1, 20.7, 'S', { seed: 7 }).art(4.3, 24.6, 'E', { seed: 2 }).soft(2, 17.3, 'S', { style: 'block', seats: 2 }).soft(5.6, 17.3, 'S', { style: 'block', seats: 2 }).table(3.8, 17.3, { round: true });
    s.curvedesk(11.2, 21.2, 'E').lounge(11.7, 24.4, { group: 'window', rug: false }).plant(15.1, 25.3, { kind: 'palm' }).plant(9, 17.2, { kind: 'fig' }).water(15.7, 16.9, 'W');
  });
  return L;
};

/* ---------- 3: architects, whole floor ---------- */
const harbour = tenant('harbour', 'Harbour and Hale Architects', 'Buildings that improve with weather', 'peak', ['charcoal', 'terracotta'], { wood: 'oak', seat: 'terracotta', sofa: 'stone', cushion: 'terracotta', screen: 'cream', frame: 'white', rug: 'carpetGrey', leather: 'tan' }, { floor: 'concreteWarm', facade: 'tall', metal: 'black' });
const floor3 = () => {
  const L = typical(3, { lobbyTo: 6.5 });
  whole(L, harbour, {
    west(s) {
      s.zone('drawing', 'Drawing hall', 0, 0, 11, 13.4).zone('plan', 'Plan chest', 11, 0, 15.79, 9.4, { short: 'Plan chest' }).zone('model', 'Model workshop', 0, 13.4, 8.6, 26, { floor: 'concreteDark', short: 'Models' }).zone('pinup', 'Pin-up space', 8.6, 13.4, 15.79, 26).zone('bar', 'Coffee bar', 11, 9.4, 15.79, 13.4, { view: false });
      s.drafting(4.2, 1.9, { n: 4 }).drafting(4.2, 4.9, { n: 4 }).drafting(4.2, 7.9, { n: 4 }).bench(4.6, 11.4, { n: 5, sides: 1, computer: 'wide', show: ['Drawing'], chair: 'loop' }).plant(10.2, 0.7, { kind: 'olive' }).plant(10.3, 12.4, { kind: 'fig' }).plotter(13.2, 0.1, 'S').cabinet(15.7, 1.2, 'W', { w: 1.8, d: 0.55, h: 0.95 }).samples(11.2, 6.2, 'E');
      s.model(2.2, 15.6).model(6, 15.6).cutting(4, 19.3).workbench(0.2, 22.6, 'E').printer3d(1, 25.2).printer3d(2.2, 25.2).shelves(8.6, 20.8, 'E', { w: 4, h: 1.9 }).soft(5.6, 21.2, 'N', { style: 'stool' }).workbench(5.4, 25.8, 'N');
      s.wall(11.6, 15.2, 11.6, 20.4, { finish: 'wallCharcoal' }); s.moodboard(11.7, 17.8, 'E', { w: 4.6 }).moodboard(11.5, 17.8, 'W', { w: 4.6, felt: 'sage' }).kitchen(15.7, 11.9, 'W', { w: 3.6 }).tiers(12, 25.9, 'N', { w: 4.8 }).board(13.9, 21.6, 'S').soft(13.6, 15.2, 'S', { style: 'pouf' }).soft(14.6, 15.9, 'S', { style: 'pouf' });
    },
    east(s) {
      s.room('board', 'Long room', 0, 0, 8.4, 5.4, { walls: 'SE', glass: 'S', doors: { S: 7.2 }, floor: 'plankOak' }).room('partner', 'Partners’ room', 8.4, 0, 15.79, 5.4, { walls: 'S', glass: 'S', doors: { S: 9.4 }, floor: 'plankOak' }).zone('teams', 'Project teams', 0, 5.4, 11.4, 19.4).zone('materials', 'Material library', 11.4, 5.4, 15.79, 16.1, { short: 'Materials' }).zone('court', 'Reading court', 0, 19.4, 9, 26, { floor: 'plankOak' }).zone('print', 'Print and post', 9, 19.4, 15.79, 26, { view: false }).zone('pass', 'Passage', 11.4, 16.1, 15.79, 19.4, { view: false });
      s.meeting(4, 2.6, { w: 4.6, d: 1.3, chair: 'sled' }).tv(8.3, 2.6, 'W', { show: 'Drawing', w: 1.6 }).exec(11, 2.4, 'S', { w: 1.9, show: 'Drawing', computer: 'wide' }).exec(13.9, 2.4, 'S', { w: 1.9, show: 'Drawing', visitors: 0 });
      s.bench(5.2, 8.4, { n: 5, computer: 'wide', show: ['Drawing', 'Canvas'], chair: 'loop', legs: 'trestle', w: 1.6 }).bench(5.2, 12.4, { n: 5, computer: 'wide', show: ['Drawing', 'Document'], chair: 'loop', legs: 'trestle', w: 1.6 }).bench(5.2, 16.4, { n: 5, computer: 'dual', show: ['Drawing'], chair: 'loop', legs: 'trestle', w: 1.6 });
      s.samples(15.7, 11.2, 'W').samples(15.7, 14, 'W').cutting(12.8, 9.8, 'E'); s.lounge(3.2, 22.9, { group: 'library', style: 'chesterfield' }).shelves(6.9, 21, 'E', { w: 3, h: 1.5 }).shelves(7.9, 24.3, { w: 1.9, h: 1.5 }); s.globe(6.4, 25.2).copier(11, 25.9, 'N').plotter(13.2, 25.9, 'N').plant(0.6, 19.9, { kind: 'olive' }).cafe(11.4, 21.8).plant(15, 17, { kind: 'dragon' });
    },
    front(s) { s.zone('front', 'Reception', -3.71, 0, 3.71, 6.5); s.reception(0.2, 4.6, 'N', { w: 3, computer: 'wide' }).model(-2.4, 1.6, 'E').plant(3.1, 5.9, { kind: 'olive' }).plant(3.1, 0.7, { kind: 'snake' }).soft(-2.9, 4.9, 'E', { style: 'slat', seats: 2 }); },
  });
  return L;
};

/* ---------- 4: robotics workshop, learning centre ---------- */
const kestrel = tenant('kestrel', 'Kestrel Robotics', 'Machines with good manners', 'hex', ['orange', 'charcoal'], { wood: 'greyTop', seat: 'orange', sofa: 'charcoal', screen: 'orange', cushion: 'orange', rug: 'carpetCharcoal' }, { floor: 'concreteDark', facade: 'loft', shell: 'concreteWall', wall: 'wall' });
const atlas = tenant('atlas', 'Little Atlas Learning', 'Languages and maps for curious adults', 'grid', ['cobalt', 'mustard'], { wood: 'birch', seat: 'mustard', sofa: 'sky', cushion: 'mustard', screen: 'sky', rug: 'carpetBlush' }, { floor: 'plankPale', facade: 'bays' });
const floor4 = () => {
  const L = typical(4);
  half(L, 'W', kestrel, (s) => {
    s.zone('cell', 'Test cell', 0, 0, 9, 9.6).room('server', 'Simulation room', 9, 0, 15.79, 6.2, { walls: 'WS', glass: 'W', doors: { S: 13.4 }, short: 'Simulation' }).zone('bench', 'Workshop', 0, 9.6, 9, 18).zone('firmware', 'Firmware', 9, 6.2, 15.79, 16.1).zone('lounge', 'Pit stop', 0, 18, 9, 26).zone('front', 'Reception', 9, 16.1, 15.79, 26);
    s.robot(2.2, 2.6).robot(6, 2.6, 'W').robot(4.1, 6.8, 'N'); s.column(0.5, 9.6).column(8.8, 9.6).servers(13, 0.1, 'S').servers(10.6, 0.1, 'S', {}).crescent(12.4, 4.3, { n: 2, r: 3.4, computer: 'triple', show: ['Code', 'Dashboard'] });
    s.workbench(0.1, 11.6, 'E').workbench(0.1, 14.2, 'E').workbench(0.1, 16.7, 'E').cutting(4.4, 12.2).cutting(4.4, 15.4).printer3d(7.6, 11).printer3d(7.6, 12).printer3d(7.6, 13).crates(7.6, 15.6, 'E').bench(11.8, 9.2, { n: 3, high: true, legs: 'lift', computer: 'dual', show: ['Code'], colour: 'orange' }).bench(11.8, 13.4, { n: 3, legs: 'lift', computer: 'dual', show: ['Code', 'Code', 'Drawing'], chair: 'loop' });
    s.pingpong(3.4, 20.6).soft(2, 24.6, 'N', { style: 'beanbag' }).soft(3.4, 24.9, 'N', { style: 'beanbag' }).soft(4.8, 24.6, 'N', { style: 'beanbag' }).arcade(8.9, 24.9, 'W').arcade(8.9, 23.8, 'W').reception(11.6, 21.8, 'E', { computer: 'wide' }); s.lockers(15.7, 17.6, 'W', { w: 2 }).plant(15.1, 25.3, { kind: 'snake' }).plant(9.8, 25.3, { kind: 'dragon' }).soft(12.6, 25.2, 'N', { style: 'block', seats: 2 }).vending(8.9, 19, 'W').vending(8.9, 20, 'W');
  });
  half(L, 'E', atlas, (s) => {
    s.room('class-a', 'Classroom Lisbon', 0, 0, 8.4, 8, { walls: 'SE', glass: 'E', doors: { E: 7 }, short: 'Lisbon', floor: 'carpetBlush' }).room('class-b', 'Classroom Quito', 0, 8, 8.4, 15.6, { walls: 'SE', glass: 'E', doors: { E: 14.6 }, short: 'Quito', floor: 'carpetSand' }).zone('teachers', 'Teachers’ desks', 8.4, 0, 15.79, 9.4, { short: 'Teachers' }).zone('kitchen', 'Kitchen', 8.4, 9.4, 15.79, 16.1).zone('library', 'Story library', 0, 15.6, 8.4, 26, { short: 'Library' }).zone('front', 'Reception', 8.4, 16.1, 15.79, 26);
    s.classroom(4, 4.6, { rows: 3, cols: 3 }); s.board(2.2, 0.9).board(5.6, 0.9).classroom(4, 12.2, { rows: 3, cols: 3 }).whiteboard(4.2, 8.1, 'S', { w: 3 }).podium(7.4, 8.9);
    s.trio(12.1, 2.6, { chair: 'shell', computer: 'laptop' }).bench(12.1, 6.6, { n: 2, chair: 'shell', computer: 'imac' }).kitchen(15.7, 12.2, 'W', { w: 4 }).island(11.6, 12.4, 'W', { w: 2.4 }).lockers(8.5, 11.6, 'E', { w: 2.4, front: 'sky' });
    s.shelves(2.4, 16.1, { w: 3.6, h: 1.5 }).shelves(2.4, 18.4, { w: 3.6, h: 1.5 }).lounge(3, 21.2, { group: 'beanbags' }).tiers(3, 25.9, 'N', { w: 5 }).globe(6.8, 17).soft(7.4, 20.4, 'W', { style: 'tub' }).soft(7.4, 22.2, 'W', { style: 'tub' }).reception(11.8, 21.4, 'E').plant(9, 25.2, { kind: 'monstera' }).plant(15.1, 25.3, { kind: 'palm' }).soft(12.4, 25.2, 'N', { style: 'bench', seats: 3 }).plant(9, 16.8, { kind: 'fig' });
  });
  return L;
};

/* ---------- 5: brewery head office, talent agency, bookkeepers ---------- */
const saltmarsh = tenant('saltmarsh', 'Saltmarsh Brewing', 'Small batches from the estuary', 'wave', ['mustard', 'charcoal', 'black'], { wood: 'walnut', seat: 'tan', sofa: 'leather', leather: 'tan', cushion: 'mustard', screen: 'walnut', rug: 'carpetRust', counter: 'ebony' }, { floor: 'plankDark', facade: 'loft', shell: 'brickRed', wall: 'wallSand' });
const ovation = tenant('ovation', 'Ovation Talent', 'Actors, singers and one magician', 'ring', ['plum', 'blush'], { wood: 'walnut', seat: 'plum', sofa: 'plum', cushion: 'blush', screen: 'blush', rug: 'carpetPlum' }, { floor: 'chevronWalnut', wall: 'wallBlush' });
const ledger = tenant('ledger', 'Pocket Ledger', 'Books balanced by Friday', 'bars', ['bottle', 'mint'], { wood: 'oak', seat: 'bottle', sofa: 'mint', screen: 'mint', rug: 'carpetGreen' }, { floor: 'carpetGreen' });
const floor5 = () => {
  const L = typical(5);
  half(L, 'W', saltmarsh, (s) => {
    s.room('tasting', 'Tasting room', 0, 0, 9.4, 6.6, { walls: 'SE', glass: 'S', doors: { S: { at: 4.7, double: true, w: 0.9 } } }).zone('lab', 'Recipe bench', 9.4, 0, 15.79, 9.4, { floor: 'concreteDark' }).zone('sales', 'Sales floor', 0, 6.6, 9.4, 18.2, { short: 'Sales' }).zone('bar', 'The long bar', 9.4, 9.4, 15.79, 18.2, { short: 'Long bar' }).zone('snug', 'Snug', 0, 18.2, 8, 26).zone('front', 'Reception', 8, 18.2, 15.79, 26);
    s.meeting(4.4, 3.2, { w: 5.2, d: 1.3, chair: 'shell', laptop: false }).pendants(4.4, 3.2, { n: 4, gap: 1.3 }).plant(0.6, 0.7, { kind: 'dragon' }).art(9.3, 3.2, 'W', { seed: 6, w: 1.1, h: 0.7 }).labbench(12.4, 2.2, { n: 2, computer: null, chair: 'task', props: false }).freezer(9.6, 7, 'E').shelves(11.6, 6.9, 'E', { w: 2.6, h: 1.5, steel: true });
    s.teamtable(4.6, 9.8, { n: 4, chair: 'loop', computer: 'laptop', show: ['Map', 'Spreadsheet'] }).teamtable(4.6, 14, { n: 4, chair: 'loop', computer: 'laptop', show: ['Spreadsheet', 'Dashboard'] }).column(0.5, 12).column(8.8, 12).kitchen(15.7, 12.7, 'W', { w: 5.4, front: 'ebony' }).island(12.6, 12.7, 'W', { w: 4.6, n: 6 }).pendants(12.6, 12.7, 'W', { n: 4, gap: 1.1 }).pool(3, 20.4).lounge(3.1, 23.9, { group: 'library', style: 'chesterfield', rug: false });
    s.reception(11.2, 21.6, 'E').shelves(8, 21.8, 'E', { w: 3, h: 1.5 }).plant(8.6, 25.3, { kind: 'rubber' }).plant(15.1, 25.3, { kind: 'olive' }).soft(12.2, 25.1, 'N', { style: 'chesterfield', seats: 3 }).cafe(12.2, 17);
  });
  pair(L, ovation, ledger, (s) => {
    s.room('stage', 'Audition room', 0, 0, 7, 7.4, { walls: 'SE', doors: { S: 5.8 }, floor: 'plankDark', finish: 'wallPlum' }).zone('agents', 'Agents', 7, 0, 15.79, 9.2).zone('salon', 'Salon', 0, 7.4, 7, 16.13).zone('front', 'Reception', 7, 9.2, 15.79, 16.13);
    s.piano(6.9, 2.4, 'W').mic(3.2, 2.4).tripod(3.2, 4.6, 'N').softbox(1.2, 1.2, 0.6).soft(1.5, 6.5, 'N', { style: 'tub' }).soft(3.1, 6.5, 'N', { style: 'tub' }); s.pinwheel(10.2, 2.6, { chair: 'ribbed', show: ['Document', 'Timeline'] }).pinwheel(10.2, 6.9, { chair: 'ribbed', show: ['Document', 'Timeline'] }).cabinet(15.7, 5.9, 'W', { w: 1.6 }).plant(13.9, 0.6, { kind: 'palm' });
    s.lounge(3.3, 10.6, { group: 'tub' }).booth(2.1, 14.6).cafe(5.4, 14.4, { n: 2 }).reception(13, 11.5, 'S', { w: 2.4 }).kitchen(15.7, 13.6, 'W', { w: 3 }).plant(7.7, 9.9, { kind: 'dragon' }).art(1.6, 7.5, 'S', { seed: 9 }).art(3.4, 7.5, 'S', { seed: 12 }).soft(8.1, 13, 'E', { style: 'tub' });
  }, (s) => {
    s.zone('books', 'Ledgers', 0, 0, 10.4, 8.17).zone('front', 'Front desk', 10.4, 0, 15.79, 8.17);
    s.ucluster(2.6, 2.2, { chair: 'loop', show: ['Spreadsheet'] }).ucluster(7.2, 2.2, { chair: 'loop', show: ['Spreadsheet', 'Dashboard'] }).ucluster(2.6, 6, { chair: 'loop', show: ['Spreadsheet'] }).ucluster(7.2, 6, { chair: 'loop', show: ['Dashboard', 'Spreadsheet'] }).shelves(10.3, 4, 'E', { w: 3, h: 1.5 }).safe(11, 0.2, 'S').meeting(12.6, 2.3, { shape: 'round', w: 1.2, n: 4, chair: 'loop' }).soft(12.6, 7.4, 'N', { seats: 3 }).plant(15.1, 7.5, { kind: 'fig' }).plant(11, 7.5, { kind: 'snake' });
  });
  return L;
};

/* ---------- 6: support centre in a honeycomb ---------- */
const meridian = tenant('meridian', 'Meridian Support', 'Somebody always picks up', 'hex', ['teal', 'mustard'], { wood: 'whiteTop', seat: 'teal', sofa: 'sky', cushion: 'mustard', screen: 'teal', frame: 'white', rug: 'carpetTeal' }, { floor: 'carpetTeal', facade: 'ribbon' });
const floor6 = () => {
  const L = typical(6, { lobbyTo: 6.5 }), hive = { computer: 'dual', show: ['Dashboard', 'Document', 'Map'], chair: 'loop' };
  whole(L, meridian, {
    west(s) {
      s.zone('hive', 'West hive', 0, 0, 12.4, 19.2).zone('side', 'Supervisors', 12.4, 0, 15.79, 19.2).zone('garden', 'Quiet garden', 0, 19.2, 15.79, 26, { floor: 'plankPale' });
      for (const [u, v] of [[2.4, 2.4], [6.2, 2.4], [10, 2.4], [4.3, 6.1], [8.1, 6.1], [2.4, 9.8], [6.2, 9.8], [10, 9.8], [4.3, 13.5], [8.1, 13.5], [2.4, 17.1], [6.2, 17.1], [10, 17.1]]) s.trio(u, v, hive);
      s.plant(0.6, 6.1, { kind: 'dragon' }).plant(0.6, 13.5, { kind: 'dragon' }).plant(11.7, 6.1, { kind: 'snake' }).plant(11.7, 13.5, { kind: 'snake' }); s.cubicles(15.7, 12.2, 'W', { n: 3, computer: 'dual', show: ['Dashboard'], chair: 'loop' }).tv(15.7, 1.6, 'W', { w: 1.8, show: 'Dashboard' }).lockers(15.7, 18, 'W', { w: 2 });
      s.lounge(3, 22.7, { group: 'circle', style: 'tub' }).curve(7.4, 23.6, 'S', { r: 1.6, sweep: 3, colour: 'mint' }).soft(7.4, 23.1, 'S', { style: 'daybed' }).curve(11.4, 23.6, 'S', { r: 1.6, sweep: 3, colour: 'mint' }).soft(11.4, 23.1, 'S', { style: 'daybed' }).planter(5.1, 20, { w: 2 }).planter(9.4, 20, { w: 2 }).plant(14.9, 25.2, { kind: 'palm' }).plant(0.6, 25.3, { kind: 'palm' });
    },
    east(s) {
      s.zone('hive', 'East hive', 0, 0, 9, 19.2).room('training', 'Training room', 9, 0, 15.79, 7.2, { walls: 'WS', glass: 'W', doors: { W: 6 }, floor: 'carpetGrey' }).zone('kitchen', 'Kitchen', 9, 7.2, 15.79, 19.2, { floor: 'plankPale' }).zone('phones', 'Phone booths', 0, 19.2, 7, 26, { floor: 'plankPale' }).zone('games', 'Break-out', 7, 19.2, 15.79, 26, { floor: 'plankPale' });
      for (const [u, v] of [[2.4, 2.4], [6.2, 2.4], [4.3, 6.1], [2.4, 9.8], [6.2, 9.8], [4.3, 13.5], [2.4, 17.1], [6.2, 17.1]]) s.trio(u, v, hive);
      s.classroom(12.2, 4.3, { rows: 3, cols: 2 }).board(12.2, 0.9).plant(0.6, 6.1, { kind: 'monstera' }).plant(0.6, 13.5, { kind: 'monstera' }).plant(8.2, 6.1, { kind: 'rubber' }).kitchen(15.7, 12.4, 'W', { w: 5 }).island(12.2, 12.4, 'W', { w: 3.4 }).cafe(10.6, 15.9, { n: 4 }).cafe(13.6, 16.6, { n: 4 }).cafe(10.6, 9);
      s.phones(3.4, 19.5, 'S', { n: 5 }).soft(3, 24.8, 'N', { style: 'booth', seats: 2 }); s.pingpong(10.2, 23).soft(13.8, 24.6, 'N', { style: 'beanbag' }).soft(12.9, 25.3, 'N', { style: 'beanbag' }); s.plant(7.6, 25.3, { kind: 'palm' });
    },
    front(s) { s.zone('front', 'Reception', -3.71, 0, 3.71, 6.5); s.curvedesk(0, 4.4, 'N').plant(-3.1, 5.8, { kind: 'palm' }).plant(3.1, 5.8, { kind: 'palm' }).plant(-3.1, 0.7, { kind: 'snake' }); },
  });
  return L;
};

/* ---------- 7: Bayview, the original office, beside its solicitors ---------- */
const quayside = tenant('quayside', 'Quayside Legal', 'Property, maritime and family law', 'bars', ['burgundy', 'sand'], { wood: 'walnut', seat: 'burgundy', sofa: 'leather', leather: 'burgundy', cushion: 'sand', screen: 'walnut', rug: 'carpetRust', pot: 'charcoal' }, { floor: 'chevronWalnut', facade: 'bays', wall: 'wallSand', metal: 'ochre' });
const floor7 = () => {
  const L = typical(7, { core: { east: false } });
  half(L, 'W', quayside, (s) => {
    for (const [i, v] of [0, 5, 10, 15].entries()) { s.room(`partner-${i + 1}`, `Partner ${['one', 'two', 'three', 'four'][i]}`, 0, v, 5.4, v + 5, { walls: 'SE', glass: 'E', doors: { E: v + 4.1 }, short: `Partner ${i + 1}`, floor: 'carpetRust' }); s.exec(2.5, v + 2.2, 'S', { w: 1.9, show: 'Document', computer: ['imac', 'monitor', 'imac', 'laptop'][i] }).plant(0.5, v + 4.4, { kind: ['fig', 'dragon', 'rubber', 'olive'][i] }).cabinet(4.2, v + 0.14, 'S', { w: 1.3, top: false }); if (i) s.art(1.6, v + 0.12, 'S', { seed: i + 2 }); }
    s.zone('library', 'Law library', 5.4, 0, 15.79, 7.2).zone('clerks', 'Clerks', 5.4, 7.2, 15.79, 16.1, { floor: 'carpetRust' }).zone('hall', 'Long hall', 5.4, 16.1, 15.79, 20, { view: false }).room('board', 'Chambers', 0, 20, 9, 26, { walls: 'NE', glass: 'E', doors: { E: 21.2 }, floor: 'carpetRust' }).zone('front', 'Reception', 9, 20, 15.79, 26);
    for (const v of [1, 2.9, 4.8]) s.shelves(9, v, { w: 4.8, h: 1.9 }); s.soft(13.2, 1.1, 'S', { style: 'chesterfield', seats: 2 }).soft(13.2, 3.3, 'N', { style: 'chesterfield', seats: 2 }).table(13.2, 2.2, { w: 1, d: 0.5, h: 0.42 }).lamp(14.9, 1).globe(13, 6).bench(10, 9.6, { n: 3, computer: 'monitor', show: ['Document'], storage: true }).bench(10, 13.4, { n: 3, computer: 'monitor', show: ['Document'], storage: true }).cabinet(15.7, 11.4, 'W', { w: 3, h: 1.9 }).copier(15.7, 14.6, 'W');
    s.meeting(4.3, 23.2, { w: 5, d: 1.5, shape: 'boat', chair: 'exec' }).tv(4.3, 20.1, 'S', { show: 'Document' }).plant(0.6, 20.7, { kind: 'palm' }).reception(11.6, 23.6, 'E').safe(6, 17.9, 'E').soft(12.6, 17, 'S', { style: 'chesterfield', seats: 3 }).plant(15.1, 17, { kind: 'fig' }).plant(9.8, 25.3, { kind: 'dragon' }).plant(15.1, 25.3, { kind: 'olive' });
  });
  bayview(L); return L;
};

/* ---------- 8: fashion house, telehealth clinic, ceramics ---------- */
const thistle = tenant('thistle', 'Thistle and Thread', 'Clothes cut to last', 'cross', ['blush', 'burgundy', 'charcoal'], { wood: 'birch', seat: 'blush', sofa: 'blush', cushion: 'burgundy', screen: 'cream', frame: 'white', rug: 'carpetBlush', metal: 'ochre' }, { floor: 'plankPale', facade: 'tall', wall: 'wall', metal: 'ochre' });
const larkspur = tenant('larkspur', 'Larkspur Health', 'See a doctor before lunch', 'leaf', ['cobalt', 'mint'], { wood: 'birch', seat: 'sky', sofa: 'mint', cushion: 'sky', screen: 'sky', frame: 'white', rug: 'carpetTeal' }, { floor: 'plankPale', wall: 'wallSky' });
const kiln = tenant('kiln', 'Bright Kiln Ceramics', 'Plates you will fight over', 'half', ['terracotta', 'blush'], { wood: 'oak', seat: 'terracotta', sofa: 'cream', screen: 'cream', rug: 'carpetSand', pot: 'terracotta' }, { floor: 'concreteWarm', wall: 'wallClay' });
const floor8 = () => {
  const L = typical(8);
  half(L, 'W', thistle, (s) => {
    s.zone('atelier', 'Atelier', 0, 0, 10.4, 11.4).room('archive', 'Sample archive', 10.4, 0, 15.79, 6.4, { walls: 'WS', glass: 'S', doors: { S: 11.6 }, short: 'Archive' }).zone('design', 'Design desks', 0, 11.4, 10.4, 18.6, { short: 'Design' }).zone('pantry', 'Tea room', 10.4, 6.4, 15.79, 18.6).zone('runway', 'Showroom', 0, 18.6, 9.6, 26, { floor: 'terrazzo' }).zone('front', 'Reception', 9.6, 18.6, 15.79, 26, { floor: 'terrazzo' });
    s.cutting(3, 2.2).cutting(7.2, 2.2).cutting(3, 6.2).cutting(7.2, 6.2).mannequin(0.7, 4.2).mannequin(5.1, 4.2, { colour: 'blush' }).mannequin(9.4, 4.2, { colour: 'sage' }).bench(5, 9.6, { n: 5, sides: 1, computer: 'none', chair: 'shell', props: false, screens: false }).mannequin(9.5, 9.4).rail(11.4, 1.6, 'E').rail(12.6, 1.6, 'E').rail(13.8, 1.6, 'E'); s.lockers(10.5, 4.2, 'E', { w: 2 });
    s.bench(3.4, 14.6, { n: 3, computer: 'imac', show: ['Canvas'], chair: 'shell', legs: 'trestle' }).moodboard(10.3, 5, 'W', { w: 2.4, felt: 'blush' }).board(8.2, 13, 'S'); s.soft(8.3, 15.4, 'W', { style: 'tub' }).plant(8.8, 17.4, { kind: 'olive' }).kitchen(15.7, 12.4, 'W', { w: 3.8 }).cafe(12.5, 10.4).cafe(12.5, 13.6).shelves(12.6, 16.6, { w: 2.6, h: 1.5 });
    s.rug(4, 22.4, { w: 1.6, d: 6.4 }).soft(1.4, 20.6, 'E', { style: 'pouf' }).soft(1.4, 21.8, 'E', { style: 'pouf' }).soft(1.4, 23, 'E', { style: 'pouf' }).soft(1.4, 24.2, 'E', { style: 'pouf' }).mannequin(6.2, 20.2, { colour: 'burgundy' }).mannequin(6.2, 22, { colour: 'mustard' }).mannequin(6.2, 23.8, { colour: 'cobalt' }).rail(8.4, 21, 'E').rail(8.4, 23.4, 'E').reception(12, 22, 'E', { w: 2.4 }).soft(12.4, 25.2, 'N', { style: 'tub', seats: 2 }).plant(15.1, 25.3, { kind: 'palm' }).plant(9.9, 25.3, { kind: 'monstera' });
  });
  pair(L, larkspur, kiln, (s) => {
    for (let i = 0; i < 4; i++) { const u = i * 2.9; s.room(`consult-${i + 1}`, `Consulting room ${i + 1}`, u, 0, u + 2.9, 4.4, { walls: 'SE', glass: 'S', doors: { S: u + 2.1 }, short: `Room ${i + 1}`, floor: 'mosaic' }); s.bench(u + 1.3, 1.1, { n: 1, sides: 1, w: 1.5, computer: 'wide', show: ['Document', 'Lab'], chair: 'loop', screens: false }).soft(u + 0.75, 3.4, 'N', { style: 'tub' }); }
    s.zone('team', 'Care team', 0, 4.4, 9, 12).zone('store', 'Dispensary', 11.6, 0, 15.79, 6.6).zone('mid', 'Kitchen', 9, 6.6, 15.79, 12).zone('gap', 'Hall', 9, 4.4, 11.6, 6.6, { view: false }).zone('calm', 'Waiting garden', 0, 12, 15.79, 16.13, { short: 'Waiting' });
    s.cabinet(14, 0.12, 'S', { w: 3, h: 1.9 }).freezer(15.7, 5.6, 'W').ring(4.4, 8.3, { n: 7, r: 1.9, computer: 'laptop', show: ['Document', 'Lab'], chair: 'shell' }).plant(0.6, 5.2, { kind: 'palm' }).plant(0.6, 11.4, { kind: 'fig' }).kitchen(15.7, 10.7, 'W', { w: 3 }).cafe(11.4, 9.6).lounge(3.1, 14.2, { group: 'benches', style: 'bench', rug: false }).aquarium(6.6, 13.2, 'E').reception(13.3, 13.5, 'S', { w: 2.4 }); s.planter(8, 12.4, { w: 2 }).plant(15.1, 15.4, { kind: 'monstera' });
  }, (s) => {
    s.zone('making', 'Making table', 0, 0, 8.6, 8.17, { short: 'Making' }).zone('shop', 'Showroom', 8.6, 0, 15.79, 8.17, { floor: 'plankOak' }); s.wall(8.6, 3.2, 8.6, 8.1, { finish: 'wallClay' });
    s.cutting(3.4, 2.4).soft(2.4, 3.6, 'N', { style: 'stool' }).soft(3.4, 3.6, 'N', { style: 'stool' }).soft(4.4, 3.6, 'N', { style: 'stool' }).shelves(7.6, 1.2, { w: 1.6, h: 1.5 }).workbench(8.5, 5.8, 'W').bench(2.6, 6.6, { n: 3, sides: 1, computer: 'laptop', show: ['Canvas', 'Spreadsheet'], chair: 'shell', screens: false }); s.shelves(0.5, 2.4, 'E', { w: 2.4, h: 1.5, steel: true });
    s.display(11, 1.6); s.shelves(8.95, 5.8, 'E', { w: 3.2, h: 1.5 }).table(12, 4.6, { round: true, w: 1.2, h: 0.74, name: 'Show table', note: 'Laid for six, every piece from one kiln.' }).display(12.4, 7.3).soft(13.8, 1.3, 'S', { style: 'slat', seats: 2 }).plant(15.1, 7.5, { kind: 'olive' }).plant(9.2, 0.7, { kind: 'snake' });
  });
  return L;
};

export const LOW = { 1: floor1, 2: floor2, 3: floor3, 4: floor4, 5: floor5, 6: floor6, 7: floor7, 8: floor8 };
