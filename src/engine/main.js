import { listen, beginScope, disposeScope } from './listen.js';
// Entry point: renderer, building, interactions and overlay wiring.
import * as THREE from 'three';
import { Tweens } from './core/tween.js';
import { createMaterials } from './core/materials.js';
import { Batcher } from './core/batcher.js';
import { Outliner } from './core/outline.js';
import { CameraRig } from './core/cameraRig.js';
import { Picker } from './interactions/picker.js';
import { Sitting } from './interactions/sitting.js';
import { Drinks } from './interactions/drinks.js';
import { Hud } from './ui/hud.js';
import { MacSession } from './ui/macSession.js';
import { NotepadPanel } from './ui/notepadPanel.js';
import { setupEnvironment } from './rooms/lighting.js';
import { Building } from './rooms/building.js';

let canvas, loading;
const $ = (id) => document.getElementById(id);

export async function startOffice({ signal } = {}) {
  await Promise.race([document.fonts?.load('600 16px Figtree').catch(() => {}), new Promise((r) => setTimeout(r, 1200))]);
  if (signal?.aborted) return () => {};
  canvas = document.getElementById('scene'); loading = document.getElementById('loading');
  const mine = beginScope();
  for (const id of ['rooms', 'objects-list', 'pad-pens']) $(id).replaceChildren(); // the engine appends to these; clear any earlier run

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), tweens = new Tweens(); setupEnvironment(renderer, scene);

  // Frames are drawn on demand: anything that changes the picture calls invalidate().
  // While something slides, only the soft overhead shadow follows it, a few times a second; the sun's catches up at rest.
  let dirty = true, shade = true, shadedAt = -1e9, hud = null;
  const invalidate = () => { dirty = true; }, shadows = () => { shade = true; dirty = true; };

  /** Services the furniture can call. Filled in below, once each part exists. */
  const app = { seat: null, held: null };
  const building = new Building(scene, { mats: createMaterials(), tweens, invalidate, shadows, app, changed: (group) => hud?.refresh(group.userData.item) });
  const batcher = new Batcher(scene), outliner = new Outliner(renderer); scene.matrixWorldAutoUpdate = false;
  const sun = scene.getObjectByName('daylight'), wash = scene.getObjectByName('ceiling-wash'); for (const l of [sun, wash]) { l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; }
  const rig = new CameraRig({ canvas, tweens, building, invalidate, onView: (r) => hud?.showView(r) });
  let selected = null;

  const select = (item, viaKeyboard = false, { move = true } = {}) => { if (!item) return; selected = item; outliner.setSelected(item.group); if (move) rig.focus(item); hud.showCard(item, viaKeyboard); invalidate(); };
  const deselect = (restore = true) => {
    if (!selected) return false; const inside = $('card').contains(document.activeElement); selected = null; outliner.setSelected(null); hud.showCard(null); rig.release({ restore }); invalidate();
    if (inside) (hud.opener?.offsetParent ? hud.opener : canvas).focus({ preventScroll: true }); hud.opener = null; return true;
  };
  /** A click or Enter on an object. Doors, drawers and buttons act at once; the rest open their card. */
  const use = (item, viaKeyboard = false, direct = false) => {
    if (!item || rig.busy) return;
    const first = item.actions[0];
    if (item.instant) { first.run(); select(item, false, { move: false }); return; }
    if (item.opens) { first.run(); return; }
    if (direct && first && (item.seat || item.cup || item.actions.length === 1)) { first.run(); hud.refresh(item); return; }
    select(item, viaKeyboard, { move: rig.mode === 'orbit' || !item.seat });
  };
  const goTo = (name) => { if (mac.open) return; deselect(false); sitting.drop(); rig.goTo(name); };
  const walk = (on) => { deselect(false); sitting.drop(); if (on) { rig.startWalk(); canvas.focus({ preventScroll: true }); } else rig.goTo('overview'); };

  hud = new Hud({ items: building.items, rooms: building.rooms, on: {
    view: goTo, walk, close: () => deselect(), zoom: (f) => rig.zoom(f), move: (m, on) => rig.press(m, on),
    select: (item, viaKeyboard) => { if (innerWidth < 760) hud.toggleObjects(false); if (sitting.item) { sitting.drop(); } if (rig.mode === 'walk') rig.goTo(item.room ?? 'overview', 0.01); select(item, viaKeyboard); },
    stand: () => sitting.stand(), computer: () => app.seat?.computer && app.openComputer(app.seat.computer), drink: () => app.drink(), putDown: () => app.putDown(),
  } });
  const picker = new Picker({
    canvas, camera: rig.camera, building,
    onHover: (item, at) => { const quiet = rig.mode === 'screen' || rig.busy; if (quiet) item = null; canvas.style.cursor = item ? 'pointer' : ''; hud.tooltip(item, at); if (outliner.setHover(item === selected ? null : item?.group ?? null)) invalidate(); },
    onPick: (item) => { if (rig.mode === 'screen' || rig.busy) return; hud.opener = null; item && item !== app.held ? use(item) : deselect(false); },
  });
  const sitting = new Sitting({ rig, tweens, building, shadows, onChange: () => { app.seat = sitting.item; hud.showSeat(!!sitting.item && !sitting.moving, sitting.item?.computer); if (selected) hud.refresh(selected, false); hud.announce(sitting.moving ? '' : sitting.item ? 'Seated. Escape stands up.' : 'Standing'); } });
  const drinks = new Drinks({ scene, rig, tweens, building, picker, hud, shadows, invalidate }), mac = new MacSession({ rig, hud }), pad = new NotepadPanel({ hud, building, invalidate });
  Object.defineProperty(app, 'held', { get: () => drinks.held });
  Object.assign(app, {
    say: (t) => hud.say(t), brew: (m, d) => drinks.brew(m, d), pickUp: (i) => { deselect(false); drinks.pickUp(i); }, drink: () => drinks.drink(), putDown: () => drinks.putDown(),
    sit: (i) => { deselect(false); sitting.sit(i); canvas.focus({ preventScroll: true }); }, openComputer: (i) => { if (!rig.busy) { deselect(false); mac.launch(i); } }, openNotepad: (i) => { deselect(false); pad.launch(i); },
  });

  /* N and P step through what is close by, nearest first. */
  let ring = [], ringAt = -1, ringKey = '';
  const step = (d) => {
    const here = rig.mode === 'orbit' ? rig.controls.target : rig.camera.position, key = `${rig.mode}:${here.x.toFixed(1)},${here.z.toFixed(1)}`, v = new THREE.Vector3();
    if (key !== ringKey && !(rig.mode === 'orbit' && selected && ring.includes(selected))) { const room = building.roomAt(here.x, here.z); ring = [...building.items.values()].filter((i) => i.actions.length && i !== drinks.held && (!i.room || i.room === room)).map((i) => [i, i.group.getWorldPosition(v).distanceTo(here)]).filter(([, r]) => r < 4).sort((a, b) => a[1] - b[1]).map(([i]) => i); ringAt = d > 0 ? -1 : 0; ringKey = key; }
    if (!ring.length) { hud.say('Nothing to use within reach.'); return; } ringAt = (ringAt + d + ring.length) % ring.length; select(ring[ringAt], false);
  };

  listen(window, 'keydown', (e) => {
    if (pad.open) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (mac.open) mac.close();
      else if (rig.busy) return;
      else if (hud.objectsOpen && $('objects').contains(document.activeElement)) { hud.toggleObjects(false); $('objects-toggle').focus(); }
      else if (sitting.item) { deselect(false); sitting.stand(); }
      else if (!deselect()) { if (hud.objectsOpen) hud.toggleObjects(false); rig.goTo('overview'); }
      return;
    }
    if (mac.open || e.target !== canvas || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' || e.code === 'KeyF') { e.preventDefault(); const item = selected && !rig.firstPerson ? selected : picker.cast(0, 0, rig.firstPerson ? 3.2 : undefined) ?? selected ?? (rig.mode === 'seat' ? app.seat?.computer : null); if (item) { hud.opener = canvas; rig.firstPerson ? use(item, true, true) : use(item, true); } }
    else if (e.code === 'Space') { e.preventDefault(); if (drinks.held) app.drink(); }
    else if (e.code === 'KeyX') app.putDown();
    else if (e.code === 'KeyN' || e.code === 'KeyP') step(e.code === 'KeyN' ? 1 : -1);
    else if (e.key === '+' || e.key === '=') rig.zoom(0.8);
    else if (e.key === '-') rig.zoom(1.25);
  });

  /* Theme: the rooms keep their daylight, the backdrop follows the page. */
  const theme = () => { const css = getComputedStyle(document.documentElement); renderer.setClearColor(new THREE.Color(css.getPropertyValue('--backdrop').trim())); outliner.setColor(css.getPropertyValue('--outline').trim()); invalidate(); };
  new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); listen(matchMedia('(prefers-color-scheme: dark)'), 'change', theme); theme();

  /* Full resolution at rest. While the camera moves, slower GPUs drop to a lower one to stay fluid. */
  let full = 1, motion = 2, ratio = 0, slow = 0, wasMoving = false;
  const setRatio = (r) => { ratio = r; renderer.setPixelRatio(r); renderer.setSize(canvas.clientWidth, canvas.clientHeight, false); outliner.setSize(canvas.clientWidth, canvas.clientHeight, r); dirty = true; };
  const adapt = (moving, interval) => {
    if (moving && wasMoving && interval < 100) { slow = slow * 0.8 + interval * 0.2; if (slow > 21 && motion > 0.7) { motion = Math.max(0.7, motion * 0.85); slow = 16; } }
    if (!moving) slow = 16; wasMoving = moving; const goal = moving ? motion : full; if (goal !== ratio) setRatio(goal);
  };
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; full = Math.min(devicePixelRatio, 2); motion = Math.min(motion, full); setRatio(full); rig.resize(w / h); invalidate(); };
  new ResizeObserver(resize).observe(canvas); resize();
  rig.goTo('overview', 0); tweens.tick(1); building.update(rig.camera, rig.focusPoint, 1); // start with the near walls already cut away

  let last = performance.now(), drawn = 0, promptAt = 0, prompted = null;
  const frame = (now) => {
    const interval = Math.max(0, now - last), dt = Math.min(0.05, interval / 1000); last = now;
    const tweening = tweens.tick(Math.min(0.25, interval / 1000)), travelling = rig.update(dt), steaming = drinks.update(dt), fading = building.update(rig.camera, rig.focusPoint, dt), moved = tweening || travelling || fading;
    adapt(travelling, interval);
    if (moved || steaming) dirty = true; if (picker.update(now, moved)) dirty = true;
    if (rig.firstPerson && !rig.busy && !selected) { if (now - promptAt > 160) { promptAt = now; const item = picker.cast(0, 0, 3.2); if (item !== prompted) { prompted = item; hud.prompt(item); } } } else if (prompted) { prompted = null; hud.prompt(null); }
    if (!dirty) return; dirty = false;
    // While only the camera travels, nothing else needs its position worked out again.
    if (shade || fading || !travelling) scene.updateMatrixWorld(); else rig.camera.updateMatrixWorld();
    if (shade) {
      const rest = !tweening;
      if (rest || now - shadedAt > 140) { sun.shadow.needsUpdate = rest; wash.shadow.needsUpdate = true; renderer.shadowMap.needsUpdate = true; shadedAt = now; if (rest) shade = false; }
      if (!rest) dirty = true;
    }
    batcher.sync(); renderer.render(scene, rig.camera); outliner.render(scene, rig.camera); if (++drawn === 2) loading.hidden = true; else if (drawn < 2) dirty = true;
  };
  renderer.setAnimationLoop(frame);
  if (import.meta.env.DEV) window.office = { THREE, batcher, renderer, scene, building, rig, hud, app, sitting, drinks, mac, pad, picker, select, deselect, use, frame, tweens }; // handy in the console
  return () => { renderer.setAnimationLoop(null); disposeScope(mine); renderer.dispose(); };
}
