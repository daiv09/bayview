// Floors 17 to 24, including the two offices that span several floors: 17 to 18 and 21 to 23.
// In a wing, u runs from the façade (0) to the core (15.7) and v from north (0) to south (26).
import { flightHole, half, typical, whole } from '../plate.js';
import { tenant } from './tenant.js';

/** Open stair between two floors of one office. Call on both floors with the same spot; foot at (u, v), climbing north. */
const stairUp = (L, s, u, v) => { s.openstair(u, v, 'S', { part: 'up', to: L.number + 1 }); L.ceilingHoles.push(flightHole(s, u, v, 'S')); };
const stairDown = (L, s, u, v, floor) => { s.openstair(u, v, 'S', { part: 'down', to: L.number - 1, floor }); L.holes.push(flightHole(s, u, v, 'S')); };

/* ---------- 17 and 18: film company on two floors ---------- */
const arcadia = tenant('arcadia', 'Arcadia Pictures', 'Films with a beginning, a middle and a dog', 'ring', ['burgundy', 'mustard'], { wood: 'walnut', seat: 'burgundy', sofa: 'burgundy', cushion: 'mustard', screen: 'burgundy', leather: 'tan', rug: 'carpetRust', mac: 'charcoal', counter: 'ebony' }, { floor: 'chevronWalnut', facade: 'tall', wall: 'wallSand', metal: 'ochre' });
const floor17 = () => {
  const L = typical(17, { lobbyTo: 6.5 });
  whole(L, arcadia, {
    west(s) {
      s.room('screening', 'Screening room', 0, 0, 9, 9.4, { walls: 'SE', doors: { S: 8 }, finish: 'wallPlum', floor: 'carpetRust', short: 'Screening' }).zone('props', 'Prop store', 9, 0, 15.79, 9.4, { floor: 'concrete' }).zone('production', 'Production office', 0, 9.4, 9.6, 19.2, { short: 'Production' }).zone('canteen', 'Canteen', 9.6, 9.4, 15.79, 19.2).zone('stair', 'Stair hall', 9.6, 19.2, 15.79, 26).zone('lounge', 'Green room', 0, 19.2, 9.6, 26);
      s.tv(4.5, 0.25, 'S', { w: 3.2, y: 1.2, show: 'Timeline' }); for (const [v, n] of [[3.4, 3], [5.2, 3], [7, 3]]) for (let i = 0; i < 2; i++) s.soft(2.3 + i * 3.1, v, 'N', { style: 'tub', seats: n }); s.plant(0.6, 0.7, { kind: 'dragon' });
      s.rail(10, 2, 'E').rail(11.2, 2, 'E').rail(12.4, 2, 'E').mannequin(13.6, 1, { colour: 'mustard' }).mannequin(13.6, 2.4, { colour: 'bottle' }).crates(10.2, 5).crates(10.2, 6.4).shelves(13, 5.4, { w: 2.4, h: 1.9, steel: true }).softbox(12.2, 7.6, 2.6).tripod(10.6, 8.3, 2.4);
      s.bench(4.6, 12, { n: 5, computer: 'imac', show: ['Document', 'Timeline', 'Spreadsheet'], chair: 'ribbed', storage: true }).bench(4.6, 16.2, { n: 5, computer: 'imac', show: ['Spreadsheet', 'Map', 'Timeline'], chair: 'ribbed' }).board(1.6, 18.6).plant(0.6, 14.1, { kind: 'rubber' }).kitchen(15.7, 12.6, 'W', { w: 4.6 }).cafe(12.2, 11.2, { n: 4 }).cafe(12.2, 13.8, { n: 4 }).cafe(12.2, 16.6, { n: 4 });
      stairUp(L, s, 12.9, 25); s.lounge(3.2, 22.4, { group: 'library', style: 'chesterfield' }).soft(7.9, 21, 'W', { style: 'tub' }).soft(7.9, 23, 'W', { style: 'tub' }).piano(9.5, 25, 'W').plant(0.6, 25.3, { kind: 'palm' }).plant(15, 19.9, { kind: 'olive' }).plant(0.6, 19.9, { kind: 'fig' });
    },
    east(s) {
      for (let i = 0; i < 3; i++) s.room(`suite-${i + 1}`, `Edit suite ${i + 1}`, 0, i * 4.4, 5.6, (i + 1) * 4.4, { walls: 'SE', glass: 'E', doors: { E: i * 4.4 + 3.5 }, floor: 'carpetCharcoal', finish: 'wallCharcoal' }).bench(2.4, i * 4.4 + 1.1, { n: 2, sides: 1, w: 1.8, computer: 'triple', show: ['Timeline', 'Canvas'], chair: 'ribbed', screens: false }).soft(2, i * 4.4 + 3.6, 'N', { style: 'block', seats: 2 });
      s.room('mix', 'Mixing stage', 5.6, 0, 15.79, 7, { walls: 'S', doors: { S: 14.2 }, finish: 'wallPlum', floor: 'carpetRust' }).zone('hall', 'Edit gallery', 5.6, 7, 15.79, 19.2).zone('colour', 'Colour and effects', 0, 13.2, 5.6, 26, { short: 'Effects' }).zone('wait', 'Casting lounge', 5.6, 19.2, 15.79, 26, { short: 'Casting' });
      s.console(10.2, 3.4).tv(9.8, 0.2, 'S', { w: 3, show: 'Timeline' }).soft(8.4, 6.2, 'N', { style: 'tub', seats: 2 }).soft(11, 6.2, 'N', { style: 'tub', seats: 2 }).piano(15.6, 4.6, 'W').crescent(10.2, 10.4, { n: 5, r: 7, computer: 'wide', show: ['Timeline', 'Document'], chair: 'ribbed' }).bench(9.8, 14.4, { n: 4, computer: 'dual', show: ['Timeline', 'Document'], chair: 'ribbed' }).cabinet(15.7, 12.6, 'W', { w: 3, h: 1.9 }).cabinet(10.6, 18, { w: 4, top: false, h: 0.8 }).copier(15.7, 15, 'W');
      s.pod(2.7, 15.8, { computer: 'wide', show: ['Timeline', 'Canvas'], chair: 'ribbed', colour: 'burgundy' }).pod(2.7, 20, { computer: 'wide', show: ['Canvas', 'Timeline'], chair: 'ribbed', colour: 'mustard' }).plant(0.7, 25.2, { kind: 'palm' }).cafe(3, 23.6).lounge(8.4, 22.6, { group: 'facing', style: 'tub' }).lounge(13.2, 23.8, { group: 'window', style: 'swivel' }).plant(15, 20, { kind: 'dragon' }).display(11.6, 20.2);
    },
    front(s) { s.zone('front', 'Foyer', -3.71, 0, 3.71, 6.5, { floor: 'marble' }); s.reception(0, 4.3, 'N', { w: 3.6 }).plant(3.1, 5.9, { kind: 'palm' }).plant(-3.1, 5.9, { kind: 'palm' }).soft(-2.9, 1.9, 'E', { style: 'chesterfield', seats: 2 }).soft(2.9, 1.9, 'W', { style: 'chesterfield', seats: 2 }); },
  });
  return L;
};
const floor18 = () => {
  const L = typical(18, { lobbyTo: 6.5 });
  whole(L, arcadia, {
    west(s) {
      s.room('writers', 'Writers’ room', 0, 0, 8, 7.6, { walls: 'SE', glass: 'E', doors: { E: 6.6 }, floor: 'carpetRust', short: 'Writers' }).zone('scripts', 'Script library', 8, 0, 15.79, 9.4, { short: 'Scripts' }).zone('dev', 'Development', 0, 7.6, 9.6, 19.2).zone('bar', 'Director’s bar', 9.6, 9.4, 15.79, 19.2, { short: 'Bar' }).zone('stair', 'Landing', 9.6, 19.2, 15.79, 26).zone('roof', 'Plotting lounge', 0, 19.2, 9.6, 26, { short: 'Plotting' });
      s.meeting(3.9, 3.6, { w: 3.8, d: 1.7, shape: 'oval', n: 10, chair: 'shell' }).moodboard(3.6, 7.5, 'N', { w: 5 }).board(1.4, 1).plant(7.3, 0.7, { kind: 'fig' }); for (const v of [1, 2.9, 4.8, 6.7]) s.shelves(10.8, v, { w: 3.6, h: 1.9 }); s.soft(13.9, 2, 'W', { style: 'chesterfield' }).soft(13.9, 5.6, 'W', { style: 'chesterfield' }).lamp(13.9, 0.8);
      s.pinwheel(2.6, 10.4, { chair: 'ribbed', computer: 'laptop', show: ['Document'] }).pinwheel(7, 10.4, { chair: 'ribbed', computer: 'imac', show: ['Document', 'Timeline'] }).pinwheel(2.6, 15.2, { chair: 'ribbed', computer: 'imac', show: ['Timeline', 'Document'] }).pinwheel(7, 15.2, { chair: 'ribbed', computer: 'laptop', show: ['Document'] }).plant(0.6, 18.2, { kind: 'dragon' }).kitchen(15.7, 12.6, 'W', { w: 4.6 }).island(12.2, 12.6, 'W', { w: 3.8 }).pendants(12.2, 12.6, 'W', { n: 4, gap: 0.9 }).cafe(12.4, 17);
      stairDown(L, s, 12.9, 25, 'chevronWalnut'); s.lounge(3.1, 22.6, { group: 'beanbags' }).lounge(7.2, 24.4, { group: 'window', style: 'tub' }).telescope(8.6, 20.4).plant(0.6, 25.3, { kind: 'olive' }).plant(15, 19.9, { kind: 'palm' });
    },
    east(s) {
      s.room('chair', 'Producer', 0, 0, 7.4, 6, { walls: 'SE', glass: 'S', doors: { S: 6.4 }, floor: 'carpetRust' }).room('legal', 'Contracts', 7.4, 0, 12, 6, { walls: 'SE', glass: 'S', doors: { S: 8.4 }, floor: 'carpetRust' }).zone('vault', 'Film vault', 12, 0, 15.79, 9.4).zone('sales', 'Distribution', 0, 6, 12, 19.2).zone('kitch', 'Trophy wall', 12, 9.4, 15.79, 19.2, { short: 'Trophies' }).room('board', 'Premiere boardroom', 0, 20, 10, 26, { walls: 'NE', glass: 'NE', doors: { N: 8.8 }, floor: 'carpetRust', short: 'Boardroom' }).zone('pass', 'Gallery', 0, 19.2, 10, 20, { view: false }).zone('wait', 'Lounge', 10, 19.2, 15.79, 26);
      s.exec(2.6, 2.4, 'S', { w: 2.3 }).soft(6, 1.6, 'W', { style: 'chesterfield', seats: 2 }).plant(0.6, 5.3, { kind: 'palm' }).exec(9.7, 2.2, 'S', { w: 1.9, show: 'Document' }).safe(14, 0.2, 'S').cabinet(15.7, 5.4, 'W', { w: 2, h: 1.9 }).shelves(12.3, 3.4, 'E', { w: 3, h: 1.9, steel: true }).crates(13.6, 8.4);
      s.dogbone(5.4, 8.8, { chair: 'ribbed', show: ['Map', 'Spreadsheet'] }).dogbone(5.4, 13.2, { chair: 'ribbed', show: ['Spreadsheet', 'Dashboard'] }).cubicles(0.1, 16.9, 'E', { n: 2, chair: 'ribbed', computer: 'monitor' }).booth(5.4, 17.4).plant(10.8, 7, { kind: 'rubber' }).display(13.6, 12.2, 'E').display(13.6, 15, 'E').art(15.7, 11.6, 'W', { seed: 5, w: 1, h: 0.66 }).art(15.7, 13.4, 'W', { seed: 8, w: 1, h: 0.66 }).art(15.7, 15.2, 'W', { seed: 11, w: 1, h: 0.66 });
      s.meeting(4.8, 23.2, { w: 5.8, d: 1.6, shape: 'boat', chair: 'exec' }).plant(0.6, 20.7, { kind: 'palm' }).plant(0.6, 25.3, { kind: 'palm' }).lounge(13, 23.4, { group: 'circle', style: 'tub' }).plant(15, 20.2, { kind: 'dragon' });
    },
    front(s) { s.zone('front', 'Upper foyer', -3.71, 0, 3.71, 6.5, { floor: 'marble' }); s.lounge(0.2, 4, { group: 'benches', style: 'tub' }).plant(3.1, 5.9, { kind: 'palm' }).plant(-3.1, 5.9, { kind: 'palm' }).piano(3.65, 1.6, 'W'); },
  });
  return L;
};

/* ---------- 19: a charity; a food company with a test kitchen ---------- */
const beacon = tenant('beacon', 'Beacon Trust', 'Lifeboats, lighthouses and the people in them', 'peak', ['red', 'cream'], { wood: 'oak', seat: 'cobalt', sofa: 'red', cushion: 'cream', screen: 'sky', rug: 'carpetNavy' }, { floor: 'carpetNavy', facade: 'ribbon' });
const orchard = tenant('orchard', 'Orchard Lane Foods', 'Jam, chutney and strong opinions', 'leaf', ['olive', 'cream'], { wood: 'birch', seat: 'olive', sofa: 'mustard', cushion: 'olive', screen: 'olive', frame: 'white', rug: 'carpetSand', counter: 'terrazzo' }, { floor: 'terrazzo', facade: 'bays', wall: 'wall' });
const floor19 = () => {
  const L = typical(19);
  half(L, 'W', beacon, (s) => {
    s.zone('appeals', 'Appeals', 0, 0, 10.4, 10.4).zone('post', 'Mailing room', 10.4, 0, 15.79, 9.4, { short: 'Mailing' }).room('crew', 'Crew room', 0, 10.4, 7, 16.4, { walls: 'NSE', glass: 'E', doors: { E: 11.6 }, floor: 'plankOak' }).zone('volunteer', 'Volunteers', 7, 10.4, 15.79, 18.8).zone('pass', 'Aisle', 0, 16.4, 7, 18.8, { view: false }).room('training', 'Training hall', 0, 18.8, 9, 26, { walls: 'NE', glass: 'NE', doors: { N: 8 }, floor: 'plankOak', short: 'Training' }).zone('front', 'Reception', 9, 18.8, 15.79, 26, { floor: 'plankOak' });
    s.bench(4.8, 2.1, { n: 5, computer: ['monitor', 'laptop'], show: ['Document', 'Spreadsheet'], storage: true }).bench(4.8, 5.8, { n: 5, computer: ['laptop', 'monitor'], show: ['Map', 'Document'] }).cabinet(4, 10.3, 'N', { w: 4 }).plant(0.6, 9.7, { kind: 'fig' }).cutting(12.6, 2.4, 'E').parcels(14.6, 1.2, 'E').parcels(14.6, 6.4, 'E').copier(13, 9.2, 'N').shelves(10.6, 6.6, 'E', { w: 2.4, h: 1.5 });
    s.meeting(3.4, 13.4, { w: 3.2, d: 1.3, shape: 'race', chair: 'loop' }).trio(9.4, 13.2, { computer: 'laptop', chair: 'loop' }).kitchen(15.7, 12.8, 'W', { w: 4 }).cafe(12.6, 12.4, { n: 4 }).cafe(12.4, 15.4, { n: 4 }).cafe(9.4, 16.6).classroom(4.4, 23, { rows: 3, cols: 3 }).board(1.8, 19.6).podium(3.8, 19.6).reception(11.8, 22.4, 'E').plant(15.1, 25.3, { kind: 'rubber' }).soft(12.6, 25.2, 'N', { seats: 3 }).telescope(9.9, 25.1);
  });
  half(L, 'E', orchard, (s) => {
    s.room('test', 'Test kitchen', 0, 0, 10.6, 8, { walls: 'SE', glass: 'SE', doors: { S: 9.4 } }).zone('larder', 'Larder', 10.6, 0, 15.79, 9.4).zone('brand', 'Brand desks', 0, 8, 10, 18.4, { floor: 'plankPale' }).zone('table', 'The long table', 10, 9.4, 15.79, 18.4, { floor: 'plankPale', short: 'Long table' }).zone('lounge', 'Orchard lounge', 0, 18.4, 9.4, 26, { floor: 'plankPale', short: 'Lounge' }).zone('front', 'Farm shop', 9.4, 18.4, 15.79, 26);
    s.wall(0.1, 0, 7.4, 0, { finish: 'wallSage', name: 'splashback' }); s.kitchen(3.9, 0.12, 'S', { w: 6.4, front: 'olive' }).island(2.4, 3.6, 'S', { w: 3 }).island(6.6, 3.6, 'S', { w: 3 }).pendants(2.4, 3.6, { n: 3 }).pendants(6.6, 3.6, { n: 3 }).freezer(10.5, 2, 'W').freezer(10.5, 3.2, 'W').shelves(5, 7.2, { w: 4, h: 1.5 }).shelves(12, 1.2, { w: 2, h: 1.9 }).shelves(12, 3, { w: 2, h: 1.9 }).shelves(12, 4.8, { w: 2, h: 1.9 }).parcels(14.9, 1.4, 'E').parcels(12, 7.6);
    s.zigzag(4.8, 10.6, { n: 3, computer: ['laptop', 'imac'], show: ['Canvas', 'Spreadsheet'], chair: 'shell' }).zigzag(4.8, 15.4, { n: 3, computer: ['imac', 'laptop'], show: ['Dashboard', 'Canvas'], chair: 'shell' }).plant(0.6, 13, { kind: 'olive' }).meeting(12.6, 13.4, 'E', { w: 6, d: 1.2, chair: 'shell', laptop: false }).pendants(12.6, 13.4, 'E', { n: 5, gap: 1.1 }).moodboard(15.7, 13.4, 'W', { w: 4 });
    s.lounge(3.1, 21.6, { group: 'facing', style: 'slat' }).plant(0.6, 25.3, { kind: 'olive' }).plant(3, 25.2, { kind: 'olive' }).plant(5.4, 25.2, { kind: 'olive' }).planter(6.6, 21.4, 'E', { w: 3 }).soft(8, 24.4, 'N', { style: 'slat' }).display(11.4, 19.4).reception(11.8, 22.6, 'E', { w: 2.4, computer: 'laptop' }).shelves(13, 25.5, { w: 2.6, h: 1.2 }).plant(15.1, 25.2, { kind: 'monstera' });
  });
  return L;
};

/* ---------- 20: trading floor ---------- */
const highwater = tenant('highwater', 'Highwater Capital', 'Patient money since breakfast', 'bars', ['charcoal', 'mustard'], { wood: 'ebony', seat: 'black', sofa: 'leather', leather: 'charcoal', cushion: 'mustard', screen: 'charcoal', rug: 'carpetCharcoal', counter: 'marble' }, { floor: 'carpetCharcoal', facade: 'tall', wall: 'wallNavy', metal: 'ochre' });
const floor20 = () => {
  const L = typical(20, { lobbyTo: 6.5 }), desk = { w: 1.9, d: 0.85, computer: 'triple', show: ['Markets', 'Dashboard', 'Spreadsheet'], chair: 'ribbed', screens: false };
  whole(L, highwater, {
    west(s) {
      s.zone('equities', 'Equities', 0, 0, 12.6, 9.6).zone('rates', 'Rates and currencies', 0, 9.6, 12.6, 19.2, { short: 'Rates' }).zone('spine', 'Risk', 12.6, 0, 15.79, 19.2).room('meet', 'Vault room', 0, 20, 8, 26, { walls: 'NE', glass: 'NE', doors: { N: 7 }, floor: 'marble', short: 'Vault room' }).zone('pass', 'Aisle', 0, 19.2, 8, 20, { view: false }).zone('bell', 'Bell hall', 8, 19.2, 15.79, 26, { floor: 'marble' });
      for (const v of [2.2, 6.1, 10, 13.9, 17.6]) s.bench(5.9, v, { n: 6, ...desk }); s.tv(15.7, 1.4, 'W', { w: 1.9, show: 'Markets' }).tv(15.7, 11.2, 'W', { w: 2.2, show: 'Markets' }).tv(15.7, 13.6, 'W', { w: 2.2, show: 'Dashboard' }).clocks(15.7, 15.6, 'W', { cities: ['London', 'New York', 'Singapore'] }).bench(14.1, 12.4, 'W', { n: 3, sides: 1, ...desk, w: 1.7 }).plant(12.4, 0.6, { kind: 'snake' }).copier(15.7, 17.8, 'W');
      s.meeting(3.9, 23.1, { w: 4, d: 1.5, shape: 'boat', chair: 'exec' }).plant(0.6, 20.7, { kind: 'dragon' }).bell(10.6, 21.4).lounge(12.2, 24, { group: 'library', style: 'chesterfield' }).plant(8.6, 25.3, { kind: 'palm' });
    },
    east(s) {
      for (let i = 0; i < 4; i++) s.room(`partner-${i + 1}`, `Partner ${i + 1}`, 0, i * 4.8, 5.4, (i + 1) * 4.8, { walls: 'SE', glass: 'E', doors: { E: i * 4.8 + 3.9 }, floor: 'chevronWalnut' }).exec(2.6, i * 4.8 + 2.2, 'S', { w: 2.1, show: 'Markets', computer: ['triple', 'imac', 'wide', 'dual'][i] }).plant(0.55, i * 4.8 + 4.2, { kind: ['palm', 'olive', 'fig', 'dragon'][i] }).cabinet(5.25, i * 4.8 + 1.6, 'W', { w: 1.4 });
      s.zone('research', 'Research', 5.4, 0, 15.79, 9.4).zone('kitchen', 'Espresso bar', 5.4, 9.4, 15.79, 19.2, { floor: 'marble' }).room('board', 'Boardroom', 0, 19.2, 10, 26, { walls: 'E', glass: 'E', doors: { E: 20.4 }, floor: 'chevronWalnut' }).zone('wait', 'Client lounge', 10, 19.2, 15.79, 26, { floor: 'marble' });
      s.crescent(10.2, 2, { n: 5, r: 8, ...desk, w: 1.6 }).crescent(10.2, 5.4, { n: 5, r: 8, ...desk, w: 1.6 }).kitchen(15.7, 12.6, 'W', { w: 5, front: 'ebony' }).island(11.8, 12.6, 'W', { w: 4, n: 5 }).pendants(11.8, 12.6, 'W', { n: 4, gap: 0.95 }).cafe(8, 11.4, { n: 4 }).cafe(8, 14.2, { n: 4 }).cafe(8, 17, { n: 4 }).aquarium(12.4, 17.4).safe(6.2, 9.5, 'S');
      s.meeting(4.8, 22.8, { w: 6.4, d: 1.8, shape: 'boat', chair: 'exec' }).plant(0.6, 25.3, { kind: 'palm' }).plant(0.6, 20, { kind: 'palm' }).cabinet(4.8, 19.35, 'S', { w: 4 }).lounge(13.1, 23.2, { group: 'circle', style: 'chesterfield' }).plant(15.1, 20.2, { kind: 'olive' }).plant(15.1, 25.3, { kind: 'dragon' });
    },
    front(s) { s.zone('front', 'Reception', -3.71, 0, 3.71, 6.5, { floor: 'marble' }); s.reception(0, 4.4, 'N', { w: 4, computer: 'monitor' }).plant(-3.1, 5.9, { kind: 'dragon' }).plant(3.1, 5.9, { kind: 'dragon' }).soft(-2.9, 2, 'E', { style: 'chesterfield', seats: 2 }); },
  });
  return L;
};

/* ---------- 21 to 23: headquarters on three floors ---------- */
const solstice = tenant('solstice', 'Solstice Technologies', 'Batteries, grids and bright ideas', 'dot', ['cobalt', 'mustard'], { wood: 'birch', seat: 'cobalt', sofa: 'sky', cushion: 'mustard', screen: 'sky', frame: 'white', rug: 'carpetNavy', counter: 'terrazzo' }, { floor: 'plankPale', facade: 'tall', wall: 'wall' });
const floor21 = () => {
  const L = typical(21, { lobbyTo: 6.5 });
  whole(L, solstice, {
    west(s) {
      s.zone('hall', 'Town hall', 0, 0, 11, 13.4, { floor: 'carpetNavy' }).zone('av', 'Demo bay', 11, 0, 15.79, 9.4, { floor: 'concrete' }).zone('canteen', 'Canteen', 0, 13.4, 9.6, 26).zone('servery', 'Servery', 9.6, 13.4, 15.79, 19.2).zone('link', 'Foyer side', 11, 9.4, 15.79, 13.4, { view: false }).zone('stair', 'Atrium stair', 9.6, 19.2, 15.79, 26);
      s.wall(1.2, 0.3, 7.2, 0.3, { finish: 'wallNavy', name: 'stage-wall' }); s.tv(4.2, 0.45, 'S', { w: 3.2, y: 1.2, show: 'Dashboard' }).podium(1.4, 2).classroom(4.6, 5.8, { rows: 3, cols: 4, chair: 'shell' }).tiers(4.6, 13.2, 'N', { w: 7.2 }).plant(10.2, 0.8, { kind: 'palm' }).robot(13.4, 2.4).display(13.4, 5.2).crates(12.2, 7.6).printer3d(15, 7).board(9.9, 11, 'W');
      for (const [u, v] of [[2, 15.4], [5, 15.4], [2, 18.4], [5, 18.4], [2, 21.4], [5, 21.4], [2, 24.4], [5, 24.4]]) s.cafe(u, v, { n: 4 }); s.planter(7, 17, 'E', { w: 3.4 }).planter(7, 22.6, 'E', { w: 3.4 }).kitchen(15.7, 13.6, 'W', { w: 4.6 }).island(12.4, 13.9, 'W', { w: 3 }).vending(15.7, 16.6, 'W').vending(15.7, 17.6, 'W').water(15.7, 18.4, 'W').cafe(11.4, 17.2, { n: 4 }); stairUp(L, s, 12.9, 25); s.plant(9.9, 25.2, { kind: 'olive' }).plant(0.6, 13.9, { kind: 'fig' });
    },
    east(s) {
      s.zone('studio', 'Customer studio', 0, 0, 10, 10, { floor: 'concrete', short: 'Studio' }).room('meet-1', 'Meeting room Volt', 10, 0, 15.79, 4.6, { walls: 'WS', glass: 'WS', doors: { S: 11.2 }, short: 'Volt' }).room('meet-2', 'Meeting room Ohm', 10, 4.6, 15.79, 9.2, { walls: 'WS', glass: 'WS', doors: { W: 8.4 }, short: 'Ohm' }).zone('people', 'People team', 0, 10, 10, 19.2).zone('lockers', 'Lockers', 10, 9.2, 15.79, 19.2).zone('play', 'Games corner', 0, 19.2, 9, 26, { short: 'Games' }).zone('wait', 'Visitors', 9, 19.2, 15.79, 26);
      s.model(2, 1.6).model(5.4, 1.6).robot(8.4, 2).workbench(0.1, 6, 'E').cutting(4.4, 6.2).display(7.6, 8.6).meeting(13, 2.2, { w: 3, d: 1.1, shape: 'race', chair: 'loop' }).meeting(13, 6.8, { shape: 'hex', w: 2.2, d: 1.9, n: 6, chair: 'loop' });
      s.ring(2.9, 12.8, { n: 7, r: 1.9, computer: 'laptop', chair: 'shell' }).ring(7.7, 16.8, { n: 7, r: 1.9, computer: 'laptop', chair: 'shell' }).plant(7.4, 12, { kind: 'monstera' }).plant(2.6, 16.8, { kind: 'palm' }).lockers(15.7, 11.4, 'W', { w: 3.2 }).lockers(15.7, 14.6, 'W', { w: 2.4, front: 'mustard' }).lockers(10.1, 13.6, 'E', { w: 4 }).bikes(13, 17.4).pingpong(2.6, 21).pool(6.9, 21).arcade(1, 25.8, 'N').arcade(2, 25.8, 'N').soft(4.4, 24.8, 'N', { style: 'beanbag' }).soft(5.7, 24.9, 'N', { style: 'beanbag' }).soft(7, 24.8, 'N', { style: 'beanbag' }).lounge(12.4, 22.4, { group: 'circle', style: 'swivel' }).plant(15.1, 25.3, { kind: 'palm' }).plant(9.6, 25.3, { kind: 'dragon' });
    },
    front(s) { s.zone('front', 'Main reception', -3.71, 0, 3.71, 6.5, { floor: 'terrazzo' }); s.curvedesk(0, 4.4, 'N').plant(3.1, 5.8, { kind: 'olive' }).plant(-3.1, 5.8, { kind: 'olive' }).infokiosk(2.8, 1.2, 'N'); },
  });
  return L;
};
const floor22 = () => {
  const L = typical(22, { lobbyTo: 6.5 }), eng = { computer: ['dual', 'wide'], show: ['Code', 'Dashboard', 'Drawing'], chair: 'loop', legs: 'lift' };
  whole(L, solstice, {
    west(s) {
      s.zone('firm', 'Firmware', 0, 0, 12, 10.4, { floor: 'carpetNavy' }).zone('cells', 'Cell chemistry', 12, 0, 15.79, 9.4, { floor: 'mosaic', short: 'Cells' }).zone('grid', 'Grid software', 0, 10.4, 9.6, 19.2, { floor: 'carpetNavy' }).zone('bar', 'Coffee point', 9.6, 10.4, 15.79, 19.2).zone('gap', 'Aisle', 12, 9.4, 15.79, 10.4, { view: false }).zone('stair', 'Atrium stairs', 9.6, 19.2, 15.79, 26).zone('think', 'Think tank', 0, 19.2, 9.6, 26);
      for (const [u, v] of [[3.6, 2.2], [3.6, 6.4]]) s.dogbone(u, v, eng); s.trio(9.4, 2.4, eng).trio(9.4, 6.4, eng).fume(14.6, 0.1, 'S').freezer(13.1, 0.1, 'S').workbench(12.2, 4.4, 'E').plant(0.5, 9.6, { kind: 'dragon' }).plant(7.8, 9.4, { kind: 'snake' });
      s.bench(4.5, 12.6, { n: 5, ...eng }).bench(4.5, 16.6, { n: 5, ...eng }).kitchen(15.7, 13, 'W', { w: 4 }).cafe(12.2, 12.2, { n: 4 }).cafe(12.2, 15, { n: 4 }); stairDown(L, s, 12.9, 25, 'plankPale'); stairUp(L, s, 10.8, 25); s.curve(2.4, 22.6, 'S', { r: 1.8, sweep: 3, colour: 'mustard' }).soft(2.4, 21.8, 'S', { style: 'tub', seats: 2 }).curve(6.6, 22.6, 'S', { r: 1.8, sweep: 3, colour: 'cobalt' }).soft(6.6, 21.8, 'S', { style: 'tub', seats: 2 }).board(2.4, 25.2).board(6.6, 25.2).plant(9, 20, { kind: 'monstera' });
    },
    east(s) {
      s.room('ops', 'Network operations', 0, 0, 9.4, 9.2, { walls: 'SE', glass: 'SE', doors: { S: 8 }, floor: 'carpetCharcoal', short: 'Operations' }).zone('server', 'Rack alley', 9.4, 0, 15.79, 9.4, { floor: 'concrete' }).zone('design', 'Design', 0, 9.2, 9.4, 19.2, { floor: 'carpetNavy' }).zone('proto', 'Prototype lab', 9.4, 9.4, 15.79, 19.2, { floor: 'concrete', short: 'Prototypes' }).zone('phones', 'Calls', 0, 19.2, 6, 26).room('meet', 'Meeting room Ampere', 6, 19.2, 11.4, 26, { walls: 'NWE', glass: 'NWE', doors: { N: 10.4 }, short: 'Ampere' }).zone('side', 'Window lounge', 11.4, 19.2, 15.79, 26);
      s.wall(0.8, 0.3, 8.4, 0.3, { finish: 'wallCharcoal', name: 'video-wall' }); s.tv(2.8, 0.45, 'S', { w: 2.6, y: 1.16, show: 'Dashboard' }).tv(6.2, 0.45, 'S', { w: 2.6, y: 1.16, show: 'Map' }).crescent(4.5, 3.4, { n: 4, r: 6, w: 1.6, computer: 'triple', show: ['Dashboard', 'Code'], chair: 'ribbed' }).crescent(4.5, 6.4, { n: 4, r: 7, w: 1.6, computer: 'triple', show: ['Dashboard', 'Map'], chair: 'ribbed' }).servers(11, 0.15, 'S').servers(13.2, 0.15, 'S').servers(11, 4.4, 'S').plant(14.9, 5.6, { kind: 'snake' });
      s.pinwheel(2.6, 11.8, { ...eng, show: ['Canvas'] }).pinwheel(7, 11.8, { ...eng, show: ['Canvas', 'Code'] }).pinwheel(2.6, 16.6, { ...eng, show: ['Canvas', 'Code'] }).pinwheel(7, 16.6, { ...eng, show: ['Canvas'] }).robot(12, 11.4).workbench(15.7, 11.6, 'W').workbench(15.7, 14, 'W').printer3d(10.6, 14.2).printer3d(11.5, 14.2).printer3d(12.4, 14.2).cutting(12.4, 17).phones(2.6, 19.5, 'S', { n: 4, colour: 'sky' }).cafe(1.6, 23.2).cafe(4, 24.2).meeting(8.6, 22.8, 'E', { w: 3.6, d: 1.3, chair: 'loop' }).lounge(13.6, 22.6, 'E', { group: 'window', style: 'tub' }).plant(15, 25.3, { kind: 'palm' });
    },
    front(s) { s.zone('front', 'Landing', -3.71, 0, 3.71, 6.5); s.lounge(0, 4.2, { group: 'poufs' }).plant(3.1, 5.9, { kind: 'fig' }).plant(-3.1, 0.7, { kind: 'snake' }); },
  });
  return L;
};
const floor23 = () => {
  const L = typical(23, { lobbyTo: 6.5 });
  whole(L, solstice, {
    west(s) {
      s.zone('garden', 'Winter garden', 0, 0, 11, 11.4, { floor: 'plankOak' }).zone('library', 'Library', 11, 0, 15.79, 9.4).zone('exec', 'Executive desks', 0, 11.4, 9.6, 19.2, { floor: 'carpetNavy', short: 'Executives' }).zone('bar', 'Garden bar', 9.6, 9.4, 15.79, 19.2).zone('gap', 'Garden path', 9.6, 9.4, 11, 11.4, { view: false }).zone('stair', 'Stair top', 9.6, 19.2, 15.79, 26).zone('sky', 'Sky lounge', 0, 19.2, 9.6, 26);
      for (const [u, v, k] of [[0.9, 0.9, 'palm'], [3, 1, 'olive'], [5.4, 0.9, 'palm'], [7.8, 1, 'olive'], [10.1, 0.9, 'palm'], [0.9, 4, 'monstera'], [0.9, 7, 'olive'], [0.9, 10.2, 'palm'], [10.2, 4.2, 'fern'], [10.2, 7, 'fig']]) s.plant(u, v, { kind: k }); s.tree(5.6, 5.1).lounge(3.1, 7.8, { group: 'circle', style: 'slat' }).lounge(7.6, 8.6, { group: 'benches', style: 'slat' }).planter(3.4, 3.2, { w: 2.4 }).planter(8, 3.2, { w: 2.4 });
      for (const v of [1.2, 3.2, 5.2]) s.shelves(13, v, { w: 3, h: 1.9 }); s.soft(12.4, 7.2, 'N', { style: 'chesterfield' }).teamtable(4.4, 13.2, { n: 4, computer: 'imac', chair: 'ribbed', show: ['Document', 'Dashboard'] }).teamtable(4.4, 17, { n: 4, computer: 'laptop', chair: 'ribbed', show: ['Spreadsheet', 'Document'] }).kitchen(15.7, 12.6, 'W', { w: 4.4, front: 'cobalt' }).island(12.2, 12.6, 'W', { w: 3.4 }).pendants(12.2, 12.6, 'W', { n: 3, gap: 1 }).cafe(12.2, 16.8, { n: 4 }); stairDown(L, s, 10.8, 25, 'plankPale'); s.soft(13.9, 23.4, 'W', { style: 'swivel' }).soft(13.9, 24.8, 'W', { style: 'swivel' }).lounge(3.1, 22.6, { group: 'corner', style: 'tub' }).telescope(7.6, 21.2).plant(7.9, 25.2, { kind: 'palm' });
    },
    east(s) {
      s.room('ceo', 'Chief executive', 0, 0, 8, 6.4, { walls: 'SE', glass: 'SE', doors: { S: 6.8 }, floor: 'chevronOak', short: 'Chief exec' }).room('board', 'Solstice boardroom', 8, 0, 15.79, 8.2, { walls: 'S', glass: 'S', doors: { S: { at: 10, double: true, w: 0.9 } }, floor: 'carpetNavy', short: 'Boardroom' }).room('cfo', 'Finance director', 0, 6.4, 5.4, 11.2, { walls: 'SE', glass: 'E', doors: { E: 10.2 }, floor: 'chevronOak', short: 'Finance' }).room('coo', 'Operations director', 0, 11.2, 5.4, 16, { walls: 'SE', glass: 'E', doors: { E: 15 }, floor: 'chevronOak', short: 'Operations' }).zone('strategy', 'Strategy', 5.4, 8.2, 15.79, 19.2).zone('hall', 'Quiet hall', 5.4, 6.4, 8, 8.2, { view: false }).zone('lounge', 'Founders’ lounge', 0, 16, 5.4, 26).zone('terrace', 'South terrace', 5.4, 19.2, 15.79, 26, { floor: 'plankOak' });
      s.exec(2.8, 2.4, 'S', { w: 2.4, computer: 'wide' }).soft(6.9, 1.5, 'W', { style: 'tub' }).soft(6.9, 3, 'W', { style: 'tub' }).plant(0.6, 5.7, { kind: 'palm' }).meeting(11.3, 4.2, { w: 5.2, d: 1.9, shape: 'oval', n: 12, chair: 'exec' }).plant(15, 0.7, { kind: 'olive' }).exec(2.6, 8.6, 'S', { w: 2, show: 'Spreadsheet', computer: 'dual' }).exec(2.6, 13.4, 'S', { w: 2, show: 'Dashboard', computer: 'wide' });
      s.xcluster(9, 11.4, { chair: 'ribbed', computer: 'wide', show: ['Dashboard', 'Document'] }).xcluster(9, 16, { chair: 'ribbed', computer: 'wide', show: ['Spreadsheet', 'Dashboard'] }).cabinet(15.7, 12.4, 'W', { w: 4 }).booth(13, 16).lounge(2.6, 18.6, { group: 'facing', style: 'chesterfield' }).shelves(4.6, 22, 'E', { w: 2.4, h: 1.5 }).globe(1.4, 22).soft(1.8, 24.6, 'N', { style: 'daybed' }).lounge(9, 22.6, { group: 'benches', style: 'slat' }).lounge(13.2, 23.6, { group: 'window', style: 'slat' }).plant(15.1, 20, { kind: 'olive' }).plant(15.1, 25.3, { kind: 'palm' }).planter(8.4, 25.4, { w: 4 });
    },
    front(s) { s.zone('front', 'Executive landing', -3.71, 0, 3.71, 6.5); s.reception(0, 4.2, 'N', { w: 2.4, computer: 'laptop' }).plant(3.1, 5.9, { kind: 'palm' }).plant(-3.1, 5.9, { kind: 'olive' }).soft(-2.9, 2.2, 'E', { style: 'tub' }).soft(2.9, 2.2, 'W', { style: 'tub' }); },
  });
  return L;
};

/* ---------- 24: property company with the view ---------- */
const skyline = tenant('skyline', 'Skyline Estates', 'We sell the view, and keep the best one', 'peak', ['navy', 'mustard'], { wood: 'walnut', seat: 'sand', sofa: 'cream', cushion: 'navy', screen: 'sand', leather: 'tan', rug: 'carpetSand', counter: 'marble' }, { floor: 'chevronOak', facade: 'tall', metal: 'ochre' });
const floor24 = () => {
  const L = typical(24, { lobbyTo: 6.5 });
  whole(L, skyline, {
    west(s) {
      s.zone('gallery', 'Model gallery', 0, 0, 11, 11, { floor: 'marble' }).zone('suite', 'Brochure room', 11, 0, 15.79, 9.4, { short: 'Brochures' }).zone('agents', 'Agents', 0, 11, 9.6, 19.2).zone('bar', 'Champagne bar', 9.6, 9.4, 15.79, 26, { floor: 'marble', short: 'Bar' }).zone('gap', 'Aisle', 9.6, 9.4, 11, 11, { view: false }).zone('sunset', 'Sunset lounge', 0, 19.2, 9.6, 26);
      for (const [u, v] of [[2.6, 2.4], [6.6, 2.4], [2.6, 6], [6.6, 6]]) s.model(u, v); s.display(4.6, 9.2).plant(10.2, 0.8, { kind: 'olive' }).plant(0.7, 10, { kind: 'palm' }).telescope(0.9, 4.2).shelves(13, 1.4, { w: 3, h: 1.5 }).meeting(13, 5, { shape: 'round', w: 1.4, n: 5, chair: 'shell' });
      for (const [u, v, t] of [[2.4, 13.2, 'S'], [6.6, 13.2, 'S'], [2.4, 17.2, 'N'], [6.6, 17.2, 'N']]) s.exec(u, v, t, { w: 1.9, computer: 'imac', show: 'Map', chair: 'shell' }); s.kitchen(15.7, 12.6, 'W', { w: 4.6 }).island(12, 12.8, 'W', { w: 4.6, n: 6 }).pendants(12, 12.8, 'W', { n: 5, gap: 0.95 }).piano(15.6, 17.4, 'W').lounge(12.4, 21.4, { group: 'circle', style: 'tub' }).lounge(3.2, 22.6, { group: 'corner', style: 'tub' }).lounge(7.6, 24.6, { group: 'window', style: 'swivel' }).plant(0.6, 25.3, { kind: 'palm' }).plant(15, 25.2, { kind: 'palm' }).telescope(8.8, 20.6);
    },
    east(s) {
      s.room('board', 'Skyline boardroom', 0, 0, 10.4, 7.4, { walls: 'SE', glass: 'SE', doors: { S: { at: 8.4, double: true, w: 0.9 } }, floor: 'carpetSand', short: 'Boardroom' }).zone('art', 'Art wall', 10.4, 0, 15.79, 9.4).room('md', 'Managing director', 0, 7.4, 7.4, 13.6, { walls: 'SE', glass: 'E', doors: { E: 12.6 }, floor: 'carpetSand', short: 'Director' }).zone('lettings', 'Lettings', 7.4, 7.4, 15.79, 19.2).zone('pa', 'Assistants', 0, 13.6, 7.4, 19.2).room('show', 'Show apartment', 0, 19.2, 10, 26, { walls: 'NE', doors: { N: 8.8 }, floor: 'plankPale' }).zone('wait', 'East lounge', 10, 19.2, 15.79, 26);
      s.meeting(4.8, 3.6, { w: 6.6, d: 1.7, shape: 'race', chair: 'exec' }).plant(0.6, 0.7, { kind: 'palm' }).plant(0.6, 6.6, { kind: 'dragon' }).art(15.7, 1.2, 'W', { seed: 3, w: 1.1, h: 0.72 }).art(15.7, 4.6, 'W', { seed: 6, w: 1.1, h: 0.72 }).art(15.7, 6.2, 'W', { seed: 11, w: 1.1, h: 0.72 }).display(13.2, 4.4).soft(11.6, 7.4, 'E', { style: 'pouf' });
      s.exec(2.8, 10, 'S', { w: 2.4, computer: 'wide', show: 'Map' }).soft(6.2, 9.4, 'W', { style: 'tub', seats: 2 }).plant(0.6, 12.9, { kind: 'olive' }).trio(10.2, 11.6, { computer: 'imac', show: ['Map', 'Spreadsheet'], chair: 'shell' }).trio(12.9, 15.2, { computer: 'imac', show: ['Spreadsheet', 'Map'], chair: 'shell' }).cabinet(15.7, 11.4, 'W', { w: 2 }).bench(3, 16, { n: 3, computer: 'imac', show: ['Document'], chair: 'shell' });
      s.kitchen(2.6, 19.35, 'S', { w: 3.4, front: 'navy' }).island(3, 22, 'S', { w: 2 }).soft(6.9, 21.4, 'W', { style: 'tub', seats: 2 }).cafe(2, 24.6, { n: 4 }).soft(8.6, 24.8, 'W', { style: 'daybed' }).lamp(9.4, 23).lounge(13, 23, { group: 'library', style: 'chesterfield' }).plant(15.1, 20, { kind: 'olive' }).plant(15.1, 25.4, { kind: 'palm' }).copier(9, 18.2, 'E');
    },
    front(s) { s.zone('front', 'Reception', -3.71, 0, 3.71, 6.5, { floor: 'marble' }); s.reception(0, 4.4, 'N', { w: 3.2, computer: 'imac' }).plant(3.1, 5.9, { kind: 'olive' }).plant(-3.1, 5.9, { kind: 'olive' }).soft(2.9, 2, 'W', { style: 'tub', seats: 2 }); },
  });
  return L;
};

export const HIGH = { 17: floor17, 18: floor18, 19: floor19, 20: floor20, 21: floor21, 22: floor22, 23: floor23, 24: floor24 };
