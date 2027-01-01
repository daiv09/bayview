import { listen } from '../listen.js';
// The overlay: view and room bars, object card, object browser, hand and seat controls, messages.
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

export class Hud {
  constructor({ items, rooms, on }) {
    this.on = on; this.items = items; this.rooms = rooms; this.item = null; this.opener = null; this.touch = matchMedia('(pointer: coarse)');
    $('rooms').append(...Object.values(rooms).map((r) => { const b = el('button', { type: 'button', textContent: r.short }); b.dataset.view = r.id; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `Go to ${r.name}`); return b; }));
    this.viewButtons = [...document.querySelectorAll('[data-view]')];
    for (const b of this.viewButtons) listen(b, 'click', () => (b.dataset.view === 'walk' ? on.walk(b.getAttribute('aria-pressed') !== 'true') : on.view(b.dataset.view)));
    for (const b of document.querySelectorAll('[data-zoom]')) listen(b, 'click', () => on.zoom(+b.dataset.zoom));
    for (const b of document.querySelectorAll('[data-move]')) {
      const set = (down) => (e) => { e.preventDefault(); on.move(b.dataset.move, down); }; listen(b, 'pointerdown', set(true));
      for (const t of ['pointerup', 'pointercancel', 'pointerleave']) listen(b, t, set(false)); listen(b, 'contextmenu', (e) => e.preventDefault());
    }
    for (const b of document.querySelectorAll('[data-do]')) listen(b, 'click', () => on[b.dataset.do]());
    listen($('card-close'), 'click', () => on.close());
    listen($('objects-toggle'), 'click', () => this.toggleObjects());
    listen($('objects-close'), 'click', () => { this.toggleObjects(false); $('objects-toggle').focus(); });
  }

  /** Room → place → object. Lists are filled when first opened, because there are hundreds. */
  #fillObjects() {
    if (this.filled) return; this.filled = true;
    const tree = new Map(); for (const it of this.items.values()) { const room = it.facts.Room, place = it.facts.Station ?? (it.kind === 'Plant' ? 'Plants' : it.kind === 'Divider' ? 'Partitions' : it.kind === 'Door' ? 'Doors' : 'Furniture and equipment'); if (!tree.has(room)) tree.set(room, new Map()); const t = tree.get(room); if (!t.has(place)) t.set(place, []); t.get(place).push(it); }
    const row = (it) => { const where = ['Location', 'Side', 'Seat'].map((k) => it.facts[k]).find(Boolean), b = el('button', { type: 'button' }, it.name, ...(where && !it.facts.Station ? [el('small', { textContent: where })] : [])); listen(b, 'click', (e) => { this.opener = b; this.on.select(it, e.detail === 0); }); return el('li', {}, b); };
    const fold = (title, count, fill, name) => { const d = el('details', name ? { name } : {}, el('summary', {}, title, el('span', { textContent: count }))); listen(d, 'toggle', () => { if (d.open && !d.dataset.full) { d.dataset.full = 1; d.append(fill()); } }); return d; };
    $('objects-list').append(...[...tree].map(([room, places]) => fold(room, [...places.values()].reduce((n, l) => n + l.length, 0), () => el('div', { className: 'places' }, ...[...places].map(([place, list]) => (places.size > 1 ? fold(place, list.length, () => el('ul', {}, ...list.map(row))) : el('ul', {}, ...list.map(row))))), 'rooms')));
  }
  toggleObjects(open = $('objects').hidden) {
    if (open) this.#fillObjects(); $('objects').hidden = !open; $('objects-toggle').setAttribute('aria-expanded', open); document.body.classList.toggle('browsing', open);
    if (open) $('objects-list').querySelector('summary').focus({ preventScroll: true }); return open;
  }
  get objectsOpen() { return !$('objects').hidden; }

  showView({ view, mode, roomId }) {
    const fp = mode === 'walk' || mode === 'seat';
    for (const b of this.viewButtons) { const on = b.dataset.view === (fp ? 'walk' : view) || (fp && b.dataset.view === roomId); b.setAttribute('aria-pressed', on); if (on && b.parentElement.id === 'rooms' && mode !== 'seat') { const p = b.parentElement; p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } }
    document.body.classList.toggle('walking', mode === 'walk'); document.body.classList.toggle('seated', mode === 'seat');
    $('where').textContent = fp ? (mode === 'seat' ? 'Seated' : this.rooms[roomId]?.name ?? (roomId === null ? 'Central hallway' : '')) : this.rooms[view]?.name ?? (view === 'overview' ? 'Whole floor' : ''); $('where').hidden = !$('where').textContent;
    const t = this.touch.matches;
    $('hint').textContent = mode === 'seat' ? (t ? `Drag to look around.${this.seatComputer ? ' Tap the computer to use it.' : ''}` : `Drag or use the arrows to look around. ${this.seatComputer ? 'Enter uses the computer, ' : ''}Esc stands up.`)
      : mode === 'walk' ? (t ? 'Hold the arrows to walk. Drag to look, tap an object.' : 'W A S D to walk, arrows to walk and turn, drag to look. Enter uses what the dot is on, N steps through nearby objects.')
        : t ? 'Drag to orbit, pinch to zoom, tap an object.' : 'Drag to orbit, scroll to zoom, click an object. Esc resets the view.';
    this.showSeat(mode === 'seat');
  }

  showSeat(on, computer = this.seatComputer) { this.seatComputer = computer; $('seat').hidden = !on; $('seat-use').hidden = !computer; }
  showHand(item) { $('hand').hidden = !item; document.body.classList.toggle('holding', !!item); if (item) $('hand-text').textContent = item.cup.describe(); }

  tooltip(item, at) {
    const tip = $('tip'); tip.hidden = !item || !at || item === this.item; if (tip.hidden) return; tip.textContent = item.name;
    tip.style.translate = `${Math.min(at.x + 14, innerWidth - tip.offsetWidth - 8)}px ${Math.max(8, at.y - 34)}px`;
  }
  /** What Enter would do with the object under the centre dot. */
  prompt(item) { const p = $('prompt'); p.hidden = !item; if (item) { const a = item.actions[0], direct = item.seat || item.cup || item.opens || item.instant || item.actions.length === 1; p.textContent = a && direct ? `${item.name}: ${a.label()}` : a ? `${item.name}: see options` : item.name; } }

  showCard(item, focus) {
    this.item = item; $('tip').hidden = true; $('card').hidden = !item; document.body.classList.toggle('selected', !!item);
    if (!item) { $('card-actions').replaceChildren(); return; }
    $('card-title').textContent = item.name; $('card-kind').textContent = item.kind; $('card-note').textContent = item.note ?? ''; this.#facts(item);
    $('card-actions').replaceChildren(...item.actions.map((a) => { const b = el('button', { type: 'button', textContent: a.label() }); b.dataset.action = a.id; listen(b, 'click', () => { a.run(); this.refresh(item); }); return b; }));
    this.refresh(item, false); this.announce(`${item.name} selected. ${item.status?.() ?? ''}`);
    if (focus) ($('card-actions').querySelector('button') ?? $('card-close')).focus();
  }
  #facts(item) { $('card-facts').replaceChildren(...Object.entries(item.facts).map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v })))); }
  refresh(item, announce = true) {
    if (item !== this.item || !item) return; this.#facts(item);
    for (const a of item.actions) { const b = $('card-actions').querySelector(`[data-action="${a.id}"]`); if (b) b.textContent = a.label(); }
    const s = item.status?.(); $('card-status').hidden = !s; $('card-status').textContent = s ?? ''; if (announce && s) this.announce(`${item.name}: ${s}`);
  }
  announce(text) { $('live').textContent = text; }
  /** Short message on screen and for screen readers. */
  say(text) { this.announce(text); const t = $('toast'); t.textContent = text; t.hidden = false; clearTimeout(this.timer); this.timer = setTimeout(() => { t.hidden = true; }, 3800); }
}
