// Shell of one level: slab and ceiling, every wall with its windows and doors. What to build comes from the level's plan.
// Walls are built in three tiers (kerb, low, high) so the model can be cut open from any angle.
import * as THREE from 'three';
import { Assembly, box, contactShadow, cyl } from '../core/kit.js';
import { openable } from '../interactions/openable.js';
import { themeMaterials } from '../core/materials.js';
import { THICK } from './floorPlan.js';

const KERB = 0.22, CUT = 1.9;

/** Rectangle minus holes, as rectangles. */
export function cutRect(r, holes = []) {
  let out = [r];
  for (const h of holes) out = out.flatMap((q) => {
    const x0 = Math.max(q.x0, h.x0), x1 = Math.min(q.x1, h.x1), z0 = Math.max(q.z0, h.z0), z1 = Math.min(q.z1, h.z1); if (x1 - x0 < 1e-3 || z1 - z0 < 1e-3) return [q];
    return [{ ...q, z1: z0 }, { ...q, z0: z1 }, { ...q, z0, z1, x1: x0 }, { ...q, z0, z1, x0: x1 }].filter((p) => p.x1 - p.x0 > 1e-3 && p.z1 - p.z0 > 1e-3);
  });
  return out;
}

/** Sky and hazy tree line, painted by view direction so it sits at infinity. Higher floors look down on a skyline. */
function skyMaterial(altitude = 0) {
  return new THREE.ShaderMaterial({
    name: 'window-sky', toneMapped: false, uniforms: { rise: { value: Math.min(1, altitude / 24) } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `
      varying vec3 vW; uniform float rise;
      float hash(float n){ return fract(sin(n*91.7)*4387.3); }
      float roofs(float a, float n, float low, float tall){ float k = floor(a*n); return low + tall*pow(hash(k), 2.2); }
      void main(){
        vec3 d = normalize(vW - cameraPosition); float a = atan(d.x, -d.z) * 3.;
        vec3 sky = mix(vec3(.94,.97,.99), vec3(.66,.82,.95), smoothstep(0., .55, d.y));
        float far = .03 + .014*sin(a*2.1) + .008*sin(a*5.3+1.);
        float near = -.03 - .42*rise + .012*abs(sin(a*4.1+2.)) + .010*abs(sin(a*9.7)); d.y += .02*rise;
        vec3 c = mix(vec3(.80,.88,.89), sky, smoothstep(far-.03, far+.03, d.y));
        float show = smoothstep(.02, .2, rise), back = roofs(a, 9., .01 - .05*rise, .16 - .06*rise), front = roofs(a + 7., 5., -.05 - .16*rise, .17);
        float cells = step(.35, fract(a*9.*5.)) * step(.4, fract(d.y*110.));
        c = mix(c, mix(vec3(.74,.82,.87), vec3(.80,.87,.91), cells), show * step(d.y, back));
        float win = step(.4, fract(a*5.*7.)) * step(.45, fract(d.y*70.));
        c = mix(c, mix(vec3(.62,.70,.76), vec3(.72,.80,.85), win), show * step(d.y, front));
        c = mix(vec3(.68,.79,.68), c, smoothstep(near-.02, near+.02, d.y));
        c = mix(c, vec3(.87,.93,.96), (1. - .5*rise) * (1. - smoothstep(-.26 - .3*rise, -.06 - .2*rise, d.y)));
        gl_FragColor = vec4(c, 1.);
      }`,
  });
}

/** Cuts a wall into boxes around its openings. put(x0, x1, y0, y1) is called per solid piece. */
function solidPieces(length, openings, put, H) {
  const tiers = (x0, x1, y0, y1) => {
    if (x1 - x0 < 1e-3) return;
    for (const [lo, hi, tier] of [[0, KERB, 'kerb'], [KERB, CUT, 'low'], [CUT, H, 'high']]) { const a = Math.max(lo, y0), b = Math.min(hi, y1); if (b - a > 1e-3) put(x0, x1, a, b, tier); }
  };
  let x = -length / 2;
  for (const o of [...openings].sort((p, q) => p.x0 - q.x0)) { tiers(x, o.x0, 0, H); tiers(o.x0, o.x1, 0, o.y0); if (!o.clear) tiers(o.x0, o.x1, o.y1, H); x = Math.max(x, o.x1); }
  tiers(x, length / 2, 0, H);
}

function addWindow(group, m, sky, { x0, x1, y0, y1, bays = 1, rail, sill = true }, T, f = 0.055) {
  const w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, deep = Math.min(0.09, T), frame = new Assembly('window-frame');
  for (const y of [y0 + f / 2, y1 - f / 2]) frame.add(m.aluminium, box(w, f, deep - 0.01, { r: 0 }), [cx, y, 0]);
  for (let i = 0; i <= bays; i++) frame.add(m.aluminium, box(f, h, deep, { r: 0 }), [x0 + (w * i) / bays + (i === 0 ? f / 2 : i === bays ? -f / 2 : 0), cy, 0]);
  if (rail) frame.add(m.aluminium, box(w, f * 0.8, deep - 0.012, { r: 0 }), [cx, rail, 0]);
  if (sill) frame.add(m.sill, box(w + 0.08, 0.03, 0.15), [cx, y0 - 0.005, T / 2 + 0.015]);
  const pane = (mat, z, name) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); p.position.set(cx, cy, z); p.name = name; group.add(p); return p; };
  group.add(frame.build());
  return [...(sky ? [pane(sky, -T / 2 + 0.005, 'window-view')] : []), pane(sky ? m.glass : m.tint, 0, 'window-glass')];
}

function doorLeaf(m, { leaf = 'oak', width, height, frame }, s) {
  const a = new Assembly('door-leaf'), w = width - 0.012, h = height - 0.012;
  if (leaf === 'glass') {
    const rim = frame ? m[frame] : m.aluminium;
    for (const y of [0.05, h - 0.04]) a.add(rim, box(w, 0.08, 0.045), [(s * width) / 2, y, 0]);
    for (const x of [0.03, width - 0.03]) a.add(rim, box(0.05, h, 0.045), [s * x, h / 2, 0]);
    a.add(m.glass, box(w - 0.08, h - 0.14, 0.01, { r: 0 }), [(s * width) / 2, h / 2, 0]);
    for (const z of [-0.055, 0.055]) a.add(m.black, cyl(0.012, 0.012, 0.7, 12), [s * (width - 0.1), 1.05, z]);
  } else if (leaf === 'fire') {
    a.add(m.grey, box(w, h, 0.048, { r: 0.003 }), [(s * width) / 2, h / 2, 0]).add(m.tint, box(0.14, 0.7, 0.05, { r: 0 }), [s * (width - 0.2), 1.45, 0]);
    for (const z of [-1, 1]) a.add(m.exitGreen, box(0.34, 0.12, 0.004, { r: 0 }), [(s * width) / 2 - s * 0.1, 1.62, z * 0.026]).add(m.chrome, box(width * 0.7, 0.05, 0.05, { r: 0.008 }), [(s * width) / 2, 1.02, z * 0.05]).add(m.chrome, box(w - 0.06, 0.2, 0.004, { r: 0 }), [(s * width) / 2, 0.14, z * 0.026]);
  } else {
    a.add(m.oak, box(w, h, 0.042, { grain: 'y', r: 0.003 }), [(s * width) / 2, h / 2, 0]);
    for (const z of [-1, 1]) a.add(m.black, cyl(0.024, 0.024, 0.01, 18), [s * (width - 0.08), 1.02, z * 0.026], [Math.PI / 2, 0, 0]).add(m.black, box(0.12, 0.018, 0.016), [s * (width - 0.13), 1.02, z * 0.055]).add(m.black, box(0.018, 0.018, 0.04), [s * (width - 0.08), 1.02, z * 0.04]);
  }
  const g = a.build(); g.position.y = 0.006;
  return g;
}

export function buildShell(ctx, level) {
  const { mats: m } = ctx, { bounds: BOUNDS, height: H } = level, T = THICK, shell = new THREE.Group(); shell.name = 'building-shell';
  const sky = skyMaterial(level.number), slab = level.slab ?? 'tile', W = BOUNDS.x1 - BOUNDS.x0 + T * 2, D = BOUNDS.z1 - BOUNDS.z0 + T * 2, cx = (BOUNDS.x0 + BOUNDS.x1) / 2, cz = (BOUNDS.z0 + BOUNDS.z1) / 2;

  // The slab, then each room's own finish laid flush on top of it. Openings for stairs go through both.
  const floor = new Assembly('floor'), lay = (mat, r, top, thick) => { for (const q of cutRect(r, level.holes)) {
    const at = [(q.x0 + q.x1) / 2, top - thick / 2, (q.z0 + q.z1) / 2], geo = box(q.x1 - q.x0, thick, q.z1 - q.z0, { r: 0 }), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) + at[0], p.getZ(i) + at[2] + p.getY(i)); // boards line up from one zone to the next
    floor.add(m[mat], geo, at);
  } };
  lay(slab, { x0: cx - W / 2, x1: cx + W / 2, z0: cz - D / 2, z1: cz + D / 2 }, level.floors?.length ? -0.006 : 0, 0.12); for (const f of level.floors ?? []) lay(f.finish, f, 0, 0.005);
  const laid = floor.build({ cast: false }); laid.traverse((o) => { o.userData.floor = true; }); shell.add(laid);
  if (!level.noShadow) { const ground = contactShadow(W * 1.4, D * 1.3, 0.3); ground.name = 'ground-shadow'; ground.position.set(cx, level.holes?.length ? -3.5 : -0.13, cz); shell.add(ground); }
  for (const q of cutRect({ x0: cx - W / 2, x1: cx + W / 2, z0: cz - D / 2, z1: cz + D / 2 }, level.ceilingHoles)) { const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(q.x1 - q.x0, q.z1 - q.z0).rotateX(Math.PI / 2), m[level.ceiling ?? 'ceiling']); ceiling.name = 'ceiling'; ceiling.position.set((q.x0 + q.x1) / 2, H, (q.z0 + q.z1) / 2); ceiling.castShadow = true; shell.add(ceiling); }

  const led = new THREE.MeshBasicMaterial({ name: 'led-panel', color: 0xffffff, toneMapped: false }), rims = new Assembly('ceiling-light-rims'), panels = new Assembly('ceiling-lights');
  for (const r of [...Object.values(level.rooms), ...(level.lit ?? [])]) {
    if (r.lights === false) continue;
    const w = r.x1 - r.x0, d = r.z1 - r.z0, nx = Math.max(1, Math.round(w / 3.1)), nz = Math.max(1, Math.round(d / 3.2));
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      const p = [r.x0 + (w * (i + 0.5)) / nx, H, r.z0 + (d * (k + 0.5)) / nz], size = nx === 1 ? [0.22, 1.3] : [1.3, 0.22];
      rims.add(m.aluminium, new THREE.PlaneGeometry(...size).rotateX(Math.PI / 2), [p[0], H - 0.004, p[2]]); panels.add(led, new THREE.PlaneGeometry(size[0] - 0.06, size[1] - 0.06).rotateX(Math.PI / 2), [p[0], H - 0.008, p[2]]);
    }
  }
  shell.add(rims.build({ cast: false }), panels.build({ cast: false }));

  const walls = {};
  for (const spec of level.walls) {
    const T = spec.t ?? THICK, wm = themeMaterials(m, spec.theme), finish = wm[spec.finish ?? 'wall'], rim = wm[spec.frame ?? 'aluminium'];
    const dx = spec.b[0] - spec.a[0], dz = spec.b[1] - spec.a[1], length = Math.hypot(dx, dz), ux = dx / length, uz = dz / length, mid = [(spec.a[0] + spec.b[0]) / 2, (spec.a[1] + spec.b[1]) / 2];
    const along = Math.abs(ux) > 0.5 ? 0 : 1, dir = along ? uz : ux, local = (v) => (v - mid[along]) * dir;
    const span = (o) => { const p = local(o.from), q = local(o.to); return { x0: Math.min(p, q), x1: Math.max(p, q) }; };
    const group = new THREE.Group(); group.name = `wall-${spec.name}`; group.position.set(mid[0], 0, mid[1]); group.rotation.y = Math.atan2(-uz, ux);

    const own = (tier) => ({ wall: finish.clone(), trim: (spec.glass ? rim : m.skirting).clone(), aluminium: rim.clone(), sill: m.white.clone(), oak: wm.oak.clone(), tier });
    const low = own('low'), high = own('high'), parts = { kerb: new Assembly(`${spec.name}-kerb`), low: new Assembly(`${spec.name}-low`), high: new Assembly(`${spec.name}-high`) };
    const mat = { kerb: { wall: finish, trim: m.skirting }, low, high };
    const windows = (spec.windows ?? []).map((o) => ({ ...o, ...span(o) })), doors = (spec.doors ?? []).map((o) => ({ height: 2.1, leaf: 'oak', ...o, ...span(o) }));
    solidPieces(length, [...windows, ...doors.map((o) => ({ ...o, y0: 0, y1: o.height, clear: spec.glass }))], (x0, x1, y0, y1, tier) => {
      parts[tier].add(mat[tier].wall, box(x1 - x0, y1 - y0, T, { r: 0 }), [(x0 + x1) / 2, (y0 + y1) / 2, 0]);
      if (!(x1 - x0 > 0.05 && tier === 'kerb')) return;
      for (const s of spec.outer ? [1] : [-1, 1]) parts.kerb.add(m.skirting, box(x1 - x0, 0.09, 0.014, { r: 0 }), [(x0 + x1) / 2, 0.045, s * (T / 2 + 0.007)]);
    }, H);

    const panes = [], mounted = [];
    const wmats = { aluminium: low.aluminium, sill: low.sill, glass: m.glass, tint: m.tint };
    for (const o of windows) panes.push(...addWindow(group, wmats, o.sky === false || spec.glass ? null : sky, { ...o, sill: !spec.glass && o.sky !== false }, T, spec.glass ? 0.04 : 0.055));
    if (spec.glass) for (const o of doors) panes.push(...addWindow(group, wmats, null, { x0: o.x0, x1: o.x1, y0: o.height, y1: H - 0.06, sill: false }, T, 0.04));
    for (const o of doors) {
      // Frame, split between tiers so it is cut with the wall.
      const fw = o.framed ? 0.11 : spec.glass ? 0.03 : 0.05, key = o.leaf === 'oak' ? 'oak' : 'trim';
      for (const [x, outerSide] of [[o.x0, -1], [o.x1, 1]]) {
        if (doors.some((q) => q !== o && (Math.abs(q.x0 - x) < 0.01 || Math.abs(q.x1 - x) < 0.01))) continue;
        for (const [t, y0, y1] of [['low', 0, CUT], ['high', CUT, o.height]]) parts[t].add(mat[t][key], box(fw, y1 - y0, T + 0.05, { r: 0, grain: 'y' }), [x + (outerSide * fw) / 2, (y0 + y1) / 2, 0]);
      }
      parts.high.add(high[key], box(o.x1 - o.x0 + fw * 2, fw, T + 0.05, { r: 0 }), [(o.x0 + o.x1) / 2, o.height + fw / 2, 0]);
      if (!o.leaf) continue;

      const hingeAt = local(o[o.hinge]), s = hingeAt < (o.x0 + o.x1) / 2 ? 1 : -1, width = o.x1 - o.x0;
      const leaf = doorLeaf(wm, { ...o, width, frame: spec.frame }, s), pivot = new THREE.Group(), side = Math.sign(o.into[0] * -uz + o.into[1] * ux) || 1;
      pivot.name = o.id; pivot.position.x = hingeAt; pivot.add(leaf); group.add(pivot); mounted.push(pivot);
      const swing = openable(ctx, pivot, { prop: 'rotation', axis: 'y', open: -s * side * 1.55, duration: 1.1, solid: 'always' });
      ctx.register(pivot, { name: o.name, kind: 'Door', note: o.note ?? (o.leaf === 'glass' ? 'Glass leaf in a metal frame.' : o.leaf === 'fire' ? 'Fire door with a push bar. It leads to the protected stair.' : 'Timber with a matte black handle.'), facts: { Location: o.place ?? (o.leaf === 'glass' ? 'Front entrance' : 'Central hallway') }, instant: true, ...swing });
      if (o.open) swing.set(true);
    }
    for (const t of ['kerb', 'low', 'high']) { const mesh = parts[t].build(); mesh.traverse((q) => { q.userData.blocks = true; }); group.add(mesh); }
    shell.add(group); for (const p of panes) p.userData.moves = true;

    // Solid footprint, with a gap at every doorway.
    let x = -length / 2;
    const block = (p, q) => { if (q - p < 0.01) return; const A = [mid[0] + ux * p, mid[1] + uz * p], B = [mid[0] + ux * q, mid[1] + uz * q], px = Math.abs(uz) * T / 2, pz = Math.abs(ux) * T / 2; ctx.addCollider({ minX: Math.min(A[0], B[0]) - px, maxX: Math.max(A[0], B[0]) + px, minZ: Math.min(A[1], B[1]) - pz, maxZ: Math.max(A[1], B[1]) + pz }); };
    for (const o of [...doors].sort((p, q) => p.x0 - q.x0)) { block(x, o.x0); x = o.x1; } block(x, length / 2);

    const fades = (set) => ({ mats: [set.wall, set.trim, set.aluminium, set.sill, set.oak], opacity: 1 });
    if (walls[spec.name]) throw new Error(`Two walls are called ${spec.name}`);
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
    group: shell, walls, sky,
    /** Hangs an object on a wall so it disappears when that wall is cut away. */
    mount: (name, object) => { object.userData.moves = true; walls[name].mounted.push(object); },
    /** Opens up whatever stands between the eye and what it looks at. True while still fading. */
    update(eye, target, dt) {
      const outside = eye.x < BOUNDS.x0 || eye.x > BOUNDS.x1 || eye.z < BOUNDS.z0 || eye.z > BOUNDS.z1, above = eye.y > H - 0.05;
      let moving = false;
      for (const w of Object.values(walls)) {
        let low = true, high = true;
        if (w.spec.outer) low = high = !target || !(eye.x * w.spec.outer[0] + eye.z * w.spec.outer[1] > (w.spec.outer[0] ? w.spec.outer[0] * w.mid[0] : w.spec.outer[1] * w.mid[1]));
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
