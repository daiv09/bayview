// Building shell: one slab and ceiling, every wall with its windows and doors.
// Walls are built in three tiers (kerb, low, high) so the model can be cut open from any angle.
import * as THREE from 'three';
import { Assembly, box, contactShadow, cyl } from '../core/kit.js';
import { openable } from '../interactions/openable.js';
import { BOUNDS, CORRIDOR, HEIGHT as H, ROOMS, THICK as T, WALLS } from './floorPlan.js';

const KERB = 0.22, CUT = 1.9;

/** Sky and hazy tree line, painted by view direction so it sits at infinity. */
function skyMaterial() {
  return new THREE.ShaderMaterial({
    name: 'window-sky', toneMapped: false,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      varying vec3 vW;
      void main(){
        vec3 d = normalize(vW - cameraPosition); float a = atan(d.x, -d.z) * 3.;
        vec3 sky = mix(vec3(.94,.97,.99), vec3(.66,.82,.95), smoothstep(0., .55, d.y));
        float far = .03 + .014*sin(a*2.1) + .008*sin(a*5.3+1.);
        float near = -.03 + .012*abs(sin(a*4.1+2.)) + .010*abs(sin(a*9.7));
        vec3 c = mix(vec3(.80,.88,.89), sky, smoothstep(far-.03, far+.03, d.y));
        c = mix(vec3(.68,.79,.68), c, smoothstep(near-.02, near+.02, d.y));
        c = mix(c, vec3(.87,.93,.96), 1. - smoothstep(-.26, -.06, d.y));
        gl_FragColor = vec4(c, 1.);
      }`,
  });
}

/** Cuts a wall into boxes around its openings. put(x0, x1, y0, y1) is called per solid piece. */
function solidPieces(length, openings, put) {
  const tiers = (x0, x1, y0, y1) => {
    if (x1 - x0 < 1e-3) return;
    for (const [lo, hi, tier] of [[0, KERB, 'kerb'], [KERB, CUT, 'low'], [CUT, H, 'high']]) { const a = Math.max(lo, y0), b = Math.min(hi, y1); if (b - a > 1e-3) put(x0, x1, a, b, tier); }
  };
  let x = -length / 2;
  for (const o of [...openings].sort((p, q) => p.x0 - q.x0)) { tiers(x, o.x0, 0, H); tiers(o.x0, o.x1, 0, o.y0); tiers(o.x0, o.x1, o.y1, H); x = Math.max(x, o.x1); }
  tiers(x, length / 2, 0, H);
}

function addWindow(group, m, sky, { x0, x1, y0, y1, bays }) {
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, f = 0.055, frame = new Assembly('window-frame');
  for (const y of [y0 + f / 2, y1 - f / 2]) frame.add(m.aluminium, box(w, f, 0.08, { r: 0 }), [cx, y, 0]);
  for (let i = 0; i <= bays; i++) frame.add(m.aluminium, box(f, h, 0.09, { r: 0 }), [x0 + (w * i) / bays + (i === 0 ? f / 2 : i === bays ? -f / 2 : 0), cy, 0]);
  frame.add(m.sill, box(w + 0.08, 0.03, 0.15), [cx, y0 - 0.005, T / 2 + 0.015]);
  const pane = (mat, z, name) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); p.position.set(cx, cy, z); p.name = name; group.add(p); return p; };
  group.add(frame.build());
  return [pane(sky, -T / 2 + 0.005, 'window-view'), pane(m.glass, 0, 'window-glass')];
}

function doorLeaf(m, { leaf = 'oak', width, height }, s) {
  const a = new Assembly('door-leaf'), w = width - 0.012, h = height - 0.012;
  if (leaf === 'glass') {
    for (const y of [0.05, h - 0.04]) a.add(m.aluminium, box(w, 0.08, 0.045), [(s * width) / 2, y, 0]);
    for (const x of [0.03, width - 0.03]) a.add(m.aluminium, box(0.05, h, 0.045), [s * x, h / 2, 0]);
    a.add(m.glass, box(w - 0.08, h - 0.14, 0.01, { r: 0 }), [(s * width) / 2, h / 2, 0]);
    for (const z of [-0.055, 0.055]) a.add(m.black, cyl(0.012, 0.012, 0.7, 12), [s * (width - 0.1), 1.05, z]);
  } else {
    a.add(m.oak, box(w, h, 0.042, { grain: 'y', r: 0.003 }), [(s * width) / 2, h / 2, 0]);
    for (const z of [-1, 1]) a.add(m.black, cyl(0.024, 0.024, 0.01, 18), [s * (width - 0.08), 1.02, z * 0.026], [Math.PI / 2, 0, 0]).add(m.black, box(0.12, 0.018, 0.016), [s * (width - 0.13), 1.02, z * 0.055]).add(m.black, box(0.018, 0.018, 0.04), [s * (width - 0.08), 1.02, z * 0.04]);
  }
  const g = a.build(); g.position.y = 0.006;
  return g;
}

export function buildShell(ctx) {
  const { mats: m } = ctx, shell = new THREE.Group(); shell.name = 'building-shell';
  const sky = skyMaterial(), W = BOUNDS.x1 - BOUNDS.x0 + T * 2, D = BOUNDS.z1 - BOUNDS.z0 + T * 2, cx = (BOUNDS.x0 + BOUNDS.x1) / 2, cz = (BOUNDS.z0 + BOUNDS.z1) / 2;

  const floor = new Assembly('floor').add(m.tile, box(W, 0.12, D, { r: 0 }), [cx, -0.06, cz]).build({ cast: false }); shell.add(floor);
  const ground = contactShadow(W * 1.4, D * 1.3, 0.3); ground.name = 'ground-shadow'; ground.position.set(cx, -0.13, cz); shell.add(ground);
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D).rotateX(Math.PI / 2), m.ceiling); ceiling.name = 'ceiling'; ceiling.position.set(cx, H, cz); ceiling.castShadow = true; shell.add(ceiling);

  const led = new THREE.MeshBasicMaterial({ name: 'led-panel', color: 0xffffff, toneMapped: false }), rims = new Assembly('ceiling-light-rims'), panels = new Assembly('ceiling-lights');
  for (const r of [...Object.values(ROOMS), CORRIDOR]) {
    const w = r.x1 - r.x0, d = r.z1 - r.z0, nx = Math.max(1, Math.round(w / 3.1)), nz = Math.max(1, Math.round(d / 3.2));
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const p = [r.x0 + (w * (i + 0.5)) / nx, H, r.z0 + (d * (k + 0.5)) / nz], size = nx === 1 ? [0.22, 1.3] : [1.3, 0.22];
      rims.add(m.aluminium, new THREE.PlaneGeometry(...size).rotateX(Math.PI / 2), [p[0], H - 0.004, p[2]]); panels.add(led, new THREE.PlaneGeometry(size[0] - 0.06, size[1] - 0.06).rotateX(Math.PI / 2), [p[0], H - 0.008, p[2]]);
    }
  }
  shell.add(rims.build({ cast: false }), panels.build({ cast: false }));

  const walls = {};
  for (const spec of WALLS) {
    const dx = spec.b[0] - spec.a[0], dz = spec.b[1] - spec.a[1], length = Math.hypot(dx, dz), ux = dx / length, uz = dz / length, mid = [(spec.a[0] + spec.b[0]) / 2, (spec.a[1] + spec.b[1]) / 2];
    const along = Math.abs(ux) > 0.5 ? 0 : 1, dir = along ? uz : ux, local = (v) => (v - mid[along]) * dir;
    const span = (o) => { const p = local(o.from), q = local(o.to); return { x0: Math.min(p, q), x1: Math.max(p, q) }; };
    const group = new THREE.Group(); group.name = `wall-${spec.name}`; group.position.set(mid[0], 0, mid[1]); group.rotation.y = Math.atan2(-uz, ux);

    const own = (tier) => ({ wall: m.wall.clone(), trim: m.skirting.clone(), aluminium: m.aluminium.clone(), sill: m.white.clone(), oak: m.oak.clone(), tier });
    const low = own('low'), high = own('high'), parts = { kerb: new Assembly(`${spec.name}-kerb`), low: new Assembly(`${spec.name}-low`), high: new Assembly(`${spec.name}-high`) };
    const mat = { kerb: { ...m, trim: m.skirting }, low, high };
    const windows = (spec.windows ?? []).map((o) => ({ ...o, ...span(o) })), doors = (spec.doors ?? []).map((o) => ({ height: 2.1, leaf: 'oak', ...o, ...span(o) }));
    solidPieces(length, [...windows, ...doors.map((o) => ({ ...o, y0: 0, y1: o.height }))], (x0, x1, y0, y1, tier) => {
      parts[tier].add(mat[tier].wall, box(x1 - x0, y1 - y0, T, { r: 0 }), [(x0 + x1) / 2, (y0 + y1) / 2, 0]);
      if (!(x1 - x0 > 0.05 && tier === 'kerb')) return;
      for (const s of spec.outer ? [1] : [-1, 1]) parts.kerb.add(m.skirting, box(x1 - x0, 0.09, 0.014, { r: 0 }), [(x0 + x1) / 2, 0.045, s * (T / 2 + 0.007)]);
    });

    const panes = [], mounted = [];
    for (const o of windows) panes.push(...addWindow(group, { ...m, ...low, glass: m.glass }, sky, o));
    for (const o of doors) {
      // Frame, split between tiers so it is cut with the wall.
      const fw = o.framed ? 0.11 : 0.05, key = o.leaf === 'oak' ? 'oak' : 'trim';
      for (const [x, outerSide] of [[o.x0, -1], [o.x1, 1]]) {
        if (doors.some((q) => q !== o && (Math.abs(q.x0 - x) < 0.01 || Math.abs(q.x1 - x) < 0.01))) continue;
        for (const [t, y0, y1] of [['low', 0, CUT], ['high', CUT, o.height]]) parts[t].add(mat[t][key], box(fw, y1 - y0, T + 0.05, { r: 0, grain: 'y' }), [x + (outerSide * fw) / 2, (y0 + y1) / 2, 0]);
      }
      parts.high.add(high[key], box(o.x1 - o.x0 + fw * 2, fw, T + 0.05, { r: 0 }), [(o.x0 + o.x1) / 2, o.height + fw / 2, 0]);
      if (!o.leaf) continue;

      const hingeAt = local(o[o.hinge]), s = hingeAt < (o.x0 + o.x1) / 2 ? 1 : -1, width = o.x1 - o.x0;
      const leaf = doorLeaf(m, { ...o, width }, s), pivot = new THREE.Group(), side = Math.sign(o.into[0] * -uz + o.into[1] * ux) || 1;
      pivot.name = o.id; pivot.position.x = hingeAt; pivot.add(leaf); group.add(pivot); mounted.push(pivot);
      const swing = openable(ctx, pivot, { prop: 'rotation', axis: 'y', open: -s * side * 1.55, duration: 1.1, solid: 'always' });
      ctx.register(pivot, { name: o.name, kind: 'Door', note: o.leaf === 'glass' ? 'Glass leaf in an aluminium frame.' : 'Light oak with a matte black handle.', facts: { Location: o.leaf === 'glass' ? 'Front entrance' : 'Central hallway' }, instant: true, ...swing });
      if (o.open) swing.set(true);
    }
    for (const t of ['kerb', 'low', 'high']) { const mesh = parts[t].build(); mesh.traverse((q) => { q.userData.blocks = true; }); group.add(mesh); }
    shell.add(group); for (const p of panes) p.userData.moves = true;

    // Solid footprint, with a gap at every doorway.
    let x = -length / 2;
    const block = (p, q) => { if (q - p < 0.01) return; const A = [mid[0] + ux * p, mid[1] + uz * p], B = [mid[0] + ux * q, mid[1] + uz * q], px = Math.abs(uz) * T / 2, pz = Math.abs(ux) * T / 2; ctx.addCollider({ minX: Math.min(A[0], B[0]) - px, maxX: Math.max(A[0], B[0]) + px, minZ: Math.min(A[1], B[1]) - pz, maxZ: Math.max(A[1], B[1]) + pz }); };
    for (const o of [...doors].sort((p, q) => p.x0 - q.x0)) { block(x, o.x0); x = o.x1; } block(x, length / 2);

    const fades = (set) => ({ mats: [set.wall, set.trim, set.aluminium, set.sill, set.oak], opacity: 1 });
    walls[spec.name] = { spec, along, mid, half: length / 2, group, panes, mounted, low: fades(low), high: fades(high) };
  }

  /** Does the sight line from the eye to a point on the floor pass through this wall below its cut height? */
  const crosses = (w, eye, x, z, top) => {
    const axis = w.along ? 'x' : 'z', p = eye[axis], q = w.along ? x : z, at = w.along ? w.mid[0] : w.mid[1];
    if ((p - at) * (q - at) >= 0) return false;
    const t = (at - p) / (q - p), run = w.along ? eye.z + (z - eye.z) * t : eye.x + (x - eye.x) * t;
    return Math.abs(run - w.mid[w.along]) < w.half + 0.1 && eye.y * (1 - t) < top;
  };
  const fade = (part, show, dt) => {
    const goal = show ? 1 : 0;
    if (part.opacity === goal) return false;
    part.opacity = THREE.MathUtils.clamp(part.opacity + Math.sign(goal - part.opacity) * dt * 4, 0, 1);
    for (const k of part.mats) {
      const clear = part.opacity < 1;
      if (k.transparent !== clear) { k.transparent = clear; k.needsUpdate = true; }
      k.opacity = part.opacity; k.depthWrite = !clear; k.colorWrite = part.opacity > 0;
    }
    return true;
  };

  return {
    group: shell, walls,
    /** Hangs an object on a wall so it disappears when that wall is cut away. */
    mount: (name, object) => { object.userData.moves = true; walls[name].mounted.push(object); },
    /** Opens up whatever stands between the eye and what it looks at. True while still fading. */
    update(eye, target, dt) {
      const outside = eye.x < BOUNDS.x0 || eye.x > BOUNDS.x1 || eye.z < BOUNDS.z0 || eye.z > BOUNDS.z1, above = eye.y > H - 0.05;
      let moving = false;
      for (const w of Object.values(walls)) {
        let low = true, high = true;
        if (w.spec.outer) low = high = !(eye.x * w.spec.outer[0] + eye.z * w.spec.outer[1] > (w.spec.outer[0] ? w.spec.outer[0] * w.mid[0] : w.spec.outer[1] * w.mid[1]));
        else {
          high = !(above || outside);
          const far = target && eye.distanceTo(target) > 17;
          if (target && !far) {
            const dx = eye.x - target.x, dz = eye.z - target.z, n = Math.hypot(dx, dz) || 1, top = high ? H : CUT + 0.1;
            const near = Math.min(1.9, n * 0.5);
            if ([[0, 0], [dx / n * near, dz / n * near], [-dz / n * 1.1, dx / n * 1.1], [dz / n * 1.1, -dx / n * 1.1]].some(([ox, oz]) => crosses(w, eye, target.x + ox, target.z + oz, top))) low = high = false;
          }
        }
        const a = fade(w.low, low, dt), b = fade(w.high, high, dt); moving = a || b || moving;
        const shown = w.low.opacity > 0.6;
        for (const o of w.panes) o.visible = shown;
        for (const o of w.mounted) o.visible = shown;
      }
      return moving;
    },
  };
}
