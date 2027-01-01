// Everything you can sit on. Each seat carries a `seat` record that the sitting interaction reads:
// { eye, out, turn } where eye is [height, forward] and out is how far it slides back (0 = fixed).
import * as THREE from 'three';
import { Assembly, bentPanel, box, contactShadow, cyl } from '../core/kit.js';

function swivelTemplate(m, { back = 0.56, seatMat = m.fabric, headrest = false } = {}) {
  const g = new THREE.Group(); g.name = 'chair';
  const base = new Assembly('base');
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3, c = Math.cos(a), s = Math.sin(a);
    base.add(m.blackSoft, box(0.29, 0.028, 0.045, { r: 0.01 }), [c * 0.155, 0.095, -s * 0.155], [0, a, -0.07]);
    base.add(m.black, cyl(0.007, 0.007, 0.04, 5), [c * 0.29, 0.07, -s * 0.29]);
    for (const k of [-1, 1]) base.add(m.black, cyl(0.028, 0.028, 0.018, 9), [c * 0.29 + s * 0.015 * k, 0.028, -s * 0.29 + c * 0.015 * k], [Math.PI / 2, 0, -a]);
  }
  base.add(m.blackSoft, cyl(0.04, 0.05, 0.05, 18), [0, 0.105, 0]).add(m.black, cyl(0.027, 0.027, 0.16, 16), [0, 0.2, 0]).add(m.steel, cyl(0.016, 0.016, 0.14, 14), [0, 0.33, 0]);
  g.add(base.build());

  const top = new Assembly('swivel'), mid = 0.54 + back / 2;
  top.add(m.blackSoft, box(0.2, 0.045, 0.24, { r: 0.012 }), [0, 0.405, 0.01]);
  top.add(seatMat, bentPanel(0.5, 0.48, headrest ? 0.11 : 0.085, (x, y) => -0.012 * (1 - x * x) - 0.03 * Math.max(0, -y - 0.45)), [0, 0.47, 0], [-Math.PI / 2, 0, 0]);
  top.add(m.blackSoft, box(0.44, 0.02, 0.42, { r: 0.01 }), [0, 0.432, 0]);
  top.add(seatMat, bentPanel(headrest ? 0.52 : 0.46, back, headrest ? 0.085 : 0.045, (x, y) => -0.055 * x * x - 0.035 * Math.exp(-Math.pow((y + 0.45) * 2.4, 2))), [0, mid, 0.255], [0.12, 0, 0]);
  if (headrest) top.add(seatMat, bentPanel(0.36, 0.17, 0.07, (x) => -0.03 * x * x), [0, 0.54 + back + 0.07, 0.3], [0.05, 0, 0]);
  top.add(m.blackSoft, box(0.07, back * 0.75, 0.026, { r: 0.01, seg: 2 }), [0, 0.63, headrest ? 0.31 : 0.29], [0.12, 0, 0]).add(m.blackSoft, box(0.07, 0.026, 0.2, { r: 0.01 }), [0, 0.42, 0.19]);
  for (const s of [-1, 1]) top.add(m.blackSoft, box(0.03, 0.2, 0.05, { r: 0.01 }), [s * 0.275, 0.55, 0.06]).add(m.blackSoft, box(0.1, 0.02, 0.05, { r: 0.008 }), [s * 0.235, 0.445, 0.06]).add(m.black, box(0.075, 0.026, 0.25, { r: 0.012, seg: 2 }), [s * 0.275, 0.655, 0.03]);
  g.add(top.build());
  return g;
}

/** Five-star base on casters, shared by the other swivel chairs. */
function starBase(m, arm = m.blackSoft, column = 0.41) {
  const b = new Assembly('base');
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3, c = Math.cos(a), s = Math.sin(a); b.add(arm, box(0.28, 0.026, 0.04, { r: 0 }), [c * 0.15, 0.085, -s * 0.15], [0, a, -0.06]).add(m.rubber, cyl(0.027, 0.027, 0.034, 9), [c * 0.285, 0.027, -s * 0.285], [Math.PI / 2, 0, -a]); }
  return b.add(m.chrome, cyl(0.02, 0.026, column - 0.08, 12), [0, 0.08 + (column - 0.08) / 2, 0]);
}
const swivelPair = (base, top) => { const g = new THREE.Group(); g.name = 'chair'; g.add(base.build(), top.build()); return g; };

/** Chair shapes besides the standard mesh one. All read the palette, so a theme recolours them. */
const STYLES = {
  /** Rounded back on a slim frame. */
  loop: { name: 'Loop chair', note: 'Padded seat and a rounded upholstered back on a slim frame.', make(m) {
    const t = new Assembly('swivel').add(m.fabric, box(0.5, 0.075, 0.48, { r: 0.035, seg: 2 }), [0, 0.455, 0]).add(m.fabric, bentPanel(0.44, 0.46, 0.05, (x) => -0.07 * x * x), [0, 0.78, 0.25], [0.1, 0, 0]).add(m.blackSoft, box(0.05, 0.4, 0.02, { r: 0 }), [0, 0.58, 0.285], [0.1, 0, 0]).add(m.blackSoft, box(0.05, 0.02, 0.26, { r: 0 }), [0, 0.41, 0.16]);
    for (const s of [-1, 1]) t.add(m.blackSoft, box(0.02, 0.2, 0.03, { r: 0 }), [s * 0.27, 0.54, 0.05]).add(m.blackSoft, box(0.05, 0.022, 0.22, { r: 0.008 }), [s * 0.27, 0.645, 0.03]);
    return swivelPair(starBase(m, m.blackSoft), t);
  } },
  /** Tall ribbed back on a polished base. */
  ribbed: { name: 'High-back chair', note: 'Tall ribbed back, loop arms and a polished five-star base.', make(m) {
    const t = new Assembly('swivel').add(m.fabric, box(0.48, 0.06, 0.48, { r: 0.028, seg: 2 }), [0, 0.455, 0]);
    for (let i = 0; i < 6; i++) t.add(m.fabric, box(0.46 - i * 0.008, 0.108, 0.038, { r: 0.016, seg: 1 }), [0, 0.56 + i * 0.113, 0.235 + i * 0.016], [0.13, 0, 0]);
    for (const s of [-1, 1]) t.add(m.chrome, box(0.024, 0.18, 0.026, { r: 0 }), [s * 0.262, 0.55, 0.13]).add(m.chrome, box(0.03, 0.022, 0.28, { r: 0 }), [s * 0.262, 0.645, 0.06]).add(m.chrome, box(0.024, 0.2, 0.026, { r: 0 }), [s * 0.262, 0.55, -0.07]);
    return swivelPair(starBase(m, m.chrome), t);
  } },
  /** Moulded tub on tapered timber legs. */
  shell: { name: 'Shell chair', note: 'Moulded bucket seat on four tapered timber legs.', make(m) {
    const t = new Assembly('swivel').add(m.fabric, bentPanel(0.5, 0.46, 0.045, (x, y) => 0.05 * x * x + 0.03 * Math.max(0, y)), [0, 0.45, 0], [-Math.PI / 2, 0, 0]).add(m.fabric, bentPanel(0.5, 0.42, 0.04, (x) => -0.13 * x * x), [0, 0.65, 0.24], [0.2, 0, 0]), b = new Assembly('base').add(m.black, box(0.28, 0.02, 0.28, { r: 0 }), [0, 0.415, 0]);
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.add(m.oak, cyl(0.016, 0.011, 0.43, 8), [x * 0.17, 0.21, z * 0.17], [z * 0.16, 0, -x * 0.16]);
    return swivelPair(b, t);
  } },
  /** Cantilever chair for meeting rooms. */
  sled: { name: 'Cantilever chair', note: 'Slim seat and back on a bent steel sled.', make(m) {
    const t = new Assembly('swivel').add(m.leather, box(0.48, 0.05, 0.46, { r: 0.02, seg: 2 }), [0, 0.455, 0]).add(m.leather, bentPanel(0.46, 0.44, 0.04, (x) => -0.03 * x * x), [0, 0.74, 0.245], [0.14, 0, 0]);
    for (const s of [-1, 1]) t.add(m.chrome, box(0.022, 0.022, 0.5, { r: 0 }), [s * 0.25, 0.011, 0]).add(m.chrome, box(0.022, 0.62, 0.022, { r: 0 }), [s * 0.25, 0.32, -0.24]).add(m.chrome, box(0.022, 0.022, 0.46, { r: 0 }), [s * 0.25, 0.635, -0.02]).add(m.chrome, box(0.022, 0.34, 0.022, { r: 0 }), [s * 0.25, 0.76, 0.245], [0.14, 0, 0]).add(m.chrome, box(0.022, 0.022, 0.46, { r: 0 }), [s * 0.25, 0.43, 0]);
    return swivelPair(new Assembly('base').add(m.chrome, box(0.5, 0.022, 0.022, { r: 0 }), [0, 0.011, 0.24]), t);
  } },
  /** Counter-height stool for drafting tables and standing desks. */
  drafter: { name: 'Draughting stool', note: 'High swivel stool with a foot ring and a short back.', eye: [1.4, 0.1], make(m) {
    const t = new Assembly('swivel').add(m.fabric, cyl(0.2, 0.19, 0.07, 24), [0, 0.7, 0]).add(m.fabric, bentPanel(0.36, 0.2, 0.04, (x) => -0.05 * x * x), [0, 0.96, 0.2], [0.1, 0, 0]).add(m.blackSoft, box(0.04, 0.3, 0.02, { r: 0 }), [0, 0.82, 0.215]);
    return swivelPair(starBase(m, m.blackSoft, 0.67).add(m.chrome, new THREE.TorusGeometry(0.19, 0.011, 6, 24).rotateX(Math.PI / 2), [0, 0.28, 0]).add(m.chrome, box(0.38, 0.014, 0.014, { r: 0 }), [0, 0.28, 0]), t);
  } },
};

const cache = new WeakMap();
const template = (m, key, make) => { if (!cache.has(m)) cache.set(m, {}); return (cache.get(m)[key] ??= make()); };

/** Office chair facing -z. It slides along its own +z and turns on its column. */
export function addSwivelChair(ctx, parent, { id, facts, at: [x, z], turn = 0, rest = 0, spin = 0, executive = false, slide = 0.38, computer = null, name, style }) {
  const { mats: m } = ctx, look = STYLES[style], rig = new THREE.Group(); rig.name = `${id}-spot`; rig.position.set(x, 0, z); rig.rotation.y = turn; parent.add(rig);
  const chair = (look ? template(m, style, () => look.make(m)) : executive ? template(m, 'exec', () => swivelTemplate(m, { back: 0.74, seatMat: m.leather, headrest: true })) : template(m, 'task', () => swivelTemplate(m))).clone(true);
  const swivel = chair.getObjectByName('swivel'); swivel.rotation.y = rest; chair.getObjectByName('base').rotation.y = spin; chair.name = id; chair.userData.moves = true; chair.add(contactShadow(0.85, 0.85, 0.42)); rig.add(chair);
  const state = { out: false }, block = () => ctx.setBlock(chair, true, [0.3, 0.32]), key = `chair:${chair.uuid}`; ctx.later(block);
  const move = (z1, r1, time = 0.9) => { const z0 = chair.position.z, r0 = swivel.rotation.y; ctx.tweens.run(key, time, (k) => { chair.position.z = z0 + (z1 - z0) * k; swivel.rotation.y = r0 + (r1 - r0) * k; ctx.shadows(); }, block); };
  const item = ctx.register(chair, {
    name: name ?? look?.name ?? (executive ? 'Executive chair' : 'Swivel chair'), kind: 'Seating', note: look ? look.note : executive ? 'High-back leather chair with a headrest.' : 'Ergonomic mesh back, height column, five casters.', facts,
    status: () => (ctx.app.seat === item ? 'You are sitting here' : state.out ? 'Pulled out' : 'Tucked in'), computer,
    seat: { eye: look?.eye ?? [1.17, 0.1], moving: chair, swivel, out: slide, seated: 0.07, done() { state.out = false; } },
    actions: [
      { id: 'sit', label: () => (ctx.app.seat === item ? 'Stand up' : 'Sit down'), run: () => ctx.app.sit(item) },
      { id: 'slide', label: () => (state.out ? 'Tuck in' : 'Pull out'), run() { if (ctx.app.seat === item) return; state.out = !state.out; move(state.out ? slide : 0, state.out ? rest + 0.7 : rest); } },
      { id: 'swivel', label: () => 'Swivel', run() { if (ctx.app.seat !== item) move(state.out ? slide : 0, swivel.rotation.y + Math.PI / 2, 1); } },
    ],
  });
  return item;
}

export function fixedSeat(ctx, parent, object, { id, facts, at: [x, z], turn = 0, name, note, eye, half, shadow }) {
  object.name = id; object.position.set(x, 0, z); object.rotation.y = turn; object.add(contactShadow(...shadow)); parent.add(object);
  ctx.solid(object, half);
  const item = ctx.register(object, { name, kind: 'Seating', note, facts, front: [0, -1], status: () => (ctx.app.seat === item ? 'You are sitting here' : null), seat: { eye, moving: null, out: 0 },
    actions: [{ id: 'sit', label: () => (ctx.app.seat === item ? 'Stand up' : 'Sit down'), run: () => ctx.app.sit(item) }] });
  return item;
}

/** Upholstered armchair or sofa facing -z. seats > 1 makes a sofa. */
export function addArmchair(ctx, parent, { seats = 1, black = false, cushion = true, compact = false, ...o }) {
  const { mats: m } = ctx, f = black ? m.leather : m.linen, sw = compact ? 0.5 : seats > 1 ? 0.68 : 0.56, arm = compact ? 0.07 : 0.15, w = sw * seats + arm * 2, d = compact ? 0.64 : 0.8, a = new Assembly('armchair');
  a.add(f, box(w - 0.04, 0.2, d - 0.06, { r: 0.03, seg: 2 }), [0, 0.22, 0]).add(f, box(w - 0.02, compact ? 0.44 : 0.52, 0.17, { r: 0.055, seg: 3 }), [0, 0.53, d / 2 - 0.1], [0.12, 0, 0]);
  for (const s of [-1, 1]) a.add(f, box(arm, compact ? 0.4 : 0.47, d - 0.04, { r: 0.045, seg: 3 }), [s * (w / 2 - arm / 2), compact ? 0.35 : 0.36, -0.01]);
  for (let i = 0; i < seats; i++) { const x = (i - (seats - 1) / 2) * sw; a.add(f, box(sw - 0.012, 0.14, d - 0.2, { r: 0.045, seg: 3 }), [x, 0.385, -0.06]).add(f, box(sw - 0.02, 0.38, 0.13, { r: 0.05, seg: 3 }), [x, 0.62, d / 2 - 0.21], [0.16, 0, 0]); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) a.add(m.black, cyl(0.018, 0.014, 0.13, 10), [x * (w / 2 - 0.08), 0.065, z * (d / 2 - 0.09)]);
  if (cushion && !black) for (const x of seats > 1 ? [-1, 1] : [0]) a.add(m.cushion, box(0.38, 0.36, 0.11, { r: 0.05, seg: 3 }), [x * (w / 2 - arm - 0.22), 0.62, d / 2 - 0.33], [0.32, x * -0.16, x * 0.12]);
  const label = seats > 1 ? 'Sofa' : 'Armchair';
  return fixedSeat(ctx, parent, a.build(), { name: label, note: seats > 1 ? 'Three-seat sofa in light grey linen.' : black ? 'Black leather armchair.' : 'Light grey linen armchair.', eye: [1.08, 0.02], shadow: [w * 1.2, d * 1.3, 0.4], ...o });
}

/** Simple upholstered dining chair facing -z. */
export function addDiningChair(ctx, parent, o) {
  const { mats: m } = ctx, a = new Assembly('dining-chair');
  a.add(m.linen, box(0.46, 0.07, 0.46, { r: 0.03, seg: 2 }), [0, 0.46, 0]).add(m.linen, bentPanel(0.44, 0.42, 0.05, (x) => -0.05 * x * x), [0, 0.7, 0.22], [0.14, 0, 0]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) a.add(m.oak, cyl(0.017, 0.012, 0.44, 10), [x * 0.19, 0.22, z * 0.19], [z * 0.05, 0, -x * 0.05]);
  return fixedSeat(ctx, parent, a.build(), { name: 'Dining chair', note: 'Light grey seat on tapered oak legs.', eye: [1.16, 0.06], shadow: [0.7, 0.7, 0.35], ...o });
}
