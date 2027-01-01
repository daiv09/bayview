// Shared helper for one-piece furniture: build once per palette, clone, ground, register.
import { Assembly, contactShadow } from '../core/kit.js';

const cache = new WeakMap();
/** A template made once per palette and cloned from then on. */
export function part(m, key, make) { if (!cache.has(m)) cache.set(m, {}); return (cache.get(m)[key] ??= make()).clone(true); }

/**
 * draw(assembly, mats) adds the shapes. size is [w, d] on the floor; back: true puts the origin on the rear edge.
 * wall: true hangs it on the nearest wall. key caches the shape for pieces that are always the same.
 */
export function addProp(ctx, g, { id, name, kind = 'Equipment', note, facts, size, back = false, wall = false, flat = false, key, cast = true, extra }, draw) {
  const { mats: m } = ctx, make = () => { const a = new Assembly(id); draw(a, m); return a.build({ cast: cast && !wall }); }, object = key ? part(m, key, make) : make(); object.name = id; g.add(object);
  if (wall) ctx.mount(null, object);
  else if (size && !flat) { const s = contactShadow(size[0] * 1.15, size[1] * 1.25, 0.38); if (back) s.position.z = size[1] / 2; object.add(s); ctx.solidRect(object, size[0], size[1], back ? [0, size[1] / 2] : undefined); }
  return ctx.register(object, { name, kind, note, facts: { ...(size && !wall && { Size: `${size[0].toFixed(2)} × ${size[1].toFixed(2)} m` }), ...facts }, front: [0, 1], ...extra });
}
