import { listen } from '../listen.js';
// Drawing overlay for a desk notepad: pens, eraser, undo, and a page that really tears off.
import { pinSheet, showOnPad } from '../interactions/notepads.js';
import { openLayer } from './dialog.js';

const W = 720, H = 935, PENS = [['Black', '#1c1d20'], ['Blue', '#1f5fbf'], ['Red', '#c23b2e'], ['Green', '#2c7a4b'], ['Orange', '#d9822b']];
const $ = (id) => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)');
const blank = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };

export class NotepadPanel {
  constructor({ hud, building, invalidate }) {
    Object.assign(this, { hud, building, invalidate }); this.layer = $('pad-layer'); this.sheet = $('pad-sheet'); this.g = this.sheet.getContext('2d'); this.sheet.width = W; this.sheet.height = H; this.item = null; this.pen = PENS[0][1]; this.erase = false; this.size = 4; this.torn = null;
    $('pad-pens').append(...PENS.map(([name, colour]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.pen = colour; b.style.setProperty('--pen', colour); b.setAttribute('aria-label', `${name} pen`); listen(b, 'click', () => { this.pen = colour; this.erase = false; this.#tools(); }); return b; }));
    listen($('pad-eraser'), 'click', () => { this.erase = !this.erase; this.#tools(); });
    for (const b of document.querySelectorAll('[data-size]')) listen(b, 'click', () => { this.size = +b.dataset.size; this.#tools(); });
    listen($('pad-undo'), 'click', () => { this.strokes.pop(); this.#redraw(); }); listen($('pad-clear'), 'click', () => { this.strokes.length = 0; this.#redraw(); });
    listen($('pad-tear'), 'click', () => this.tear()); listen($('pad-done'), 'click', () => this.close());
    listen($('torn-save'), 'click', () => this.#save()); listen($('torn-pin'), 'click', () => { pinSheet(this.item.pad, this.torn, this.building); this.invalidate(); this.#tray(null); this.hud.announce('Pinned nearby'); $('torn-note').textContent = 'Pinned beside the desk.'; }); listen($('torn-bin'), 'click', () => { this.#tray(null); $('torn-note').textContent = ''; });
    listen(this.layer, 'keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.close(); } if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); this.strokes.pop(); this.#redraw(); } });

    let live = null; const at = (e) => { const r = this.sheet.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H, e.pointerType === 'pen' && e.pressure ? 0.5 + e.pressure : 1]; };
    listen(this.sheet, 'pointerdown', (e) => { if (e.button || this.tearing) return; this.sheet.setPointerCapture(e.pointerId); live = { id: e.pointerId, colour: this.pen, erase: this.erase, size: this.erase ? this.size * 5 : this.size, points: [at(e)] }; this.strokes.push(live); this.#stroke(live, 0); this.#tools(); });
    listen(this.sheet, 'pointermove', (e) => { if (live?.id !== e.pointerId) return; const from = live.points.length - 1; for (const c of e.getCoalescedEvents?.() ?? [e]) live.points.push(at(c)); if (live.points.length - 1 === from) live.points.push(at(e)); this.#stroke(live, from); });
    for (const t of ['pointerup', 'pointercancel']) listen(this.sheet, t, () => { live = null; });
  }
  get open() { return !!this.item; }
  get strokes() { return (this.item.pad.strokes ??= []); }

  launch(item) { if (this.item) return; this.item = item; $('torn-pin').hidden = !item.pad.pin; this.torn = null; $('torn-note').textContent = ''; this.#tray(null); this.restore = openLayer(this.layer, $('pad-pens').firstElementChild); this.#redraw(); }
  close() {
    if (!this.item || this.tearing) return; const item = this.item, used = this.strokes.length > 0;
    if (used) { const c = blank(); this.#paper(c.getContext('2d')); c.getContext('2d').drawImage(this.sheet, 0, 0); showOnPad(item.pad, c); } else showOnPad(item.pad, null);
    this.item = null; this.restore(); this.hud.refresh(item); this.invalidate();
  }
  #paper(g) { g.fillStyle = '#fdfcf8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d5dfe8'; g.lineWidth = 1.5; for (let y = 96; y < H; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }
  #stroke(s, from) {
    const g = this.g; g.save(); g.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over'; g.strokeStyle = g.fillStyle = s.colour; g.lineCap = g.lineJoin = 'round';
    if (s.points.length === 1) { const [x, y, p] = s.points[0]; g.beginPath(); g.arc(x, y, (s.size * p) / 2, 0, 7); g.fill(); }
    for (let i = Math.max(1, from); i < s.points.length; i++) { const a = s.points[i - 1], b = s.points[i], z = s.points[i - 2] ?? a; g.lineWidth = s.size * b[2]; g.beginPath(); g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.lineTo(b[0], b[1]); g.stroke(); }
    g.restore();
  }
  #redraw() { this.g.clearRect(0, 0, W, H); for (const s of this.strokes) this.#stroke(s, 0); this.#tools(); }
  #tools() {
    for (const b of $('pad-pens').children) b.setAttribute('aria-pressed', !this.erase && b.dataset.pen === this.pen); $('pad-eraser').setAttribute('aria-pressed', this.erase); for (const b of document.querySelectorAll('[data-size]')) b.setAttribute('aria-pressed', +b.dataset.size === this.size);
    const none = !this.strokes.length; $('pad-undo').disabled = $('pad-clear').disabled = none;
  }
  #tray(canvas) { this.torn = canvas; $('torn').hidden = !canvas; $('torn-preview').replaceChildren(...(canvas ? [canvas] : [])); }

  /** Lifts the bottom edge, rips along the binding, and flies off, leaving a clean sheet underneath. */
  async tear() {
    if (this.tearing) return; this.tearing = true; const page = blank(), g = page.getContext('2d'); this.#paper(g); g.drawImage(this.sheet, 0, 0);
    const flying = document.createElement('div'); flying.className = 'flying'; const copy = blank(); copy.getContext('2d').drawImage(page, 0, 0); flying.append(copy, Object.assign(document.createElement('span'), { className: 'curl' }));
    const teeth = ['0% 100%', '0% .8%']; for (let i = 0; i <= 48; i++) teeth.push(`${(i / 48) * 100}% ${i % 2 ? 0.15 : 1.1 + (i % 5) * 0.12}%`); teeth.push('100% 100%'); flying.style.clipPath = 'none'; $('pad-page').append(flying); this.strokes.length = 0; this.#redraw();
    if (!calm.matches) {
      const o = { fill: 'forwards' };
      flying.lastElementChild.animate([{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0.5 }], { duration: 1150, ...o });
      await flying.animate([{ transform: 'perspective(1400px) rotateX(0) rotateZ(0)', easing: 'cubic-bezier(.3,0,.5,1)' }, { transform: 'perspective(1400px) rotateX(34deg) rotateZ(-1.5deg)', easing: 'ease-in' }], { duration: 480, ...o }).finished;
      flying.style.clipPath = `polygon(${teeth.join(',')})`;
      await flying.animate([{ transform: 'perspective(1400px) rotateX(34deg) rotateZ(-1.5deg)', opacity: 1 }, { transform: 'perspective(1400px) translate(3%, 5%) rotateX(22deg) rotateZ(4deg)', opacity: 1, offset: 0.35 }, { transform: 'perspective(1400px) translate(46%, -34%) rotateX(8deg) rotateZ(17deg) scale(.55)', opacity: 0 }], { duration: 720, easing: 'cubic-bezier(.35,0,.7,1)', ...o }).finished;
    }
    flying.remove(); this.tearing = false; this.item.pad.torn++; $('torn-note').textContent = ''; this.#tray(page); this.hud.announce('Page torn off. A fresh page is ready. You can save or pin the torn sheet.');
  }

  async #save() {
    const blob = await new Promise((r) => this.torn.toBlob(r, 'image/png')), filename = 'notepad-page.png';
    try {
      if (window.claude?.use) { const d = await Promise.race([window.claude.use('downloads'), new Promise((r) => setTimeout(() => r(null), 4000))]); if (!d) throw new Error('unavailable'); await d.save({ filename, data: blob }); }
      else { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: filename }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
      $('torn-note').textContent = 'Saved as notepad-page.png.';
    } catch { $('torn-note').textContent = 'This page can’t save files here. Pin the sheet, or run the project locally to save it.'; }
  }
}
