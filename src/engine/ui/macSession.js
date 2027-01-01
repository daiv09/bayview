import { listen } from '../listen.js';
// A live apple-os desktop laid exactly over an iMac's glass, with a built-in desktop when it cannot be reached.
//
// apple-os is another site, so key presses inside its frame never reach this page. When this project runs
// from serve.mjs, a small relay on port 5179 serves apple-os with one extra line that reports the Escape key.
// Elsewhere the Exit button, or Escape after clicking outside the screen, leaves the computer.
import { SCREEN } from '../furniture/imac.js';
import { openLayer } from './dialog.js';
import { createMiniDesktop } from './miniDesktop.js';

export const LIVE = 'https://apple-os-sand.vercel.app/';
const RELAY = 'http://localhost:5179/', WIDTH = 1440, heightFor = (size) => WIDTH * (size.height / size.width); // apple-os needs at least 1024 px
const $ = (id) => document.getElementById(id);
const within = (promise, ms) => Promise.race([promise, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);

export class MacSession {
  constructor({ rig, hud }) {
    this.rig = rig; this.hud = hud; this.item = null; this.layer = $('mac');
    listen($('mac-exit'), 'click', () => this.close());
    listen(window, 'message', (e) => { if (this.item && this.frame && e.source === this.frame.contentWindow && e.data === 'apple-os:escape') this.close(); });
    listen(window, 'resize', () => requestAnimationFrame(() => this.#layout()));
    listen(this.layer, 'pointerdown', (e) => { if (!$('mac-screen').contains(e.target) && !e.target.closest('button, a')) this.layer.focus(); });
  }
  get open() { return !!this.item; }

  async #source() {
    if (!navigator.onLine) return null;
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) { try { const r = await within(fetch(`${RELAY}__relay`), 6000); if (r.ok) return { url: RELAY, escape: true }; } catch { /* relay not running: go direct */ } }
    // Where the host page forbids outside frames or connections this rejects at once, and the built-in desktop takes over.
    try { await within(fetch(LIVE, { mode: 'no-cors', credentials: 'omit' }), 7000); return { url: LIVE, escape: false }; } catch { return null; }
  }

  launch(item) {
    if (this.item) return;
    this.item = item; item.wake(); const source = this.#source(), token = (this.token = {});
    document.body.classList.add('computing');
    this.size = item.screenSize ?? SCREEN; this.rig.enterScreen(item.screen, this.size, async () => {
      if (this.token !== token) return;
      this.restoreFocus = openLayer(this.layer, $('mac-exit')); this.layer.setAttribute('aria-label', `${item.name}, ${item.facts.Station ?? item.facts.Room}`); this.#boot(true); this.#layout(); $('mac-note').textContent = 'Starting up…';
      const src = await source; if (this.token !== token) return;
      if (src) this.#embed(src, token); else this.#offline();
    });
  }
  #embed(src, token) {
    const f = (this.frame = document.createElement('iframe')); f.title = 'apple-os desktop'; f.allow = 'fullscreen; autoplay; clipboard-write'; f.referrerPolicy = 'no-referrer'; f.src = src.url;
    const late = setTimeout(() => { if (this.token === token) { f.remove(); this.frame = null; this.#offline(); } }, 20000);
    listen(f, 'load', () => { clearTimeout(late); if (this.token !== token) return; setTimeout(() => this.token === token && this.#boot(false), 350); f.focus(); });
    $('mac-stage').replaceChildren(f); this.#layout();
    $('mac-note').textContent = src.escape ? 'Live apple-os. Press Esc to return to the room.' : 'Live apple-os. Use Exit to return, or click outside the screen and press Esc.';
  }
  #offline() { $('mac-stage').replaceChildren(createMiniDesktop()); this.#boot(false); this.#layout(); $('mac-note').textContent = 'apple-os can’t be reached from here, so this is the built-in desktop. Press Esc to return.'; }
  #boot(on) { $('mac-boot').hidden = !on; }
  #layout() {
    if (!this.item || this.layer.hidden || !this.rig.screen) return; const HEIGHT = heightFor(this.size), r = this.rig.screenRect(), s = $('mac-screen').style; s.left = `${r.left}px`; s.top = `${r.top}px`; s.width = `${r.width}px`; s.height = `${r.height}px`;
    Object.assign($('mac-stage').style, { width: `${WIDTH}px`, height: `${HEIGHT}px`, transform: `scale(${r.width / WIDTH}, ${r.height / HEIGHT})` });
  }
  close() {
    if (!this.item) return; const showing = !this.layer.hidden; this.token = null; this.item = null; this.frame = null; $('mac-stage').replaceChildren(); if (showing) this.restoreFocus();
    this.rig.leaveScreen(() => document.body.classList.remove('computing')); this.hud.announce('Back in the room');
  }
}
