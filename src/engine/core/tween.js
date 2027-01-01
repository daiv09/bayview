// Small keyed tween pool. Starting a tween with a key replaces the one running under it.
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export class Tweens {
  #live = new Map();

  run(key, duration, update, done) {
    this.#live.set(key, { t: 0, duration: calm.matches ? 0 : duration, update, done });
  }
  to(key, object, prop, value, duration = 0.6, done) {
    const from = object[prop];
    this.run(key, duration, (k) => { object[prop] = from + (value - from) * k; }, done);
  }
  cancel(key) { this.#live.delete(key); }
  has(key) { return this.#live.has(key); }

  /** Advances every tween; returns true while anything is still moving. */
  tick(dt) {
    if (!this.#live.size) return false;
    for (const [key, tw] of [...this.#live]) {
      if (this.#live.get(key) !== tw) continue;
      tw.t += dt;
      const k = tw.duration ? Math.min(1, tw.t / tw.duration) : 1;
      tw.update(ease(k), k);
      if (k === 1) { if (this.#live.get(key) === tw) this.#live.delete(key); tw.done?.(); }
    }
    return true;
  }
}
