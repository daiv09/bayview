// The room's palette: light oak, matte black, frosted grey, off-white and warm-grey tile.
import * as THREE from 'three';
import { rng } from './kit.js';

function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function oakTexture() {
  const r = rng(4);
  const t = canvas(1024, 1024, (g, w, h) => {
    g.fillStyle = '#dcbd90'; g.fillRect(0, 0, w, h);
    const line = (y, amp, k, phase, width, colour) => {
      g.strokeStyle = colour; g.lineWidth = width; g.beginPath();
      for (let x = 0; x <= w; x += 16) g.lineTo(x, y + amp * Math.sin((x / w) * Math.PI * 2 * k + phase));
      g.stroke();
    };
    for (let i = 0; i < 46; i++) line(r() * h, 5 + r() * 10, 1, r() * 6, 14 + r() * 40, `rgba(${r() < 0.5 ? '196,154,104' : '238,212,172'},${0.07 + r() * 0.1})`);
    for (let i = 0; i < 420; i++) line(r() * h, 2 + r() * 8, 1 + (r() * 2 | 0), r() * 6, 0.6 + r() * 1.6, `rgba(150,106,60,${0.05 + r() * 0.17})`);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,80,42,${0.08 + r() * 0.16})`; g.fillRect(r() * w, r() * h, 8 + r() * 26, 1); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / 1.5, 1 / 0.9);
  return t;
}

/** 4 × 4 square tiles of 0.6 m on one texture. */
function tileTexture() {
  const r = rng(9);
  const t = canvas(1024, 1024, (g, w) => {
    const s = w / 4;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const v = (r() - 0.5) * 9;
      g.fillStyle = `rgb(${212 + v},${206 + v},${196 + v})`; g.fillRect(x * s, y * s, s, s);
      g.save(); g.beginPath(); g.rect(x * s, y * s, s, s); g.clip();
      for (let i = 0; i < 26; i++) {
        const px = (x + r()) * s, py = (y + r()) * s, rad = 24 + r() * 80;
        const gr = g.createRadialGradient(px, py, 0, px, py, rad), c = r() < 0.5 ? '232,228,220' : '188,180,168';
        gr.addColorStop(0, `rgba(${c},.2)`); gr.addColorStop(1, `rgba(${c},0)`);
        g.fillStyle = gr; g.fillRect(px - rad, py - rad, rad * 2, rad * 2);
      }
      for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(120,112,100,${r() * 0.16})`; g.fillRect((x + r()) * s, (y + r()) * s, 1.5, 1.5); }
      g.restore();
    }
    g.strokeStyle = '#aba59a'; g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / 2.4, 1 / 2.4);
  return t;
}

function rugTexture() {
  const r = rng(41);
  const t = canvas(256, 256, (g, w) => {
    g.fillStyle = '#8f9091'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 9000; i++) { const v = 120 + r() * 60; g.fillStyle = `rgba(${v},${v},${v + 2},.35)`; g.fillRect(r() * w, r() * w, 2, 2); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.6, 1.6);
  return t;
}

export function createMaterials() {
  const std = (name, o) => Object.assign(new THREE.MeshStandardMaterial(o), { name });
  const flat = (name, color, roughness = 0.7, extra) => std(name, { color, roughness, ...extra });
  return {
    oak: std('light-oak', { map: oakTexture(), roughness: 0.55 }),
    tile: std('floor-tile', { map: tileTexture(), roughness: 0.42 }),
    wall: flat('matte-wall', 0xf6f4ef, 0.95, { emissive: 0xfff9ee, emissiveIntensity: 0.1 }),
    skirting: flat('skirting', 0xd9d7d1, 0.7),
    ceiling: flat('ceiling', 0xf7f6f3, 1, { emissive: 0xfff9ee, emissiveIntensity: 0.3, side: THREE.FrontSide, shadowSide: THREE.DoubleSide }),
    aluminium: flat('aluminium', 0xd0d3d5, 0.4, { metalness: 0.3 }),
    black: flat('matte-black', 0x222326, 0.6),
    blackSoft: flat('black-plastic', 0x34363a, 0.48),
    keyCaps: flat('key-caps', 0x3b3d41, 0.6),
    fabric: flat('black-mesh-fabric', 0x303237, 0.9),
    steel: flat('dark-steel', 0x3a3c3f, 0.35, { metalness: 0.7 }),
    white: flat('white-laminate', 0xeceae5, 0.6),
    paper: flat('paper', 0xfaf9f5, 0.9),
    frosted: std('frosted-divider', { color: 0xc9cdd0, roughness: 0.75, transparent: true, opacity: 0.84 }),
    glass: std('window-glass', { color: 0xe8f3fa, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false }),
    pot: flat('ceramic-pot', 0xe4e2dc, 0.5),
    soil: flat('soil', 0x3b2d22, 1),
    stem: flat('stem', 0x6b5536, 0.9),
    leaf: std('foliage', { vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }),
    // Accent colours for binders, mugs and folders.
    blue: flat('blue', 0x2f6ea8, 0.65),
    navy: flat('navy', 0x26364d, 0.65),
    teal: flat('teal', 0x3f7f7c, 0.65),
    clay: flat('clay', 0xa9593c, 0.7),
    ochre: flat('ochre', 0xc9973f, 0.7),
    grey: flat('mid-grey', 0x8b8f92, 0.7),
    // iMac, Magic Keyboard and Magic Mouse.
    silver: flat('anodised-silver', 0xd9dbdd, 0.34, { metalness: 0.45 }),
    bezel: flat('bezel-glass', 0x08090a, 0.12),
    keyWhite: flat('white-keys', 0xf7f7f5, 0.45),
    gloss: flat('white-gloss', 0xfbfbfa, 0.16),
    // Upholstery, rugs and fittings for the other rooms.
    leather: flat('black-leather', 0x2a2b2e, 0.5),
    linen: flat('light-grey-linen', 0xb9b7b1, 0.95),
    cushion: flat('slate-cushion', 0x6c7076, 0.95),
    rug: std('grey-rug', { map: rugTexture(), roughness: 1 }),
    chrome: flat('chrome', 0xcfd3d6, 0.18, { metalness: 0.9 }),
    water: std('water', { color: 0x6fb2e6, roughness: 0.1, transparent: true, opacity: 0.55 }),
  };
}

/* ---------- Screen contents ---------- */

const W = 640, H = 360;
const bar = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const text = (g, s, x, y, c, size = 14, weight = 500) => { g.fillStyle = c; g.font = `${weight} ${size}px Figtree, system-ui, sans-serif`; g.fillText(s, x, y); };

const painters = {
  Desktop(g) {
    const bg = g.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#27497f'); bg.addColorStop(0.45, '#5f8fc9'); bg.addColorStop(1, '#f0c9a8');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 5; i++) {
      g.fillStyle = ['rgba(255,214,178,.35)', 'rgba(214,132,122,.45)', 'rgba(126,88,140,.5)', 'rgba(66,62,122,.6)', 'rgba(32,38,82,.75)'][i]; g.beginPath(); g.moveTo(0, 190 + i * 34);
      g.bezierCurveTo(170, 120 + i * 46, 360, 300 + i * 6, W, 150 + i * 46); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    }
    bar(g, 0, 0, W, 18, 'rgba(255,255,255,.3)'); text(g, 'Finder   File   Edit   View   Go', 26, 13, '#fff', 11, 600); text(g, 'Fri 10:24', W - 62, 13, '#fff', 11, 600);
    g.fillStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.roundRect(160, H - 46, 320, 40, 11); g.fill();
    ['#3d9bf5', '#f5f6f8', '#54c463', '#f4c542', '#ef6a5a', '#8e79e0', '#2f3338', '#f08a3c'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.roundRect(169 + i * 38.5, H - 41, 30, 30, 7); g.fill(); });
  },
  Spreadsheet(g) {
    bar(g, 0, 0, W, H, '#fff'); bar(g, 0, 0, W, 34, '#1f7a4d'); text(g, 'Monthly schedule', 14, 23, '#fff', 16, 600);
    bar(g, 0, 34, W, 26, '#eef2ef');
    const r = rng(21);
    for (let y = 0; y < 12; y++) {
      if (y % 2) bar(g, 0, 60 + y * 25, W, 25, '#f6f9f7');
      for (let x = 0; x < 7; x++) bar(g, 14 + x * 90, 69 + y * 25, x ? 26 + r() * 34 : 54, 7, y === 3 && x === 4 ? '#1f7a4d' : '#9aa7a0');
    }
    g.strokeStyle = '#dde4df'; for (let x = 1; x < 7; x++) { g.beginPath(); g.moveTo(x * 90 + 4, 34); g.lineTo(x * 90 + 4, H); g.stroke(); }
    g.strokeStyle = '#1f7a4d'; g.lineWidth = 3; g.strokeRect(364, 135, 90, 25);
  },
  Dashboard(g) {
    bar(g, 0, 0, W, H, '#f3f6fa'); bar(g, 0, 0, 92, H, '#1d2f49');
    for (let i = 0; i < 6; i++) bar(g, 18, 28 + i * 34, i ? 46 : 56, 9, i ? '#6e85a3' : '#fff');
    text(g, 'Team overview', 112, 34, '#1d2f49', 20, 600);
    for (let i = 0; i < 3; i++) { bar(g, 112 + i * 172, 52, 160, 66, '#fff'); bar(g, 126 + i * 172, 68, 60, 7, '#a9b7c8'); bar(g, 126 + i * 172, 88, 90 - i * 18, 16, ['#2f7fc4', '#1d2f49', '#3d9a78'][i]); }
    bar(g, 112, 130, 332, 208, '#fff'); bar(g, 456, 130, 160, 208, '#fff');
    [60, 92, 78, 120, 104, 146, 132, 168].forEach((h, i) => bar(g, 130 + i * 38, 324 - h, 24, h, i === 7 ? '#2f7fc4' : '#b9d6ee'));
    g.lineWidth = 22; [['#2f7fc4', 0, 3.6], ['#3d9a78', 3.6, 5.1], ['#d9e2ec', 5.1, 6.28]].forEach(([c, a, b]) => { g.strokeStyle = c; g.beginPath(); g.arc(536, 228, 46, a, b); g.stroke(); });
  },
  Document(g) {
    bar(g, 0, 0, W, H, '#dfe5ea'); bar(g, 0, 0, W, 30, '#2b579a'); text(g, 'Meeting notes', 14, 21, '#fff', 15, 600);
    bar(g, 150, 46, 340, H, '#fff'); bar(g, 182, 74, 170, 14, '#26364d');
    const r = rng(33); for (let i = 0; i < 15; i++) bar(g, 182, 106 + i * 17 + (i > 6 ? 14 : 0), i % 7 === 6 ? 130 : 240 + r() * 34, 6, '#9aa3ad');
  },
};
export const SCREEN_MODES = Object.keys(painters);
const screenCache = {};
export const screenTexture = (mode) => (screenCache[mode] ??= canvas(W, H, painters[mode]));

/** Printer control-panel readout. Returns a texture whose text can change. */
export function createStatusPanel() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const g = c.getContext('2d'), texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 8;
  const show = (label, progress = 0) => {
    bar(g, 0, 0, 256, 96, '#0f2a3d'); text(g, label, 16, 46, '#d8f1ff', 30, 600);
    bar(g, 16, 66, 224, 10, '#28506b'); bar(g, 16, 66, 224 * progress, 10, '#6fe0a4');
    texture.needsUpdate = true;
  };
  show('Ready');
  return { texture, show };
}
