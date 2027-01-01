// Main Workstation Hall: sixteen seats, print station, tall cabinet, credenza, three plants.
import { addComputer } from '../furniture/imac.js';
import { addPlant } from '../furniture/plants.js';
import { addPrinter } from '../furniture/equipment.js';
import { addCabinet, addShelfItem } from '../furniture/storage.js';
import { addWorkstationCluster } from '../furniture/workstations.js';
import * as THREE from 'three';
import { Assembly, box, contactShadow } from '../core/kit.js';

export const LAYOUT = { rows: [[-0.55, 0, -1.3], [-0.55, 0, 2.35]], seatsPerSide: 4, cabinet: [-3.66, 0.02], print: [-0.75, 0.02], credenza: [3.05, 0.02] };

export function mainWorkstationHall(ctx, g, { N }) {
  const { mats: m } = ctx, at = ([x, z]) => [x, N + z];
  addCabinet(ctx, g, { id: 'tall-cabinet', name: 'Storage cabinet', note: 'Tall light-oak cabinet with four hinged doors and five shelves.', facts: { Location: 'North-west corner', Size: '2.00 × 0.48 × 2.05 m' }, at: at(LAYOUT.cabinet), w: 2, h: 2.05, d: 0.48, bays: 'LRLR', shelves: 4, handleY: -0.05 });

  /* Print station under the window */
  const [px, pz] = at(LAYOUT.print), w = 1.9, d = 0.62, top = 0.75, facts = { Location: 'North wall, under the window' }, station = new THREE.Group(); station.name = 'print-station'; station.position.set(px, 0, pz); g.add(station);
  const desk = new Assembly('print-desk').add(m.oak, box(w, 0.034, d, { r: 0.005 }), [0, top - 0.017, d / 2]).add(m.white, box(w - 0.9, 0.4, 0.018), [0, top - 0.24, 0.05]).build(), shade = contactShadow(w * 1.1, 1.1, 0.35); shade.position.z = 0.32; desk.add(shade); station.add(desk); ctx.solid(desk);
  ctx.register(desk, { name: 'Print station desk', kind: 'Desk', note: 'Shared bench for printing and look-ups.', facts: { ...facts, Size: '1.90 × 0.62 × 0.75 m' }, front: [0, 1] });
  for (const s of [-1, 1]) addCabinet(ctx, station, { id: `supply-cupboard-${s < 0 ? 'left' : 'right'}`, name: `Supply cupboard, ${s < 0 ? 'left' : 'right'}`, note: 'Holds spare paper for the printer.', facts, at: [s * (w / 2 - 0.235), 0.02], w: 0.44, h: top - 0.036, d: d - 0.05, bays: s < 0 ? 'L' : 'R', body: m.white, front: m.white, top: m.white, handleY: 0.12, solid: false });
  addPrinter(ctx, station, { id: 'printer', at: [-0.52, top, 0.3], facts });
  addComputer(ctx, station, { prefix: 'print-station', facts, at: [0.42, top, 0.2], turn: -0.08, mode: 2, name: 'Print station iMac', reach: 0.27 });

  const c = at(LAYOUT.credenza), shelf = { Location: 'Credenza, north wall' };
  addCabinet(ctx, g, { id: 'credenza', name: 'Oak credenza', note: 'Low light-oak sideboard with six hinged doors.', facts: { Location: 'North-east corner', Size: '3.10 × 0.45 × 0.78 m' }, at: c, w: 3.1, h: 0.78, d: 0.45, bays: 'LRLRLR', handleY: 0.12 });
  addShelfItem(ctx, g, { id: 'binders-archive', type: 'binders', at: [c[0] - 0.98, 0.783, c[1] + 0.2], count: 9, facts: shelf });
  addShelfItem(ctx, g, { id: 'project-files', type: 'files', at: [c[0] - 0.17, 0.783, c[1] + 0.2], facts: shelf });
  addShelfItem(ctx, g, { id: 'binders-current', type: 'binders', at: [c[0] + 0.4, 0.783, c[1] + 0.2], count: 8, colours: [m.blue, m.blue, m.white, m.blue], facts: shelf });
  addShelfItem(ctx, g, { id: 'reference-books', type: 'books', at: [c[0] + 1.06, 0.783, c[1] + 0.2], count: 13, facts: shelf });

  addPlant(ctx, g, { id: 'plant-north-west', kind: 0, at: [-4.2, -3.55], place: 'North-west corner, by the tall cabinet', seed: 3 });
  addPlant(ctx, g, { id: 'plant-south-west', kind: 1, at: [-4.15, 4.6], place: 'South-west corner', seed: 8 });
  addPlant(ctx, g, { id: 'plant-south-east', kind: 2, at: [4.2, 4.65], place: 'South-east corner, by the hallway entrance', seed: 14 });
  addWorkstationCluster(ctx, g, LAYOUT);

  // Views are in world coordinates; the hall itself can sit anywhere on a floor.
  const [rx, , rz] = LAYOUT.rows[0], [cx, cz] = ctx.centre, world = ([x, y, z]) => [x + cx, y, z + cz];
  return {
    walk: { from: [2.7, 4.5], look: [1.2, -1.5] },
    presets: {
      entrance: { position: world([2.95, 1.62, 4.75]), target: world([-0.7, 0.85, -1.6]), fov: 60 },
      printer: { position: world([0.15, 1.72, -3.0]), target: world([-0.85, 0.92, -5.0]), fov: 48 },
      workstation: { position: world([rx + 0.3, 1.78, rz + 1.85]), target: world([rx + 0.74, 0.84, rz + 0.3]), fov: 46 },
    },
  };
}
