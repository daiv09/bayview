// Doors and drawers. Every leaf and every tray gets its own instance, so nothing moves as a group.
// Also holds the power and display switch shared by all screens.

/**
 * part: { prop: 'rotation'|'position', axis, open, duration, solid }
 * solid: 'open' blocks the walker while open, 'always' blocks in both states, falsy never blocks.
 */
export function openable(ctx, object, { prop, axis, open, duration = 0.75, solid, words = ['Open', 'Close'], onChange }) {
  object.userData.moves = true;
  const closed = object[prop][axis], state = { open: false }, key = `open:${object.uuid}`;
  const block = () => { if (solid) ctx.setBlock(object, solid === 'always' || state.open); };
  if (solid === 'always') ctx.later(block);
  const set = (value, animate = false) => {
    state.open = value; onChange?.(value);
    const goal = value ? open : closed;
    if (!animate) { ctx.tweens.cancel(key); object[prop][axis] = goal; ctx.later(block); ctx.shadows(); return; }
    const from = object[prop][axis];
    ctx.setBlock(object, false);
    ctx.tweens.run(key, duration, (_, t) => {
      // Doors settle softly; drawers reach the end of their runners and stop with a tiny bounce.
      const k = 1 - Math.pow(1 - t, 3), over = prop === 'position' && value ? Math.sin(t * Math.PI) * 0.03 * t : 0;
      object[prop][axis] = from + (goal - from) * (k + over); ctx.shadows();
    }, block);
  };
  return { state, set, status: () => (state.open ? 'Open' : 'Closed'), actions: [{ id: 'open', label: () => words[state.open ? 1 : 0], run: () => set(!state.open, true) }] };
}

export function switchableScreen(ctx, screen, modes, texture, startMode) {
  const state = { on: true, mode: startMode };
  const apply = () => {
    screen.material.map = state.on ? texture(modes[state.mode]) : null;
    screen.material.color.set(state.on ? 0xffffff : 0x0b0c0e);
    screen.material.needsUpdate = true; ctx.invalidate();
  };
  apply();
  return {
    status: () => (state.on ? `On, showing ${modes[state.mode].toLowerCase()}` : 'Off'), wake() { if (!state.on) { state.on = true; apply(); } },
    actions: [
      { id: 'power', label: () => (state.on ? 'Turn screen off' : 'Turn screen on'), run() { state.on = !state.on; apply(); } },
      { id: 'mode', label: () => 'Switch display', run() { state.mode = state.on ? (state.mode + 1) % modes.length : state.mode; state.on = true; apply(); } },
    ],
  };
}
