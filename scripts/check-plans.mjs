// Checks every floor plan without a browser: npm run check
// Reports pieces outside any room, pieces that overlap, run into walls, or stand in a doorway.
globalThis.matchMedia = () => ({ matches: false }); // the only browser call made while plans load
const { planOf, offices, TOP, BOTTOM } = await import('../src/engine/tower/program.js'), { CATALOGUE } = await import('../src/engine/furniture/catalogue.js');

const HUNG = new Set(['tv', 'art', 'moodboard', 'greenwall', 'sign', 'clocks', 'whiteboard', 'poster', 'exitsign', 'directory']), MEANT = new Set(['revolving', 'curve']); // curved screens are meant to wrap round a seat
let pieces = 0, problems = 0; const say = (n, text) => { problems++; console.log(`${n}: ${text}`); }, name = (p) => `${p.id} (${p.x.toFixed(1)}, ${p.z.toFixed(1)})`;
for (let n = BOTTOM; n <= TOP; n++) {
  const level = planOf(n), rooms = Object.values(level.rooms), boxes = []; pieces += level.pieces.length;
  for (const p of level.pieces) {
    if (p.o.in) { if (!level.rooms[p.o.in]) say(n, `${name(p)} asks for a room that does not exist: ${p.o.in}`); continue; }
    if (!rooms.some((r) => p.x >= r.x0 && p.x <= r.x1 && p.z >= r.z0 && p.z <= r.z1)) say(n, `${name(p)} is in no room`);
    const f = CATALOGUE[p.type].foot(p.o); if (!f || HUNG.has(p.type) || MEANT.has(p.type)) continue; const c = Math.cos(p.turn), s = Math.sin(p.turn), pts = [[f[0], f[2]], [f[1], f[2]], [f[0], f[3]], [f[1], f[3]]].map(([x, z]) => [p.x + x * c + z * s, p.z - x * s + z * c]), slack = Math.abs(Math.sin(2 * p.turn)) > 0.05 ? 0.12 : 0;
    boxes.push({ p, x0: Math.min(...pts.map((q) => q[0])) + slack, x1: Math.max(...pts.map((q) => q[0])) - slack, z0: Math.min(...pts.map((q) => q[1])) + slack, z1: Math.max(...pts.map((q) => q[1])) - slack });
  }
  boxes.forEach((a, i) => { for (const b of boxes.slice(i + 1)) { const x = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), z = Math.min(a.z1, b.z1) - Math.max(a.z0, b.z0); if (x > 0.16 && z > 0.16) say(n, `${name(a.p)} overlaps ${name(b.p)} by ${x.toFixed(2)} × ${z.toFixed(2)} m`); } });
  for (const a of boxes) for (const w of level.walls) {
    const along = Math.abs(w.a[0] - w.b[0]) > Math.abs(w.a[1] - w.b[1]) ? 0 : 1, line = w.a[1 - along], half = (w.t ?? 0.18) / 2, [across0, across1, run0, run1] = along ? [a.x0, a.x1, a.z0, a.z1] : [a.z0, a.z1, a.x0, a.x1];
    if (Math.min(across1 - line + half, line + half - across0) > 0.16 && Math.min(run1, Math.max(w.a[along], w.b[along])) - Math.max(run0, Math.min(w.a[along], w.b[along])) > 0.14) say(n, `${name(a.p)} runs into ${w.name}`);
    for (const d of w.doors) if (Math.min(across1, line + 0.55) - Math.max(across0, line - 0.55) > 0.05 && Math.min(run1, d.to) - Math.max(run0, d.from) > 0.15) say(n, `${name(a.p)} blocks ${d.name ?? d.id}`);
  }
}
console.log(`${TOP - BOTTOM + 1} levels, ${offices().length} offices, ${pieces} pieces, ${problems} problem${problems === 1 ? '' : 's'}`); process.exitCode = problems ? 1 : 0;
