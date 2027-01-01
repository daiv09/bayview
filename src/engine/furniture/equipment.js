// Printer and coffee machine. The machine's brewing sequence lives in interactions/drinks.js.
import * as THREE from 'three';
import { Assembly, box, cyl } from '../core/kit.js';
import { createStatusPanel } from '../core/materials.js';
import { addCup, DRINKS } from './deskItems.js';

const flatMat = (name, o) => new THREE.MeshBasicMaterial({ name, toneMapped: false, ...o });

export function addPrinter(ctx, parent, { id, at, turn = 0, facts }) {
  const { mats: m } = ctx, g = new THREE.Group(); g.name = id; g.position.set(...at); g.rotation.y = turn; parent.add(g);
  g.add(new Assembly('printer-body')
    .add(m.black, box(0.5, 0.14, 0.42, { r: 0.012, seg: 2 }), [0, 0.08, 0]).add(m.black, box(0.5, 0.1, 0.24, { r: 0.01 }), [0, 0.2, -0.09])
    .add(m.black, box(0.045, 0.1, 0.2), [-0.2275, 0.2, 0.11]).add(m.black, box(0.045, 0.1, 0.2), [0.2275, 0.2, 0.11]).add(m.black, box(0.5, 0.035, 0.42, { r: 0.008 }), [0, 0.262, 0])
    .add(m.steel, box(0.41, 0.006, 0.23, { r: 0 }), [0, 0.153, 0.1], [0.05, 0, 0]).add(m.blackSoft, box(0.46, 0.085, 0.012, { r: 0.004 }), [0, 0.072, 0.212]).add(m.steel, box(0.16, 0.012, 0.014), [0, 0.1, 0.219])
    .add(m.paper, box(0.216, 0.006, 0.12, { r: 0 }), [0, 0.159, 0.03], [0.05, 0, 0]).build());
  const lid = new Assembly('scanner-lid').add(m.blackSoft, box(0.49, 0.03, 0.36, { r: 0.01, seg: 2 }), [0, 0.016, 0.18]).add(m.black, box(0.36, 0.03, 0.14, { r: 0.01 }), [-0.04, 0.042, 0.1]).add(m.white, box(0.4, 0.004, 0.3, { r: 0 }), [0, -0.001, 0.18]).build(); lid.position.set(0, 0.281, -0.2); lid.userData.moves = true; g.add(lid);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3).rotateX(-Math.PI / 2), m.steel); bed.position.set(0, 0.2802, -0.02);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.018).rotateX(-Math.PI / 2), flatMat('scan-beam', { color: 0xd8f6ff })); beam.position.set(0, 0.2812, -0.16); beam.visible = false; beam.userData.moves = true; g.add(bed, beam);
  const panel = createStatusPanel(), con = new Assembly('control-panel').add(m.blackSoft, box(0.17, 0.075, 0.014, { r: 0.005 })).build(), readout = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.056), flatMat('readout', { map: panel.texture })); readout.position.z = 0.0076; con.add(readout); con.position.set(0.14, 0.25, 0.222); con.rotation.x = -0.5; g.add(con);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), flatMat('status-lamp', { color: 0x3fd07f })); lamp.position.set(-0.2, 0.263, 0.211); lamp.userData.moves = true; g.add(lamp);
  const page = document.createElement('canvas'); page.width = 210; page.height = 297; const c = page.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 210, 297); c.fillStyle = '#26364d'; c.fillRect(20, 24, 100, 12); c.fillStyle = '#a7aeb6'; for (let i = 0; i < 15; i++) c.fillRect(20, 54 + i * 14, i % 5 === 4 ? 90 : 168, 4);
  const map = new THREE.CanvasTexture(page); map.colorSpace = THREE.SRGBColorSpace;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.297).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ name: 'printed-sheet', map, roughness: 0.9, side: THREE.DoubleSide })); sheet.visible = false; sheet.userData.moves = true; sheet.rotation.x = 0.05; g.add(sheet);

  let busy = null, pages = 0; const key = `printer:${g.uuid}`;
  const start = (label) => { busy = label; ctx.tweens.cancel(`${key}:idle`); lamp.material.color.set(0xffb338); panel.show(label); };
  const finish = (label) => { busy = null; lamp.visible = true; lamp.material.color.set(0x3fd07f); panel.show(label); ctx.changed(g); ctx.tweens.run(`${key}:idle`, 2.5, () => {}, () => { panel.show('Ready'); ctx.invalidate(); }); };
  const blink = (t) => { lamp.visible = t === 1 || Math.floor(t * 14) % 2 === 0; };
  const print = () => { if (busy) return; start('Printing'); sheet.visible = true; ctx.tweens.run(key, 2.8, (_, t) => { const k = Math.min(1, t * 1.15), z = -0.1 + Math.min(1, (Math.floor(k * 14) + Math.min(1, ((k * 14) % 1) * 1.8)) / 14) * 0.265; sheet.position.set(0, 0.168 - (z - 0.1) * 0.05, z); blink(t); panel.show('Printing', k); }, () => { pages++; finish('Done'); }); };
  const scan = () => { if (busy) return; start('Scanning'); ctx.tweens.run(key, 3.4, (_, t) => { const q = Math.min(1, t / 0.22, (1 - t) / 0.22), s = THREE.MathUtils.clamp((t - 0.25) / 0.5, 0, 1); lid.rotation.x = -1.05 * q * q * (3 - 2 * q); beam.visible = s > 0 && s < 1; beam.position.z = -0.16 + 0.28 * Math.sin(s * Math.PI); blink(t); panel.show('Scanning', s); ctx.shadows(); }, () => finish('Scan saved')); };
  ctx.register(g, { name: 'Printer and scanner', kind: 'Equipment', note: 'Black office multifunction unit with a flatbed scanner.', facts: { ...facts, Paper: 'A4' }, front: [0, 1], status: () => (busy ? `${busy}…` : pages ? `Ready, ${pages} page${pages > 1 ? 's' : ''} printed` : 'Ready'), actions: [{ id: 'print', label: () => 'Print a page', run: print }, { id: 'scan', label: () => 'Scan', run: scan }] });
}

/** Bean-to-cup machine with a button per drink and a tray of clean cups beside it. */
export function addCoffeeMachine(ctx, parent, { id, at, turn = 0, facts }) {
  const { mats: m } = ctx, g = new THREE.Group(); g.name = id; g.position.set(...at); g.rotation.y = turn; parent.add(g);
  g.add(new Assembly('machine-body')
    .add(m.silver, box(0.36, 0.5, 0.24, { r: 0.016, seg: 2 }), [0, 0.25, -0.08]).add(m.black, box(0.3, 0.24, 0.012, { r: 0.004 }), [0, 0.165, 0.042])
    .add(m.silver, box(0.36, 0.17, 0.2, { r: 0.016, seg: 2 }), [0, 0.415, 0.1]).add(m.bezel, box(0.33, 0.135, 0.006, { r: 0.002 }), [0, 0.415, 0.2])
    .add(m.silver, box(0.36, 0.035, 0.22, { r: 0.01, seg: 2 }), [0, 0.0185, 0.13]).add(m.steel, box(0.29, 0.005, 0.16, { r: 0 }), [0, 0.037, 0.14])
    .add(m.chrome, box(0.085, 0.035, 0.05, { r: 0.008, seg: 2 }), [0, 0.318, 0.14]).add(m.chrome, cyl(0.008, 0.006, 0.03, 14), [-0.014, 0.29, 0.14]).add(m.chrome, cyl(0.008, 0.006, 0.03, 14), [0.014, 0.29, 0.14])
    .add(m.chrome, cyl(0.007, 0.007, 0.16, 12), [0.145, 0.25, 0.16], [0.16, 0, 0]).add(m.black, cyl(0.009, 0.009, 0.05, 12), [0.145, 0.19, 0.171], [0.16, 0, 0])
    .add(m.glass, cyl(0.085, 0.07, 0.11, 28), [-0.08, 0.555, -0.08]).add(m.soil, cyl(0.078, 0.066, 0.07, 28), [-0.08, 0.537, -0.08]).add(m.black, cyl(0.088, 0.088, 0.014, 28), [-0.08, 0.616, -0.08])
    .add(m.water, box(0.1, 0.34, 0.14, { r: 0.01 }), [0.232, 0.2, -0.08]).add(m.black, box(0.106, 0.016, 0.146), [0.232, 0.378, -0.08])
    .build());
  for (let i = 0; i < 9; i++) { const slot = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.001, 0.005), m.black); slot.position.set(0, 0.04, 0.075 + i * 0.016); slot.userData.decor = true; g.add(slot); }

  const panel = createStatusPanel(), readout = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.056), flatMat('readout', { map: panel.texture })); readout.position.set(0, 0.447, 0.2035); readout.name = 'readout'; g.add(readout); panel.show('Choose a drink');
  const streamMat = new THREE.MeshStandardMaterial({ name: 'stream', color: DRINKS.coffee.colour, roughness: 0.15, transparent: true, opacity: 0.92 });
  const streams = [-0.014, 0.014].map((x) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0022, 1, 10).translate(0, -0.5, 0), streamMat); s.position.set(x, 0.276, 0.14); s.visible = false; s.userData.decor = s.userData.moves = true; s.raycast = () => {}; g.add(s); return s; });
  const machine = { group: g, panel, streams, streamMat, spot: new THREE.Vector3(0, 0.0395, 0.14), spout: 0.276, cups: [], onTray: null, busy: null };

  Object.entries(DRINKS).forEach(([key, d], i) => {
    const b = new Assembly(`${id}/button-${key}`).add(m.chrome, cyl(0.0165, 0.0165, 0.006, 24), [0, 0, 0], [Math.PI / 2, 0, 0]).add(Object.assign(new THREE.MeshStandardMaterial({ color: d.colour, roughness: 0.4 }), { name: `button-${key}` }), cyl(0.0115, 0.0115, 0.004, 20), [0, 0, 0.004], [Math.PI / 2, 0, 0]).build({ cast: false });
    b.name = `${id}/button-${key}`; b.position.set((i - 1.5) * 0.072, 0.378, 0.205); g.add(b);
    ctx.register(b, { name: `${d.label} button`, kind: 'Drink choice', note: `Brews ${key === 'water' ? 'hot water' : `a cup of ${d.label.toLowerCase()}`}.`, facts, instant: true, front: [0, 1], status: () => machine.busy ?? 'Ready', actions: [{ id: 'brew', label: () => `Make ${d.label.toLowerCase()}`, run: () => ctx.app.brew(machine, key) }] });
  });
  const tray = new Assembly('cup-tray').add(m.oak, box(0.3, 0.014, 0.24), [0, 0.007, 0]).build(); tray.position.set(-0.4, 0, 0.06); g.add(tray);
  [[-0.47, 0], [-0.33, 0], [-0.47, 0.115], [-0.33, 0.115]].forEach(([x, z], i) => machine.cups.push(addCup(ctx, g, { id: `${id}/cup-${i + 1}`, facts, at: [x, 0.014, z + 0.005], turn: 0.6, colour: [m.white, m.teal, m.white, m.clay][i], name: `Cup ${i + 1}` })));
  machine.item = ctx.register(g, { name: 'Coffee and tea machine', kind: 'Equipment', note: 'Pick a drink. A clean cup moves under the spout and fills.', facts, front: [0, 1], stay: true,
    status: () => (machine.busy ? `${machine.busy}…` : machine.onTray ? `Ready. ${machine.onTray.cup.describe()} on the tray` : 'Ready'),
    actions: [...Object.entries(DRINKS).map(([key, d]) => ({ id: key, label: () => d.label, run: () => ctx.app.brew(machine, key) })), { id: 'take', label: () => 'Take the cup', run: () => (machine.onTray && !machine.busy ? ctx.app.pickUp(machine.onTray) : ctx.app.say(machine.busy ? 'Wait for the cup to fill.' : 'Choose a drink first.')) }] });
  return machine;
}
