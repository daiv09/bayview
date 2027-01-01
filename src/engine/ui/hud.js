import { listen } from '../listen.js';
// The overlay: directory, view and room bars, object card, object browser, hand and seat controls, messages.
import { levelTenants, levelTitle } from '../tower/program.js';
const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

export class Hud {
  constructor({ rows, offices, on }) {
    this.on = on; this.items = new Map(); this.rooms = {}; this.suites = {}; this.number = null; this.item = null; this.opener = null; this.touch = matchMedia('(pointer: coarse)');
    listen(document.querySelector('nav'), 'click', (e) => { const b = e.target.closest('[data-view]'); if (!b) return; const v = b.dataset.view; if (v === 'walk') on.walk(b.getAttribute('aria-pressed') !== 'true'); else if (v === 'tower') on.tower(); else if (v === 'spread') b.setAttribute('aria-pressed', on.spread()); else on.view(v); });
    for (const b of document.querySelectorAll('[data-step]')) listen(b, 'click', () => on.step(+b.dataset.step));
    this.#directory(rows, offices);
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

  /** Called whenever the picture moves to another level, or out to the tower (number null). */
  setLevel(building, number) {
    this.items = building.items; this.rooms = building.rooms; this.suites = building.suites ?? {}; this.number = number; this.filled = false; $('objects-list').replaceChildren(); this.toggleObjects(false); const inside = number !== null, chip = (id, text, name, cls) => { const b = el('button', { type: 'button', textContent: text, className: cls ?? '' }); b.dataset.view = id; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', `Go to ${name}`); return b; };
    document.body.classList.toggle('outside', !inside); const shown = Object.values(this.rooms).filter((r) => r.view !== false), groups = new Map(); for (const r of shown) { const k = r.tenant ?? ''; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(r); }
    const several = Object.keys(this.suites).length > 1; $('rooms').replaceChildren(...[...groups].sort(([a], [b]) => !a - !b).flatMap(([t, list]) => [...(t && several ? [chip(t, this.suites[t].name, this.suites[t].name, 'suite')] : []), ...list.map((r) => chip(r.id, r.short, r.name))])); $('rooms').hidden = !shown.length; $('rooms').scrollLeft = 0;
    const named = { entrance: 'Entrance', printer: 'Printer', workstation: 'Workstation', coffee: 'Coffee' }; $('presets').replaceChildren(...Object.keys(building.presets).filter((k) => named[k]).map((k) => { const b = chip(k, named[k], named[k]); b.setAttribute('aria-label', `${named[k]} view`); return b; }));
    for (const b of document.querySelectorAll('[data-step]')) b.disabled = !inside || number + +b.dataset.step > 24 || number + +b.dataset.step < -1;
    for (const r of $('directory-list').children) r.toggleAttribute('data-here', r.floors?.includes(number)); $('directory-list').querySelector('[data-here]')?.scrollIntoView({ block: 'nearest' });
    $('level').textContent = inside ? levelTitle(number) : 'Bayview Tower'; this.viewButtons = [...document.querySelectorAll('nav [data-view]')];
  }
  /** Floors top to bottom, each with its offices, and a filter. */
  #directory(rows, offices) {
    const list = $('directory-list'), find = $('directory-find'), by = new Map(offices.map((o) => [o.id, o]));
    list.replaceChildren(...rows.map((r) => {
      const go = (n, view) => this.on.travel(n, { view }), li = el('li'), floor = el('button', { type: 'button', className: 'floor', textContent: r.label }), names = el('div', { className: 'names' }); floor.setAttribute('aria-label', `Go to ${r.floors.length > 1 ? `floors ${r.floors[0]} to ${r.top}` : levelTitle(r.number)}`); floor.onclick = () => go(r.number);
      if (r.ids.length) for (const id of r.ids) { const o = by.get(id), b = el('button', { type: 'button' }, el('span', { textContent: o.name }), el('small', { textContent: o.line })); b.onclick = () => go(r.number, r.ids.length > 1 ? id : undefined); b.words = `${o.name} ${o.line}`.toLowerCase(); names.append(b); } else { const b = el('button', { type: 'button' }, el('span', { textContent: levelTitle(r.number) }), el('small', { textContent: r.names.join(', ') })); b.onclick = () => go(r.number); names.append(b); }
      if (r.floors.length > 1) names.append(el('div', { className: 'storeys' }, ...[...r.floors].reverse().map((n) => { const b = el('button', { type: 'button', textContent: n }); b.setAttribute('aria-label', `Go to floor ${n}`); b.onclick = () => go(n); return b; })));
      li.append(floor, names); li.floors = r.floors; li.words = `${r.label} ${r.floors.join(' ')} ${levelTitle(r.number)} ${r.names.join(' ')} ${r.ids.map((id) => by.get(id).line).join(' ')}`.toLowerCase(); return li;
    }));
    listen(find, 'input', () => { const q = find.value.trim().toLowerCase(); let n = 0; for (const li of list.children) { // a floor number shows that floor; words narrow it to the offices that match
      const number = /^\d+$/.test(q), own = [...li.querySelectorAll('.names > button')], hits = own.filter((b) => b.words?.includes(q)); li.hidden = !!q && !(number ? li.floors.includes(+q) : li.words.includes(q)); for (const b of own) b.hidden = !!q && !number && hits.length > 0 && !hits.includes(b); if (!li.hidden) n++; } $('directory-none').hidden = n > 0; });
    listen(find, 'keydown', (e) => { if (e.key === 'Enter') [...list.children].find((li) => !li.hidden)?.querySelector('.names > button:not([hidden])').click(); });
    listen($('directory-toggle'), 'click', () => this.toggleDirectory()); listen($('directory-close'), 'click', () => { this.toggleDirectory(false); $('directory-toggle').focus(); });
  }
  toggleDirectory(open = $('directory').hidden, title = 'Directory', focus = true) {
    if (open) { this.toggleObjects(false); $('directory-title').textContent = title ?? 'Directory'; $('directory-find').value = ''; $('directory-find').dispatchEvent(new Event('input')); } $('directory').hidden = !open; $('directory-toggle').setAttribute('aria-expanded', open); document.body.classList.toggle('finding', open);
    if (open) { $('directory-list').querySelector('[data-here]')?.scrollIntoView({ block: 'center' }); if (focus && !this.touch.matches) $('directory-find').focus({ preventScroll: true }); } return open;
  }
  get panelOpen() { return this.objectsOpen || !$('directory').hidden; }
  closePanels() { const any = this.panelOpen; this.toggleObjects(false); this.toggleDirectory(false); return any; }
  /** Small standing note while something loads. */
  busy(text) { $('toast').hidden = !text; if (text) { $('toast').textContent = text; clearTimeout(this.timer); } }

  /** Room → place → object. Lists are filled when first opened, because there are hundreds. */
  #fillObjects() {
    if (this.filled) return; this.filled = true;
    const tree = new Map(); for (const it of this.items.values()) { const room = it.facts.Office && Object.keys(this.suites).length > 1 ? `${it.facts.Room}, ${it.facts.Office}` : it.facts.Room, place = it.facts.Station ?? (it.kind === 'Plant' ? 'Plants' : it.kind === 'Divider' ? 'Partitions' : it.kind === 'Door' ? 'Doors' : 'Furniture and equipment'); if (!tree.has(room)) tree.set(room, new Map()); const t = tree.get(room); if (!t.has(place)) t.set(place, []); t.get(place).push(it); }
    const row = (it) => { const where = ['Location', 'Side', 'Seat'].map((k) => it.facts[k]).find(Boolean), b = el('button', { type: 'button' }, it.name, ...(where && !it.facts.Station ? [el('small', { textContent: where })] : [])); b.onclick = (e) => { this.opener = b; this.on.select(it, e.detail === 0); }; return el('li', {}, b); };
    const fold = (title, count, fill, name) => { const d = el('details', name ? { name } : {}, el('summary', {}, title, el('span', { textContent: count }))); d.ontoggle = () => { if (d.open && !d.dataset.full) { d.dataset.full = 1; d.append(fill()); } }; return d; };
    $('objects-list').append(...[...tree].map(([room, places]) => fold(room, [...places.values()].reduce((n, l) => n + l.length, 0), () => el('div', { className: 'places' }, ...[...places].map(([place, list]) => (places.size > 1 ? fold(place, list.length, () => el('ul', {}, ...list.map(row))) : el('ul', {}, ...list.map(row))))), 'rooms')));
  }
  toggleObjects(open = $('objects').hidden) {
    if (open) { this.#fillObjects(); this.toggleDirectory(false); } $('objects').hidden = !open; $('objects-toggle').setAttribute('aria-expanded', open); document.body.classList.toggle('browsing', open);
    if (open) $('objects-list').querySelector('summary').focus({ preventScroll: true }); return open;
  }
  get objectsOpen() { return !$('objects').hidden; }

  showView({ view, mode, roomId }) {
    const fp = mode === 'walk' || mode === 'seat';
    for (const b of this.viewButtons ?? []) { const on = b.dataset.view === (fp ? 'walk' : view) || (fp && b.dataset.view === roomId); if (b.dataset.view === 'spread') continue; b.setAttribute('aria-pressed', on); if (on && b.parentElement.id === 'rooms' && mode !== 'seat') { const p = b.parentElement; p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' }); } }
    document.body.classList.toggle('walking', mode === 'walk'); document.body.classList.toggle('seated', mode === 'seat');
    $('where').textContent = fp ? (mode === 'seat' ? 'Seated' : this.rooms[roomId]?.name ?? (roomId === null ? 'Hallway' : '')) : this.number === null ? '24 floors, 38 offices' : this.rooms[view]?.name ?? this.suites[view]?.name ?? (view === 'overview' ? levelTenants(this.number).join(', ') : ''); $('where').hidden = !$('where').textContent;
    const t = this.touch.matches;
    $('hint').textContent = mode === 'seat' ? (t ? `Drag to look around.${this.seatComputer ? ' Tap the computer to use it.' : ''}` : `Drag or use the arrows to look around. ${this.seatComputer ? 'Enter uses the computer, ' : ''}Esc stands up.`)
      : mode === 'walk' ? (t ? 'Hold the arrows to walk. Drag to look, tap an object.' : 'W A S D to walk, arrows to walk and turn, drag to look. Enter uses what the dot is on, N steps through nearby objects.')
        : this.number === null ? (t ? 'Drag to turn the tower, tap a floor to go in.' : 'Drag to turn the tower. Click any floor to go in.') : t ? 'Drag to orbit, pinch to zoom, tap an object.' : 'Drag to orbit, scroll to zoom, click an object. Page Up and Page Down change floor, Esc goes back out.';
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
    $('card-actions').replaceChildren(...item.actions.map((a) => { const b = el('button', { type: 'button', textContent: a.label() }); b.dataset.action = a.id; b.onclick = () => { a.run(); this.refresh(item); }; return b; }));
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
