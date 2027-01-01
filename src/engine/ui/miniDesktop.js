import { listen } from '../listen.js';
// Built-in desktop used when apple-os cannot be reached: movable windows, notes, calculator, terminal.
import { LIVE } from './macSession.js';
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const store = { get: () => { try { return localStorage.getItem('bayview:notes') ?? ''; } catch { return ''; } }, set: (v) => { try { localStorage.setItem('bayview:notes', v); } catch { /* private window */ } } };

const APPS = {
  Notes: { w: 460, h: 340, make() { const t = el('textarea', { id: 'mini-notes', value: store.get(), placeholder: 'Write something. It stays in this browser.' }); t.setAttribute('aria-label', 'Notes'); listen(t, 'input', () => store.set(t.value)); return t; } },
  Calculator: { w: 268, h: 392, make() {
    const out = el('output', { textContent: '0' }); let total = null, op = null, entry = '0', fresh = true;
    const show = (v) => { out.textContent = String(Number.isFinite(+v) ? +(+v).toPrecision(10) : 'Error'); }, run = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b };
    const press = (k) => {
      if (/[\d.]/.test(k)) { if (k === '.' && !fresh && entry.includes('.')) return; entry = fresh ? (k === '.' ? '0.' : k) : entry + k; fresh = false; out.textContent = entry; }
      else if (k === 'C') { total = op = null; entry = '0'; fresh = true; show(0); } else if (k === '±') { entry = String(-entry); show(entry); } else if (k === '%') { entry = String(entry / 100); show(entry); }
      else { if (op && !fresh) entry = String(run[op](total, +entry)); total = +entry; op = k === '=' ? null : k; fresh = true; show(total); }
    };
    return el('div', { className: 'calc' }, out, ...['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '='].map((k) => { const b = el('button', { type: 'button', textContent: k }); listen(b, 'click', () => press(k)); return b; }));
  } },
  Terminal: { w: 540, h: 330, make() {
    const log = el('div', { className: 'log', textContent: 'Type help to see the commands.\n' }), input = el('input', { id: 'mini-terminal', autocomplete: 'off', spellcheck: false }); input.setAttribute('aria-label', 'Terminal command');
    const commands = { help: () => 'help, date, whoami, ls, echo, clear', date: () => new Date().toString(), whoami: () => 'guest', ls: () => 'Desktop  Documents  Notes', echo: (a) => a };
    const form = el('form', {}, '%', input); listen(form, 'submit', (e) => { e.preventDefault(); const [c, ...a] = input.value.trim().split(' '); if (c === 'clear') log.textContent = ''; else if (c) log.textContent += `% ${input.value}\n${commands[c]?.(a.join(' ')) ?? `${c}: command not found`}\n`; input.value = ''; log.scrollTop = log.scrollHeight; });
    return el('div', { className: 'term' }, log, form);
  } },
  About: { w: 400, h: 230, make: () => el('div', { className: 'about' }, el('strong', { textContent: 'Built-in desktop' }), el('p', { textContent: 'A small stand-in for when the live apple-os site is out of reach, for example offline or on a host that blocks outside pages.' }), el('a', { href: LIVE, target: '_blank', rel: 'noopener', textContent: 'Open apple-os in a new tab' })) },
};

export function createMiniDesktop() {
  const desk = el('div', { className: 'mini' }), clock = el('time'), name = el('b', { textContent: 'Desktop' }), area = el('div', { className: 'area' }), open = new Map(); let top = 1;
  const tick = () => { if (!desk.isConnected && clock.textContent) return clearInterval(timer); clock.textContent = new Date().toLocaleTimeString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' }); }; const timer = setInterval(tick, 10000); tick();
  const front = (w, app) => { w.style.zIndex = ++top; name.textContent = app; };
  const launch = (app) => {
    if (open.has(app)) { front(open.get(app), app); return; }
    const a = APPS[app], i = open.size, shut = el('button', { type: 'button', className: 'shut' }), bar = el('div', { className: 'title' }, shut, app), w = el('section', { className: 'win' }, bar, a.make()); shut.setAttribute('aria-label', `Close ${app}`); w.setAttribute('aria-label', app);
    Object.assign(w.style, { left: `${300 + i * 130}px`, top: `${90 + i * 46}px`, width: `${a.w}px`, height: `${a.h}px` }); listen(shut, 'click', () => { w.remove(); open.delete(app); name.textContent = 'Desktop'; });
    listen(w, 'pointerdown', () => front(w, app));
    listen(bar, 'pointerdown', (e) => { if (e.target === shut) return; const k = area.getBoundingClientRect().width / area.offsetWidth, x0 = e.clientX / k - w.offsetLeft, y0 = e.clientY / k - w.offsetTop; bar.setPointerCapture(e.pointerId); bar.onpointermove = (m) => { w.style.left = `${Math.max(-w.offsetWidth + 80, Math.min(area.offsetWidth - 60, m.clientX / k - x0))}px`; w.style.top = `${Math.max(0, Math.min(area.offsetHeight - 50, m.clientY / k - y0))}px`; }; bar.onpointerup = bar.onpointercancel = () => { bar.onpointermove = null; }; });
    open.set(app, w); area.append(w); front(w, app); w.querySelector('textarea, input, .calc button, a')?.focus({ preventScroll: true });
  };
  const dock = el('div', { className: 'dock' }, ...Object.keys(APPS).map((app) => { const b = el('button', { type: 'button' }, el('i', { className: app.toLowerCase() }), app); listen(b, 'click', () => launch(app)); return b; }));
  desk.append(el('div', { className: 'menubar' }, name, clock), area, dock); queueMicrotask(() => launch('Notes'));
  return desk;
}
