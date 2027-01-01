// Floors 9 to 16. In a wing, u runs from the façade (0) to the core (15.7) and v from north (0) to south (26).
import { half, pair, typical, whole } from '../plate.js';
import { tenant } from './tenant.js';

/* ---------- 9: laboratories ---------- */
const tidepool = tenant('tidepool', 'Tidepool Biosciences', 'Medicines from the shoreline', 'dot', ['teal', 'mint'], { wood: 'whiteTop', seat: 'sky', sofa: 'mint', cushion: 'teal', screen: 'mint', frame: 'white', rug: 'carpetTeal', counter: 'greyTop' }, { floor: 'mosaic', facade: 'ribbon' });
const floor9 = () => {
  const L = typical(9, { lobbyTo: 6.5 }), bench = { computer: ['laptop', 'none', 'monitor'], show: ['Lab'], chair: 'task', props: false };
  whole(L, tidepool, {
    west(s) {
      s.room('wet', 'Wet lab', 0, 0, 12, 12.6, { walls: 'SE', glass: 'SE', doors: { E: 11.4, S: 2 } }).room('cold', 'Cold store', 12, 0, 15.79, 3.4, { walls: 'WS', doors: { S: 12.9 }, floor: 'concreteDark' }).zone('hall', 'Lab corridor', 12, 3.4, 15.79, 12.6, { view: false }).room('culture', 'Culture room', 0, 15, 7.6, 21, { walls: 'NSE', glass: 'NE', doors: { N: 6.4 }, short: 'Culture' }).zone('prep', 'Sample prep', 7.6, 12.6, 15.79, 21).zone('spine', 'Link', 0, 12.6, 7.6, 15, { view: false }).zone('write', 'Write-up desks', 0, 21, 15.79, 26, { floor: 'carpetTeal', short: 'Write-up' });
      for (const v of [2, 5.7, 9.4]) s.labbench(3.4, v, { n: 3, ...bench }); for (const v of [3.4, 7.8]) s.labbench(9.2, v, 'E', { n: 2, ...bench }); s.fume(9.2, 0.1, 'S').fume(7.5, 0.1, 'S').freezer(12.7, 0.15, 'S').freezer(13.7, 0.15, 'S').freezer(14.7, 0.15, 'S').shelves(12.3, 7.6, 'E', { w: 2.8, h: 1.9, steel: true }).lockers(12.1, 9.8, 'E', { w: 1.2 });
      s.labbench(3.6, 18.2, { n: 2, ...bench }).fume(0.2, 18, 'E').freezer(7.5, 20, 'W').cutting(11.4, 14.8).workbench(15.7, 12.6, 'W').shelves(10.6, 18.6, { w: 3.4, h: 1.9, steel: true }).printer3d(13.6, 18.4).plant(8.2, 20.4, { kind: 'snake' });
      s.bench(4, 23.6, { n: 4, computer: 'dual', show: ['Lab', 'Document'], chair: 'loop' }).bench(10.9, 23.6, { n: 4, computer: 'dual', show: ['Lab', 'Spreadsheet'], chair: 'loop' }).plant(0.5, 21.6, { kind: 'dragon' });
    },
    east(s) {
      s.room('imaging', 'Imaging suite', 0, 0, 7, 6.4, { walls: 'SE', doors: { S: 5.8 }, floor: 'carpetCharcoal', finish: 'wallNavy' }).room('meet', 'Reef room', 7, 0, 15.79, 5.4, { walls: 'S', glass: 'S', doors: { S: 8.4 }, floor: 'carpetTeal', short: 'Reef room' }).zone('data', 'Data science', 0, 6.4, 10, 18, { floor: 'carpetTeal' }).zone('side', 'Instrument bay', 10, 5.4, 15.79, 16.1).zone('gapn', 'Passage', 7, 5.4, 10, 6.4, { view: false }).zone('kitchen', 'Canteen', 0, 18, 15.79, 26, { floor: 'plankPale' }).zone('gaps', 'Link', 10, 16.1, 15.79, 18, { view: false, floor: 'plankPale' });
      s.crescent(3.3, 2.4, { n: 3, r: 4.4, computer: 'triple', show: ['Lab', 'Dashboard'] }); s.meeting(11.3, 2.6, { w: 3.8, d: 1.4, shape: 'oval', n: 10, chair: 'loop' }).plant(7.5, 0.7, { kind: 'palm' });
      s.pinwheel(2.6, 9, { computer: 'dual', show: ['Lab', 'Code'], chair: 'loop' }).pinwheel(7.1, 9, { computer: 'dual', show: ['Code', 'Lab'], chair: 'loop' }).pinwheel(2.6, 13.6, { computer: 'dual', show: ['Dashboard', 'Lab'], chair: 'loop' }).pinwheel(7.1, 13.6, { computer: 'dual', show: ['Lab', 'Code'], chair: 'loop' }).plant(0.6, 11.3, { kind: 'dragon' }).planter(4.8, 16.8, { w: 4 });
      s.servers(15.7, 11, 'W').servers(15.7, 13, 'W').labbench(12, 12.6, 'E', { n: 2, ...bench }).workbench(10.9, 5.6, 'S').aquarium(2, 19).aquarium(5.4, 19); s.island(12, 20.4, 'S', { w: 3.6 }).cafe(2, 22, { n: 4 }).cafe(4.8, 23.4, { n: 4 }).cafe(2, 24.8, { n: 2 }).cafe(7.7, 22, { n: 4 }).cafe(7.8, 24.8, { n: 2 }).vending(15.7, 17, 'W').vending(15.7, 18, 'W').water(15.7, 18.9, 'W').lounge(12.4, 23.9, { group: 'benches' }).plant(0.6, 25.3, { kind: 'palm' });
    },
    front(s) { s.zone('front', 'Reception', -3.71, 0, 3.71, 6.5, { floor: 'terrazzo' }); s.reception(0, 4.2, 'N', { w: 2.8, computer: 'wide' }).aquarium(-2.7, 1.3).plant(3.1, 5.8, { kind: 'monstera' }).soft(2.9, 2.2, 'W', { style: 'tub' }).plant(-3.1, 5.8, { kind: 'dragon' }); },
  });
  return L;
};

/* ---------- 10: timber and green (reference 3); a games studio in the dark ---------- */
const anchor = tenant('anchor', 'Anchor Oak Furniture', 'Made in Devon, sat on everywhere', 'grid', ['bottle', 'cream'], { wood: 'oak', seat: 'black', sofa: 'bottle', cushion: 'sage', screen: 'olive', frame: 'white', rug: 'carpetGreen', pot: 'pot' }, { floor: 'plankOak', facade: 'tall', wall: 'wall' });
const nocturne = tenant('nocturne', 'Nocturne Games', 'Stories you play after midnight', 'cross', ['plum', 'sky'], { wood: 'blackTop', seat: 'plum', sofa: 'plum', cushion: 'sky', screen: 'plum', frame: 'black', rug: 'carpetPlum', mac: 'charcoal' }, { floor: 'carpetCharcoal', facade: 'ribbon', wall: 'wallCharcoal' });
const floor10 = () => {
  const L = typical(10);
  half(L, 'W', anchor, (s) => {
    s.zone('north', 'Makers’ table', 0, 0, 8.4, 9.6, { short: 'Makers' }).zone('alcove', 'Copy alcove', 8.4, 0, 15.79, 9.6, { short: 'Alcove' }).zone('south', 'Sales table', 0, 9.6, 8.4, 18.6, { short: 'Sales' }).zone('kitchen', 'Tea counter', 8.4, 9.6, 15.79, 18.6).zone('show', 'Seating showroom', 0, 18.6, 9.6, 26, { short: 'Showroom' }).zone('front', 'Reception', 9.6, 18.6, 15.79, 26);
    s.wall(8.4, 0.1, 8.4, 3.4, { finish: 'wallGreen' }).teamtable(4, 4.9, 'E', { n: 4, chair: 'ribbed', computer: 'laptop', show: ['Canvas', 'Drawing'] }).pendants(4, 4.9, 'E', { n: 3, gap: 1.6 }).plant(0.7, 0.8, { kind: 'rubber' }).plant(7.6, 0.8, { kind: 'fig' });
    s.copier(9.2, 0.3, 'S').cabinet(11.4, 0.14, 'S', { w: 3, h: 0.95 }).booth(10.2, 4.6).booth(10.2, 7).greenwall(8.5, 1.8, 'E', { w: 2.4 }).cafe(13.2, 3).soft(13.4, 6.2, 'W', { style: 'booth', seats: 2 }).plant(15, 0.8, { kind: 'olive' });
    s.teamtable(4, 14, 'E', { n: 4, chair: 'ribbed', computer: 'imac', show: ['Spreadsheet', 'Canvas'] }).pendants(4, 14, 'E', { n: 3, gap: 1.6 }).plant(7.6, 11.2, { kind: 'dragon' }).kitchen(15.7, 12.6, 'W', { w: 4.4, front: 'bottle' }).cafe(11.4, 11.4, { n: 4 }).cafe(11.4, 14.4, { n: 4 }).slats(10, 17.6, { w: 2.8 });
    s.soft(1.6, 20, 'E', { style: 'slat' }).soft(1.6, 21.6, 'E', { style: 'block' }).soft(1.6, 23.2, 'E', { style: 'tub' }).soft(1.6, 24.8, 'E', { style: 'swivel' }).soft(5.4, 20.1, 'S', { style: 'chesterfield', seats: 3 }).soft(5.4, 22.3, 'S', { style: 'tub', seats: 3 }).soft(5.4, 24.6, 'S', { style: 'slat', seats: 3 }).display(8.6, 21.4, 'E').reception(12.2, 22, 'E', { w: 2.4 }).plant(10.2, 25.3, { kind: 'palm' }).soft(12.9, 25.2, 'N', { style: 'slat', seats: 2 }).plant(15.1, 25.3, { kind: 'rubber' });
  });
  half(L, 'E', nocturne, (s) => {
    s.room('capture', 'Motion capture', 0, 0, 8, 7.6, { walls: 'SE', doors: { S: 7 }, floor: 'concreteDark', short: 'Capture' }).room('sound', 'Sound booth', 8, 0, 12.4, 4.8, { walls: 'SE', glass: 'S', doors: { S: 8.9 }, finish: 'wallPlum', short: 'Sound' }).zone('side', 'Servers', 12.4, 0, 15.79, 9.4).zone('pass', 'Passage', 8, 4.8, 12.4, 7.6, { view: false }).zone('dev', 'Developers', 0, 7.6, 12.4, 18.6).zone('snack', 'Night kitchen', 12.4, 9.4, 15.79, 18.6, { short: 'Kitchen' }).zone('arcade', 'Arcade', 0, 18.6, 9.4, 26, { floor: 'carpetPlum' }).zone('front', 'Reception', 9.4, 18.6, 15.79, 26);
    for (const [u, v, t] of [[1, 1, 0.8], [7, 1, -0.8], [1, 6.6, 2.4], [5.6, 6.6, -2.4]]) s.tripod(u, v, t); s.mats(4, 3.8).crates(0.9, 3.8, 'E').console(10.2, 1.7).mic(9.1, 3.3).soft(11.5, 3.5, 'W', { style: 'pouf' }).servers(14.2, 0.15, 'S').shelves(12.6, 6.2, 'E', { w: 2, h: 1.5, steel: true });
    s.pod(2.6, 10.8, { computer: 'wide', show: ['Code'], chair: 'ribbed', colour: 'plum' }).pod(7, 10.8, { computer: 'wide', show: ['Canvas', 'Timeline'], chair: 'ribbed', colour: 'cobalt' }).bench(5.4, 15.8, { n: 6, computer: 'dual', show: ['Code', 'Timeline', 'Canvas'], chair: 'ribbed', legs: 'lift' }); s.board(10.6, 11, 'S').plant(0.6, 13.6, { kind: 'snake' }).plant(11.4, 8.5, { kind: 'dragon' });
    s.kitchen(15.7, 12.8, 'W', { w: 3.8, front: 'plum' }).vending(15.7, 15.5, 'W').cafe(13.4, 16.8); for (let i = 0; i < 4; i++) s.arcade(0.1, 20 + i * 1.1, 'E'); s.pool(5, 20.6).lounge(5.4, 23.9, { group: 'beanbags' }); s.reception(12.2, 22, 'E', { computer: 'triple' }).soft(12.6, 25.2, 'N', { style: 'block', seats: 3 }).plant(15.1, 25.3, { kind: 'snake' }).arcade(10.2, 18.7, 'S');
  });
  return L;
};

/* ---------- 11: sage screens (reference 4); publishers; bicycle couriers ---------- */
const sagebrook = tenant('sagebrook', 'Sagebrook Consulting', 'Plain answers to tangled questions', 'leaf', ['sage', 'bottle', 'charcoal'], { wood: 'greyTop', seat: 'sage', sofa: 'olive', cushion: 'sage', screen: 'sage', rug: 'carpetCharcoal' }, { floor: 'plankPale', facade: 'tall', wall: 'wallSage', defaults: { lpair: { computer: 'wide', chair: 'loop' } } });
const lantern = tenant('lantern', 'Paper Lantern Books', 'Novels, atlases and the odd cookbook', 'half', ['red', 'cream'], { wood: 'walnut', seat: 'red', sofa: 'cream', cushion: 'red', screen: 'cream', rug: 'carpetRust', leather: 'tan' }, { floor: 'plankWalnut', wall: 'wallSand', facade: 'loft' });
const velo = tenant('velo', 'Velo Couriers', 'Across town in eleven minutes', 'ring', ['orange', 'white'], { wood: 'birch', seat: 'charcoal', sofa: 'orange', screen: 'orange', rug: 'carpetCharcoal' }, { floor: 'concrete', wall: 'wall' });
const floor11 = () => {
  const L = typical(11);
  half(L, 'W', sagebrook, (s) => {
    s.room('board', 'Glass boardroom', 0, 0, 9, 6.4, { walls: 'SE', glass: 'SE', doors: { E: 5.2 }, short: 'Boardroom' }).zone('north', 'North bays', 9, 0, 15.79, 9.4).zone('bays', 'Consulting bays', 0, 6.4, 9, 18.8, { short: 'Bays' }).zone('store', 'Library and lockers', 9, 9.4, 15.79, 18.8, { short: 'Library' }).zone('lounge', 'Benches', 0, 18.8, 9, 26).zone('front', 'Reception', 9, 18.8, 15.79, 26);
    s.meeting(4.2, 3.1, { w: 5.2, d: 1.6, shape: 'boat', chair: 'ribbed' }).rug(4.2, 3.1, { w: 7, d: 3.6 }).plant(0.6, 0.7, { kind: 'fig' }).plant(8.3, 0.7, { kind: 'rubber' }).lpair(11.6, 1.8).lpair(11.6, 5.4, 'N');
    for (const v of [8.4, 12.4, 16.4]) s.lpair(2.4, v).lpair(6.6, v); s.soft(4.5, 10.4, 'S', { style: 'ball' }).soft(8.3, 14.2, 'S', { style: 'ball' }).plant(0.6, 10.3, { kind: 'snake' }); s.cabinet(15.7, 11.6, 'W', { w: 3.2, h: 1.9 }).cabinet(15.7, 14.6, 'W', { w: 2, h: 0.95 }).cafe(12.2, 11.6, { n: 4 }).wall(9.2, 17.9, 13.3, 17.9, { finish: 'wallGreen', name: 'sagebrook-divider' }).lockers(11.2, 17.8, 'N', { w: 3.2 }).kitchen(11.2, 18, 'S', { w: 4 }).copier(9.4, 14.2, 'E').shelves(10.2, 9.6, { w: 2, h: 1.2 });
    s.lounge(3.2, 22.2, { group: 'benches' }).shelves(6.6, 20, { w: 3, h: 1.5 }).lounge(6.3, 24.3, { group: 'window', style: 'tub' }).plant(0.6, 25.3, { kind: 'palm' }).reception(11.6, 23, 'E').plant(15.1, 25.3, { kind: 'monstera' }).soft(13.4, 25.2, 'N', { style: 'bench', seats: 2 });
  });
  pair(L, lantern, velo, (s) => {
    s.zone('stacks', 'The stacks', 0, 0, 7.6, 7.4).zone('editors', 'Editors', 7.6, 0, 15.79, 9.4).zone('reading', 'Reading room', 0, 7.4, 7.6, 16.13).zone('front', 'Reception', 7.6, 9.4, 15.79, 16.13);
    for (const v of [1, 2.7, 4.4, 6.1]) s.shelves(3.4, v, { w: 5, h: 1.9 }); s.plant(6.8, 1.6, { kind: 'dragon' }).xcluster(10.6, 2.9, { chair: 'shell', computer: 'imac', show: ['Document'] }).xcluster(10.6, 7.2, { chair: 'shell', computer: 'laptop', show: ['Document', 'Canvas'] }).cabinet(15.7, 5.4, 'W', { w: 2, h: 0.95 }).plant(14.6, 0.7, { kind: 'olive' });
    s.lounge(3, 10.4, { group: 'library', style: 'chesterfield' }).shelves(6.9, 10.4, 'E', { w: 3, h: 1.5 }).soft(1.4, 14.6, 'E', { style: 'slat' }).soft(4.2, 14.9, 'N', { style: 'daybed' }).lamp(0.5, 13.4).plant(6.9, 15.2, { kind: 'monstera' }).kitchen(15.7, 12.2, 'W', { w: 3.4 }); s.reception(8.9, 12.4, 'E', { w: 2.2 }).display(12.6, 11);
  }, (s) => {
    s.zone('dispatch', 'Dispatch', 0, 0, 8, 8.17).zone('workshop', 'Bike workshop', 8, 0, 15.79, 8.17, { short: 'Workshop' });
    s.crescent(3.9, 2.4, { n: 4, r: 3.4, computer: 'dual', show: ['Map', 'Dashboard'], chair: 'loop' }).soft(1.6, 7.4, 'N', { style: 'block', seats: 2 }).parcels(4.2, 7.4).parcels(5.8, 7.4).plant(0.6, 0.7, { kind: 'dragon' }).shelves(8, 5.9, 'E', { w: 3.4, h: 1.9, steel: true }).bikes(9.9, 1.6).bikes(12.2, 1.6).workbench(11, 7.9, 'N').crates(13.4, 7.4).lockers(14.9, 0.2, 'S', { w: 1.2 });
  });
  return L;
};

/* ---------- 12: coworking landscape in colour (reference 8) ---------- */
const campfire = tenant('campfire', 'Campfire Coworking', 'Bring your own marshmallows', 'dot', ['mustard', 'plum', 'charcoal'], { wood: 'whiteTop', seat: 'charcoal', sofa: 'cream', cushion: 'mustard', screen: 'cream', rug: 'carpetSand' }, { floor: 'concrete', facade: 'bays' });
const floor12 = () => {
  const L = typical(12, { lobbyTo: 6.5 });
  whole(L, campfire, {
    west(s) {
      s.zone('camp', 'Lounge camp', 0, 0, 7.6, 11).zone('pods', 'Orange pods', 7.6, 0, 15.79, 9.4).zone('rows', 'Hot desks', 0, 11, 11, 26).zone('lockers', 'Locker street', 11, 9.4, 15.79, 19.4, { short: 'Lockers' }).zone('bend', 'Yellow bend', 11, 19.4, 15.79, 26);
      s.soft(1.2, 1.6, 'E', { style: 'booth', seats: 2 }).soft(3.2, 1.6, 'W', { style: 'booth', seats: 2 }).soft(1.2, 4.2, 'E', { style: 'booth', seats: 2 }).soft(3.2, 4.2, 'W', { style: 'booth', seats: 2 }).cafe(6, 1.7).cafe(6, 4.4).lounge(3, 8.2, { group: 'corner', style: 'block' }).plant(6.8, 9.8, { kind: 'palm' });
      s.pod(10, 2.6, { colour: 'orange', computer: 'laptop', chair: 'loop' }).pod(10, 7, { colour: 'orange', computer: 'laptop', chair: 'loop' }); s.plant(13.6, 0.8, { kind: 'dragon' }).plant(7.9, 4.8, { kind: 'snake' });
      for (const v of [12.9, 16.3, 19.7, 23.4]) s.bench(4.6, v, { n: 6, computer: ['laptop', 'monitor'], chair: 'task', screens: v > 15, empty: 0.15, show: ['Document', 'Code', 'Canvas', 'Spreadsheet'] }); s.lockers(15.7, 11.4, 'W', { w: 3.6 }).lockers(15.7, 14.6, 'W', { w: 2.4, front: 'mustard' }).lockers(15.7, 17.8, 'W', { w: 2.4 }).cafe(12.4, 11.4, { n: 4 }).cafe(12.4, 14.4, { n: 4 }).planter(11, 17.2, 'E', { w: 2.4 });
      s.curve(12.9, 22.4, 'S', { r: 1.5, sweep: 2.9, colour: 'mustard' }).soft(12.9, 21.6, 'S', { style: 'tub' }).soft(12, 22.6, 'E', { style: 'tub' }).curve(13.9, 24.6, 'N', { r: 1.1, sweep: 2.4, colour: 'mustard' }).plant(11.5, 25.3, { kind: 'palm' });
    },
    east(s) {
      s.room('cage-1', 'The cage', 7.6, 0, 11.4, 4.8, { walls: 'WSE', glass: 'WSE', doors: { S: 8.5 }, short: 'Cage one', floor: 'carpetCharcoal' }).room('cage-2', 'The other cage', 11.4, 0, 15.79, 4.8, { walls: 'S', glass: 'S', doors: { S: 12.3 }, short: 'Cage two', floor: 'carpetPlum' }).zone('rows', 'Team desks', 0, 0, 7.6, 15.4).zone('kitchen', 'Camp kitchen', 7.6, 4.8, 15.79, 16.1, { short: 'Kitchen' }).zone('phones', 'Purple booths', 0, 15.4, 7.6, 26).zone('stage', 'Campfire', 7.6, 16.1, 15.79, 26);
      s.exec(9.5, 2, 'S', { w: 1.8, computer: 'laptop' }).meeting(13.5, 2.3, { w: 2.2, d: 1.1, chair: 'ribbed' }); for (const v of [2, 5.4, 8.8, 12.6]) s.bench(3.2, v, { n: 4, computer: ['monitor', 'laptop'], chair: 'task', colour: v > 8 ? 'teal' : undefined, show: ['Code', 'Dashboard', 'Canvas'] });
      s.kitchen(15.7, 12, 'W', { w: 5, front: 'mustard' }).island(12.2, 12, 'W', { w: 3.6 }).cafe(9.4, 7, { n: 4 }).cafe(9.4, 10, { n: 4 }).cafe(9.4, 13, { n: 4 }).cafe(12.4, 6.6, { n: 4 }); s.phones(3.5, 15.6, 'S', { n: 5, colour: 'plum' }).soft(1.2, 19.8, 'E', { style: 'booth', seats: 2 }).soft(3.2, 19.8, 'W', { style: 'booth', seats: 2 }).soft(1.2, 22.4, 'E', { style: 'booth', seats: 2 }).soft(3.2, 22.4, 'W', { style: 'booth', seats: 2 }).plant(0.6, 25.3, { kind: 'palm' }); s.cafe(5.8, 20).cafe(5.8, 23.4);
      s.curve(11.4, 21.6, 'S', { r: 3, sweep: 3.2, colour: 'mustard', h: 1.2 }).lounge(11.4, 21.7, { group: 'beanbags' }); s.soft(9.2, 24.8, 'N', { style: 'pouf' }).soft(10.5, 25.1, 'N', { style: 'pouf' }).soft(11.8, 25.1, 'N', { style: 'pouf' }).soft(13.1, 24.8, 'N', { style: 'pouf' }).plant(8.2, 17, { kind: 'olive' });
    },
    front(s) { s.zone('front', 'Front desk', -3.71, 0, 3.71, 6.5); s.curvedesk(0, 4.4, 'N', { computer: 'laptop' }).plant(3.1, 5.8, { kind: 'palm' }).plant(-3.1, 0.7, { kind: 'snake' }); },
  });
  return L;
};

/* ---------- 13: podcasts; solar engineers ---------- */
const redwing = tenant('redwing', 'Redwing Media', 'Podcasts for long trains', 'bars', ['burgundy', 'orange'], { wood: 'walnut', seat: 'orange', sofa: 'burgundy', cushion: 'orange', screen: 'burgundy', rug: 'carpetRust', mac: 'charcoal' }, { floor: 'plankDark', wall: 'wallClay', facade: 'bays' });
const sundial = tenant('sundial', 'Sundial Solar', 'Roofs that pay their way', 'half', ['mustard', 'cobalt', 'charcoal'], { wood: 'birch', seat: 'cobalt', sofa: 'mustard', cushion: 'cobalt', screen: 'mustard', frame: 'white', rug: 'carpetNavy' }, { floor: 'concreteWarm', facade: 'tall' });
const floor13 = () => {
  const L = typical(13);
  half(L, 'W', redwing, (s) => {
    for (let i = 0; i < 3; i++) { const u = i * 4; s.room(`studio-${i + 1}`, `Studio ${'ABC'[i]}`, u, 0, u + 4, 5.2, { walls: 'SE', glass: 'S', doors: { S: u + 3.2 }, finish: ['wallPlum', 'wallClay', 'wallNavy'][i], floor: 'carpetCharcoal' }); s.meeting(u + 1.9, 2.3, { shape: 'round', w: 1.2, n: 4, chair: 'ribbed', laptop: i !== 1 }).mic(u + 0.6, 0.6).mic(u + 3.3, 0.6).plant(u + 0.55, 4.5, { kind: 'snake' }); }
    s.zone('side', 'Gear store', 12, 0, 15.79, 9.4).room('control', 'Control room', 0, 5.2, 6.2, 11, { walls: 'SE', glass: 'E', doors: { E: 10 }, floor: 'carpetCharcoal' }).zone('edit', 'Edit desks', 6.2, 5.2, 12, 18.4).zone('kitchen', 'Kitchen', 12, 9.4, 15.79, 18.4).room('live', 'Live room', 0, 11, 6.2, 18.4, { walls: 'SE', glass: 'E', doors: { E: 12.2 }, finish: 'wallPlum' }).zone('listen', 'Listening lounge', 0, 18.4, 9, 26, { floor: 'carpetRust', short: 'Listening' }).zone('front', 'Reception', 9, 18.4, 15.79, 26);
    s.console(2.8, 6.4).soft(1.6, 9.9, 'N', { style: 'block', seats: 2 }).servers(13.2, 0.15, 'S').crates(15, 1, 'E').shelves(12.3, 4, 'E', { w: 2.4, h: 1.5, steel: true }).bench(9, 8.4, 'E', { n: 3, computer: 'wide', show: ['Timeline'], chair: 'ribbed' }).bench(9, 14.2, 'E', { n: 3, computer: 'wide', show: ['Timeline', 'Document'], chair: 'ribbed' });
    s.piano(0.1, 14.2, 'E').mic(2.6, 13.6).mic(4, 15.4).crates(4.6, 17.6).soft(2, 17.4, 'N', { style: 'stool' }).kitchen(15.7, 12.6, 'W', { w: 4 }).cafe(13.2, 16.6).lounge(3.2, 21.8, { group: 'tub' }).shelves(7.6, 20.6, 'E', { w: 3, h: 1.5 }).soft(5.6, 25, 'N', { style: 'block', seats: 3 }).plant(0.6, 25.3, { kind: 'palm' }).reception(12, 22.2, 'E').plant(15.1, 25.3, { kind: 'fig' }).soft(12.2, 25.2, 'N', { style: 'tub', seats: 2 });
  });
  half(L, 'E', sundial, (s) => {
    s.zone('roof', 'Design floor', 0, 0, 10.6, 13).zone('store', 'Panel store', 10.6, 0, 15.79, 9.4).room('forecast', 'Forecast room', 0, 13, 7, 19, { walls: 'NSE', glass: 'NE', doors: { E: 18 }, floor: 'carpetNavy', short: 'Forecast' }).zone('kitchen', 'Kitchen', 10.6, 9.4, 15.79, 19).zone('pass', 'Passage', 7, 13, 10.6, 19, { view: false }).zone('sun', 'Sun terrace', 0, 19, 9, 26, { floor: 'plankPale', short: 'Terrace' }).zone('front', 'Reception', 9, 19, 15.79, 26, { floor: 'plankPale' });
    for (const [u, v] of [[2.6, 2.7], [7.4, 2.7], [2.6, 7.3], [7.4, 7.3]]) s.ucluster(u, v, { computer: 'wide', show: ['Drawing', 'Dashboard'], chair: 'loop' }); s.bench(5, 11.2, { n: 5, sides: 1, high: true, legs: 'lift', computer: 'laptop', show: ['Map', 'Dashboard'], screens: false }).workbench(12.4, 0.2, 'S').workbench(14.4, 0.2, 'S').crates(11.7, 3.4).crates(11.7, 5).cutting(13.4, 6.4, 'E').board(8.8, 12.4);
    s.meeting(3.4, 16, { shape: 'hex', w: 2.4, d: 2.1, n: 6, chair: 'loop' }); s.kitchen(15.7, 12.6, 'W', { w: 4.2 }).island(12.3, 12.6, 'W', { w: 2.8 }).cafe(12.4, 16.8, { n: 4 }).plant(8, 16, { kind: 'dragon' }).soft(1.4, 20.4, 'S', { style: 'daybed' }).soft(4, 20.4, 'S', { style: 'daybed' }).lounge(3, 23.4, { group: 'circle', style: 'swivel' }).plant(0.6, 25.3, { kind: 'olive' }).plant(6.6, 25.2, { kind: 'palm' }).planter(8.4, 21.4, 'E', { w: 2.6 }).reception(12, 22.6, 'E').plant(15.1, 25.3, { kind: 'monstera' }).model(7.4, 23.9, 'E');
  });
  return L;
};

/* ---------- 14: cosmetics; map makers; translators ---------- */
const foxglove = tenant('foxglove', 'Foxglove Cosmetics', 'Colour, kindly made', 'leaf', ['lilac', 'plum', 'charcoal'], { wood: 'marble', seat: 'lilac', sofa: 'blush', cushion: 'lilac', screen: 'lilac', frame: 'white', metal: 'ochre', rug: 'carpetBlush', counter: 'marble' }, { floor: 'terrazzo', wall: 'wallBlush', metal: 'ochre' });
const heron = tenant('heron', 'Blue Heron Maps', 'We have been lost so you need not be', 'peak', ['sky', 'navy', 'charcoal'], { wood: 'oak', seat: 'navy', sofa: 'sky', cushion: 'navy', screen: 'sky', rug: 'carpetNavy' }, { floor: 'plankOak', wall: 'wallSky', facade: 'ribbon' });
const mosaic = tenant('mosaic', 'Mosaic Translations', 'Forty-one languages, one kettle', 'grid', ['red', 'mustard'], { wood: 'birch', seat: 'mustard', sofa: 'teal', cushion: 'mustard', screen: 'teal', rug: 'carpetTeal' }, { floor: 'carpetSand' });
const floor14 = () => {
  const L = typical(14);
  half(L, 'W', foxglove, (s) => {
    s.room('lab', 'Colour lab', 0, 0, 8.4, 7.6, { walls: 'SE', glass: 'SE', doors: { S: 7.2 }, floor: 'mosaic' }).zone('bar', 'Testing bar', 8.4, 0, 15.79, 9.4).zone('brand', 'Brand studio', 0, 7.6, 9.6, 18.6, { floor: 'plankPale' }).zone('kitchen', 'Kitchen', 9.6, 9.4, 15.79, 18.6, { floor: 'plankPale' }).zone('salon', 'Salon', 0, 18.6, 8.6, 26).zone('front', 'Reception', 8.6, 18.6, 15.79, 26);
    s.labbench(3, 2.4, { n: 2, computer: 'none', props: false }); s.fume(0.2, 5.4, 'E').freezer(5.6, 7.5, 'N').fume(7, 0.2, 'S').island(11.4, 2, 'S', { w: 4, n: 6 }).pendants(11.4, 2, { n: 4, gap: 0.95 }).display(11.4, 5.6).soft(9.4, 7.6, 'E', { style: 'pouf' }); s.plant(15, 0.8, { kind: 'olive' });
    s.bench(4.6, 10.6, { n: 4, computer: 'imac', show: ['Canvas'], chair: 'shell', legs: 'trestle' }).bench(4.6, 15.2, { n: 4, computer: 'imac', show: ['Canvas', 'Dashboard'], chair: 'shell', legs: 'trestle' }).plant(0.6, 12.9, { kind: 'fig' }).plant(8.6, 12.9, { kind: 'monstera' }).kitchen(15.7, 12.6, 'W', { w: 4, front: 'blush' }).cafe(12, 11.6).cafe(12, 14.4).moodboard(15.7, 15.4, 'W', { w: 1.4, felt: 'blush' });
    for (let i = 0; i < 3; i++) s.soft(1.2, 20.2 + i * 1.8, 'E', { style: 'tub' }).table(2.3, 20.2 + i * 1.8, { round: true, w: 0.42 }); s.curve(5.9, 22.2, 'W', { r: 1.9, sweep: 2.6, colour: 'lilac' }).soft(6.4, 22.2, 'W', { style: 'tub', seats: 2 }).display(4.2, 25.4).plant(0.6, 25.4, { kind: 'palm' }).reception(11.6, 22.2, 'E').plant(15.1, 25.3, { kind: 'olive' }).soft(12.6, 25.2, 'N', { style: 'tub', seats: 2 }).plant(9.2, 19.2, { kind: 'dragon' });
  });
  pair(L, heron, mosaic, (s) => {
    s.zone('draw', 'Drawing tables', 0, 0, 9.6, 7.4).room('globe', 'Globe room', 9.6, 0, 15.79, 6, { walls: 'WS', glass: 'S', doors: { S: 10.8 }, floor: 'carpetNavy' }).zone('gis', 'Survey desks', 0, 7.4, 8.2, 16.13).zone('side', 'Atlas bar', 9.6, 6, 15.79, 10.4).zone('front', 'Reception', 8.2, 10.4, 15.79, 16.13).zone('mid', 'Aisle', 8.2, 7.4, 9.6, 10.4, { view: false });
    s.drafting(4.4, 1.9, { n: 4 }).drafting(4.4, 5.2, { n: 4 }).globe(10.6, 0.9).globe(14.9, 0.9).meeting(12.8, 3, { shape: 'round', w: 1.7, n: 6, chair: 'loop' }).cabinet(9.75, 3.4, 'E', { w: 1.6, top: false }).bench(4, 10.2, { n: 4, computer: 'wide', show: ['Map'], chair: 'loop' }).bench(4, 14, { n: 4, computer: 'wide', show: ['Map', 'Drawing'], chair: 'loop' });
    s.kitchen(15.7, 12.4, 'W', { w: 3.6 }).shelves(11.4, 8.4, { w: 2.6, h: 1.2 }); s.soft(8.9, 12.6, 'E', { style: 'slat', seats: 2 }).telescope(8.8, 15.2).plant(12.9, 11.2, { kind: 'dragon' }).art(13, 6.1, 'S', { seed: 2, w: 1.1, h: 0.7 });
  }, (s) => {
    s.zone('desks', 'Language desks', 0, 0, 9.4, 8.17, { short: 'Desks' }).zone('front', 'Front room', 9.4, 0, 15.79, 8.17);
    s.cubicles(0.1, 4.1, 'E', { n: 4, computer: 'monitor', show: ['Document'], chair: 'shell' }).xcluster(5.9, 2.5, { computer: 'laptop', show: ['Document'], chair: 'shell' }).trio(6.2, 6.3, { computer: 'laptop', show: ['Document'], chair: 'shell' }).shelves(9.4, 2, 'E', { w: 2.6, h: 1.5 }).lounge(12.2, 2.2, { group: 'poufs' }).cafe(11, 6.6); s.plant(15.1, 7.5, { kind: 'palm' }).soft(13.2, 7.3, 'N', { style: 'tub' });
  });
  return L;
};

/* ---------- 15: pinwheels and crosses (references 5 and 6) ---------- */
const pinwheel = tenant('pinwheel', 'Pinwheel Digital', 'Websites that load before you blink', 'cross', ['burgundy', 'olive'], { wood: 'oak', seat: 'burgundy', sofa: 'olive', cushion: 'bottle', screen: 'burgundy', frame: 'aluminium', rug: 'carpetGrey' }, { floor: 'concrete', facade: 'loft', shell: 'brickWhite', wall: 'wall' });
const floor15 = () => {
  const L = typical(15, { lobbyTo: 6.5 }), code = { computer: 'laptop', show: ['Canvas', 'Code', 'Dashboard'], chair: 'task' };
  whole(L, pinwheel, {
    west(s) {
      s.zone('wheels', 'Pinwheels', 0, 0, 11.4, 15.2).zone('side', 'Print and post', 11.4, 0, 15.79, 9.4).zone('kitchen', 'Kitchen', 11.4, 9.4, 15.79, 19.4).zone('lounge', 'Green lounge', 0, 15.2, 11.4, 26).zone('south', 'Window seats', 11.4, 19.4, 15.79, 26);
      for (const [u, v, t] of [[3, 3.2, 0.25], [8.2, 3.4, -0.2], [3.2, 8.6, -0.2], [8.4, 8.8, 0.25]]) s.pinwheel(u, v, t, { ...code, legs: 'trestle' }); s.column(5.7, 6).column(5.7, 12.4).column(0.5, 12.4); s.plant(1, 12.9, { kind: 'palm' }).plant(1.9, 13.4, { kind: 'monstera' }).lamp(2.9, 13);
      s.lounge(3.6, 18.2, { group: 'tub' }).lounge(8.6, 18.4, { group: 'circle', style: 'swivel' }).lounge(3.8, 23, { group: 'poufs', style: 'tub' }).plant(0.6, 25.3, { kind: 'palm' }).pingpong(8.8, 23.4).copier(15.7, 6.3, 'W').cabinet(13.4, 0.14, 'S', { w: 3 }).shelves(11.7, 3, 'E', { w: 2.4, h: 1.5 }).kitchen(15.7, 12.4, 'W', { w: 4.4 }).island(12.6, 12.4, 'W', { w: 3 }).cafe(13.2, 17).soft(13.4, 24.6, 'N', { style: 'tub', seats: 2 }).plant(14.9, 22, { kind: 'olive' });
    },
    east(s) {
      s.room('meet', 'Concrete room', 0, 0, 4.6, 8.4, { walls: 'SE', glass: 'E', doors: { E: 7.4 }, short: 'Concrete room' }).room('tub', 'The booth', 0, 11.6, 4.6, 15.4, { walls: 'NSE', glass: 'E', doors: { E: 14.5 }, short: 'The booth' }).zone('nook', 'Nook', 0, 8.4, 4.6, 11.6, { view: false }).zone('cross', 'Crossings', 4.6, 0, 15.79, 9.6).zone('u', 'U desks', 4.6, 9.6, 15.79, 19.4).zone('bar', 'Long counter', 0, 15.4, 4.6, 26).zone('south', 'Project space', 4.6, 19.4, 15.79, 26);
      s.meeting(2.2, 4, 'E', { w: 3.2, d: 1.1, chair: 'shell' }).plant(0.6, 0.7, { kind: 'snake' }); s.soft(1.3, 10, 'E', { style: 'tub' }).soft(3.2, 10, 'W', { style: 'tub' }).table(2.25, 10, { round: true }).booth(1.9, 13.4).xcluster(7.4, 2.9, { ...code, computer: 'monitor' }).xcluster(12, 2.9, { ...code, computer: 'monitor' }); s.xcluster(7.4, 7.4, { ...code, computer: 'monitor' }).plant(11.4, 7.4, { kind: 'fig' });
      s.ucluster(8, 11.6, { ...code, computer: 'wide' }).ucluster(12.9, 11.6, { ...code, computer: 'wide' }).ucluster(8, 15.6, { ...code, computer: 'wide' }).ucluster(12.9, 15.6, { ...code, computer: 'wide' }).planter(10.4, 18.6, { w: 4 }).island(2.1, 20.8, 'E', { w: 4.4 }).plant(0.6, 16.2, { kind: 'rubber' }).plant(0.6, 25.3, { kind: 'dragon' }).board(6.6, 20.6, 'S').board(9, 20.6, 'S').teamtable(8.2, 23.6, { n: 3, ...code }).soft(13.4, 23.6, 'W', { style: 'tub', seats: 2 }).plant(15, 25.3, { kind: 'palm' });
    },
    front(s) { s.zone('front', 'Reception', -3.71, 0, 3.71, 6.5); s.reception(0, 4.4, 'N', { w: 2.6, computer: 'laptop' }).soft(-2.8, 2.6, 'E', { style: 'tub' }).plant(3.1, 5.8, { kind: 'palm' }).plant(3.1, 4.9, { kind: 'monstera' }).plant(-3.1, 5.8, { kind: 'dragon' }); },
  });
  return L;
};

/* ---------- 16: wellbeing studio; structural engineers ---------- */
const stillwater = tenant('stillwater', 'Stillwater Wellbeing', 'Breathe in, log off', 'wave', ['mint', 'bottle', 'charcoal'], { wood: 'birch', seat: 'sand', sofa: 'sage', cushion: 'cream', screen: 'sage', frame: 'white', rug: 'carpetGreen' }, { floor: 'plankPale', wall: 'wallSage' });
const granite = tenant('granite', 'Granite Peak Engineering', 'Bridges, mostly', 'peak', ['charcoal', 'orange'], { wood: 'greyTop', seat: 'charcoal', sofa: 'stone', cushion: 'orange', screen: 'charcoal', rug: 'carpetCharcoal' }, { floor: 'concreteDark', facade: 'ribbon', shell: 'concreteWall' });
const floor16 = () => {
  const L = typical(16);
  half(L, 'W', stillwater, (s) => {
    s.room('yoga', 'Movement studio', 0, 0, 9, 8.6, { walls: 'SE', glass: 'E', doors: { E: 7.6 }, short: 'Movement' }).room('therapy-1', 'Quiet room one', 9, 0, 12.4, 5.2, { walls: 'SE', doors: { S: 9.8 }, short: 'Quiet one', floor: 'carpetGreen' }).room('therapy-2', 'Quiet room two', 12.4, 0, 15.79, 3.4, { walls: 'S', doors: { S: 13.2 }, short: 'Quiet two', floor: 'carpetGreen' }).zone('link', 'Hall', 9, 5.2, 15.79, 9.4, { view: false }).zone('hall2', 'Nook', 12.4, 3.4, 15.79, 5.2, { view: false }).zone('team', 'Coaches', 0, 8.6, 9, 18.2).zone('tea', 'Tea garden', 9, 9.4, 15.79, 18.2).zone('garden', 'Winter garden', 0, 18.2, 9, 26).zone('front', 'Reception', 9, 18.2, 15.79, 26);
    s.mats(2, 2.4).mats(6, 2.4).mats(2, 5.8).mats(6, 5.8); s.soft(10.6, 1, 'S', { style: 'daybed' }).soft(10.7, 3.2, 'N', { style: 'swivel' }).soft(14, 0.8, 'S', { style: 'daybed' }).aquarium(10.4, 7.2).greenwall(15.7, 6.3, 'W', { w: 1.6 });
    s.ring(3, 12, { n: 6, computer: 'laptop', chair: 'shell' }).treadmill(6.9, 10.8).treadmill(8, 10.8).soft(5.9, 14.3, 'S', { style: 'ball' }).soft(6.8, 14.6, 'S', { style: 'ball' }).bench(3.2, 16.4, { n: 3, sides: 1, high: true, legs: 'lift', computer: 'laptop', screens: false }).greenwall(15.7, 15.1, 'W', { w: 1.8 }).kitchen(15.7, 12, 'W', { w: 3.6, front: 'sage' }).cafe(12, 11).cafe(12, 13.8).cafe(10.6, 16.4);
    for (const [u, v, k] of [[0.8, 19, 'palm'], [2.2, 19.6, 'olive'], [0.8, 21.4, 'monstera'], [7.8, 19.2, 'palm'], [0.8, 25.2, 'olive'], [7.9, 25.2, 'fig'], [6.4, 19.1, 'fern'], [2.2, 25.3, 'fern']]) s.plant(u, v, { kind: k }); s.lounge(4.5, 22.4, { group: 'circle', style: 'slat' }).planter(8.9, 22, 'E', { w: 3.2 }).reception(12.2, 22, 'E', { w: 2.4 }).soft(12.6, 25.1, 'N', { style: 'bench', seats: 3 }).plant(15.1, 25.3, { kind: 'palm' });
  });
  half(L, 'E', granite, (s) => {
    s.zone('struct', 'Structures', 0, 0, 10.6, 9.6).room('crit', 'Review room', 10.6, 0, 15.79, 6.4, { walls: 'WS', glass: 'WS', doors: { S: 11.6 }, floor: 'carpetCharcoal', short: 'Review' }).zone('civil', 'Civils', 0, 9.6, 9.2, 19.2).zone('models', 'Model bench', 9.2, 9.6, 15.79, 19.2, { short: 'Models' }).zone('link', 'Passage', 10.6, 6.4, 15.79, 9.6, { view: false }).zone('lounge', 'Common room', 0, 19.2, 9.2, 26).zone('front', 'Reception', 9.2, 19.2, 15.79, 26);
    s.dogbone(5.2, 2.2, { computer: 'wide', show: ['Drawing', 'Spreadsheet'], chair: 'loop' }).dogbone(5.2, 6.6, { computer: 'wide', show: ['Drawing', 'Dashboard'], chair: 'loop' }).meeting(13.2, 3, 'E', { w: 3.2, d: 1.2, shape: 'race', chair: 'sled' }).plant(9.8, 0.7, { kind: 'snake' }).dogbone(4.5, 12.2, { computer: 'dual', show: ['Drawing'], chair: 'loop' }).dogbone(4.5, 16.8, { computer: 'dual', show: ['Drawing', 'Code'], chair: 'loop' });
    s.model(11, 11.2, 'E').workbench(15.7, 12.4, 'W').workbench(15.7, 14.8, 'W').model(11, 14.4, 'E').plotter(12.4, 19.1, 'N').shelves(10.2, 17.6, { w: 1.8, h: 1.5, steel: true }); s.pool(2.4, 21).lounge(5.9, 23.2, { group: 'library', style: 'chesterfield' }); s.plant(0.6, 25.3, { kind: 'rubber' }).reception(12, 22.6, 'E'); s.soft(12.6, 25.1, 'N', { style: 'block', seats: 3 }).plant(15.1, 25.3, { kind: 'dragon' }).cafe(2, 24, { n: 4 });
  });
  return L;
};

export const MID = { 9: floor9, 10: floor10, 11: floor11, 12: floor12, 13: floor13, 14: floor14, 15: floor15, 16: floor16 };
