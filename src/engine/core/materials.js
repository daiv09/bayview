// The room's palette: light oak, matte black, frosted grey, off-white and warm-grey tile.
import * as THREE from 'three';
import { rng } from './kit.js';

/** Textures made here are kept for the whole visit, so leaving a level must not free them. */
export const sharedTextures = new WeakSet();
function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; sharedTextures.add(t);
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

/* ---------- Finishes for the tower's other tenants. Each texture is near-white and tinted by its material. ---------- */

const wrap = (t, u, v) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / u, 1 / v); return t; };
const grey = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;

/** Long floorboards, 3 m × 1.6 m per repeat. */
function plankTexture() {
  const r = rng(61);
  return wrap(canvas(1024, 512, (g, w, h) => {
    const rows = 8, rh = h / rows;
    for (let y = 0; y < rows; y++) {
      const shift = r() * w;
      for (let k = -1; k < 2; k++) { const x = shift + (k * w) / 2, v = 222 + r() * 30; for (const o of [-w, 0, w]) { g.fillStyle = grey(v); g.fillRect(x + o, y * rh, w / 2, rh); g.fillStyle = grey(120, 0.55); g.fillRect(x + o, y * rh, 2, rh); } }
      for (let i = 0; i < 60; i++) { g.fillStyle = grey(140, 0.05 + r() * 0.1); g.fillRect(r() * w, y * rh + r() * rh, 60 + r() * 260, 1); }
      g.fillStyle = grey(110, 0.6); g.fillRect(0, y * rh, w, 2);
    }
  }), 3, 1.6);
}
/** Chevron parquet, 1.2 m per repeat. */
function chevronTexture() {
  const r = rng(62);
  return wrap(canvas(512, 512, (g, w) => {
    const n = 8, s = w / n, half = w / 2, tones = Array.from({ length: n }, () => 208 + r() * 44);
    for (const side of [0, 1]) for (let i = -5; i < n + 1; i++) {
      const y = i * s, v = tones[(i + 8 + side * 3) % n], x0 = side * half, up = side ? [0, half * 0.6] : [half * 0.6, 0];
      g.fillStyle = grey(v); g.strokeStyle = grey(120, 0.6); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, y + up[0]); g.lineTo(x0 + half, y + up[1]); g.lineTo(x0 + half, y + up[1] + s); g.lineTo(x0, y + up[0] + s); g.closePath(); g.fill(); g.stroke();
    }
  }), 1.2, 1.2);
}
function concreteTexture() {
  const r = rng(63);
  return wrap(canvas(1024, 1024, (g, w) => {
    g.fillStyle = grey(226); g.fillRect(0, 0, w, w);
    for (let i = 0; i < 150; i++) { const x = r() * w, y = r() * w, rad = 50 + r() * 190, c = r() < 0.5 ? 255 : 168, a = 0.1 + r() * 0.08; for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad); gr.addColorStop(0, grey(c, a)); gr.addColorStop(1, grey(c, 0)); g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2); } }
    for (let i = 0; i < 2600; i++) { g.fillStyle = grey(110 + r() * 90, 0.25); g.fillRect(r() * w, r() * w, 1.5, 1.5); }
  }), 4, 4);
}
function terrazzoTexture() {
  const r = rng(64);
  return wrap(canvas(1024, 1024, (g, w) => {
    g.fillStyle = '#efece6'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * w, s = 4 + r() * 13, a = r() * 6; g.fillStyle = ['#b9b2a6', '#8f8a82', '#d2b89c', '#a9b0ac', '#c98f72', '#6d6a66'][(r() * 6) | 0]; g.globalAlpha = 0.75; g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(x + Math.cos(a + k * 1.25) * s * (0.6 + r() * 0.5), y + Math.sin(a + k * 1.25) * s * (0.5 + r() * 0.4)); g.fill(); }
    g.globalAlpha = 1;
  }), 2.4, 2.4);
}
function marbleTexture() {
  const r = rng(65);
  return wrap(canvas(1024, 1024, (g, w) => {
    g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 34; i++) { let x = r() * w, y = r() * w; const a = 0.7 + r() * 0.5; g.strokeStyle = `rgba(118,112,106,${0.08 + r() * 0.2})`; g.lineWidth = 0.8 + r() * 4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += Math.cos(a + (r() - 0.5) * 1.6) * 70; y += Math.sin(a + (r() - 0.5) * 1.6) * 70; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(120,114,108,.55)'; g.lineWidth = 2; g.strokeRect(0, 0, w / 2, w / 2); g.strokeRect(w / 2, w / 2, w / 2, w / 2);
  }), 2.4, 2.4);
}
/** Carpet tiles in two close tones, 1 m per repeat. */
function carpetTexture() {
  const r = rng(66);
  return wrap(canvas(512, 512, (g, w) => {
    for (let i = 0; i < 4; i++) { g.fillStyle = grey([222, 206, 206, 222][i]); g.fillRect((i % 2) * w / 2, (i >> 1) * w / 2, w / 2, w / 2); }
    for (let i = 0; i < 16000; i++) { g.fillStyle = grey(150 + r() * 105, 0.3); g.fillRect(r() * w, r() * w, 2, 2); }
  }), 1, 1);
}
function brickTexture() {
  const r = rng(67);
  return wrap(canvas(1024, 512, (g, w, h) => {
    g.fillStyle = grey(190); g.fillRect(0, 0, w, h); const bw = w / 5, bh = h / 8;
    for (let y = 0; y < 8; y++) for (let x = -1; x < 6; x++) { const v = 214 + r() * 38; g.fillStyle = grey(v); g.fillRect((x + (y % 2) / 2) * bw + 3, y * bh + 3, bw - 6, bh - 6); for (let k = 0; k < 9; k++) { g.fillStyle = grey(130, 0.13); g.fillRect((x + (y % 2) / 2) * bw + 4 + r() * (bw - 30), y * bh + 5 + r() * (bh - 14), 4 + r() * 20, 2 + r() * 3); } }
  }), 1.2, 0.62);
}
function mosaicTexture() {
  const r = rng(68);
  return wrap(canvas(512, 512, (g, w) => { g.fillStyle = grey(176); g.fillRect(0, 0, w, w); const n = 8, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = grey(226 + r() * 28); g.fillRect(x * s + 2, y * s + 2, s - 4, s - 4); } }), 1.2, 1.2);
}

/** Base colours by name, shared by the materials and by the miniature floors in the tower view. */
export const SWATCH = {
  oak: 0xdcbd90, walnut: 0x8f5f3d, birch: 0xeed9b6, ebony: 0x453d38, whiteTop: 0xf0eee9, greyTop: 0xb9bcbd, blackTop: 0x2b2c2f, greenTop: 0x5f7360,
  sage: 0x9dab82, olive: 0x8b9436, bottle: 0x2f5d46, mint: 0xa9cdb8, teal: 0x3f7f7c, sky: 0x8db8c9, cobalt: 0x2f56a6, navy: 0x26364d, plum: 0x5b3a6e, lilac: 0xb3a1cc, burgundy: 0x74223a, red: 0xb5403a, terracotta: 0xb9603f, orange: 0xdb7d31,
  mustard: 0xd9a62b, blush: 0xdcaa9d, cream: 0xeae2d2, sand: 0xcfbb9a, stone: 0xaaa69d, linen: 0xb9b7b1, charcoal: 0x3b3d41, fabric: 0x303237, leather: 0x2a2b2e, tan: 0xa56f43, white: 0xeceae5, black: 0x222326,
  tile: 0xd4cec4, plankOak: 0xd9b98c, plankPale: 0xe9d8bd, plankWalnut: 0x94684a, plankGrey: 0xb3aca2, plankDark: 0x5b4a40, chevronOak: 0xd2ad7c, chevronWalnut: 0x8d6144, concrete: 0xbfc0be, concreteDark: 0x7d7f80, concreteWarm: 0xc9c1b4, terrazzo: 0xe6e2da, marble: 0xefece7,
  carpetGrey: 0x8f9294, carpetCharcoal: 0x55585c, carpetNavy: 0x3c4f6b, carpetGreen: 0x6a7f68, carpetSand: 0xc4b59d, carpetRust: 0xa8664a, carpetPlum: 0x6e5772, carpetTeal: 0x4f7c7d, carpetBlush: 0xcfa79b, mosaic: 0xdfe5e4,
  wall: 0xf6f4ef, wallSage: 0xa9b596, wallGreen: 0x6a7a58, wallNavy: 0x3a4a63, wallClay: 0xc78a6c, wallCharcoal: 0x55585c, wallSand: 0xe2d5bf, wallBlush: 0xe6c8bd, wallMustard: 0xdcb45c, wallPlum: 0x75597c, wallSky: 0xb9d0d9, brickWhite: 0xefebe4, brickRed: 0xb97058, concreteWall: 0xc6c6c3, woodWall: 0xd9b98c,
};
const TEXTURED = { walnut: ['oak', 0xab7d5e, 0.5], birch: ['oak', [1.13, 1.2, 1.33], 0.6], ebony: ['oak', 0x554f4c, 0.5], plankOak: ['plank', 0, 0.5], plankPale: ['plank', 0, 0.55], plankWalnut: ['plank', 0, 0.48], plankGrey: ['plank', 0, 0.6], plankDark: ['plank', 0, 0.5], chevronOak: ['chevron', 0, 0.45], chevronWalnut: ['chevron', 0, 0.42],
  concrete: ['concrete', 0, 0.55], concreteDark: ['concrete', 0, 0.6], concreteWarm: ['concrete', 0, 0.55], terrazzo: ['terrazzo', 0xffffff, 0.35], marble: ['marble', 0xffffff, 0.22], carpetGrey: ['carpet'], carpetCharcoal: ['carpet'], carpetNavy: ['carpet'], carpetGreen: ['carpet'], carpetSand: ['carpet'], carpetRust: ['carpet'], carpetPlum: ['carpet'], carpetTeal: ['carpet'], carpetBlush: ['carpet'],
  mosaic: ['mosaic', 0, 0.35], brickWhite: ['brick', 0, 0.95], brickRed: ['brick', 0, 0.95], concreteWall: ['concrete', 0, 0.95], woodWall: ['oak', 0xffffff, 0.6] };
const TEXTURES = { oak: oakTexture, plank: plankTexture, chevron: chevronTexture, concrete: concreteTexture, terrazzo: terrazzoTexture, marble: marbleTexture, carpet: carpetTexture, brick: brickTexture, mosaic: mosaicTexture };

/** Adds every named finish to the palette; each is only made when something first uses it. */
function addFinishes(palette) {
  const maps = { oak: palette.oak.map }, lazy = (name, make) => { let made; Object.defineProperty(palette, name, { configurable: true, enumerable: false, get: () => (made ??= make()) }); };
  for (const [name, hex] of Object.entries(SWATCH)) {
    if (name in palette) continue;
    lazy(name, () => {
      const [map, tint, roughness = 1] = TEXTURED[name] ?? [], m = new THREE.MeshStandardMaterial({ roughness: map ? roughness : /^wall/.test(name) ? 0.95 : /Top$/.test(name) ? 0.55 : 0.92 }); m.name = name;
      if (map) m.map = maps[map] ??= TEXTURES[map]();
      if (Array.isArray(tint)) m.color.setRGB(...tint); else m.color.set(tint || hex);
      if (/^(wall|brick|concreteWall|woodWall)/.test(name)) { m.emissive.copy(m.color); m.emissiveIntensity = map === 'oak' ? 0.04 : 0.1; if (map) m.emissiveMap = m.map; }
      return m;
    });
  }
  return palette;
}

/**
 * A tenant's palette: the same slots every furniture builder reads (oak, fabric, linen…), pointing at other finishes.
 * So one chair or cabinet builder serves every office. Kept per theme, because furniture templates are cached by palette.
 */
const themed = new WeakMap();
const SLOTS = { wood: 'oak', seat: 'fabric', sofa: 'linen', cushion: 'cushion', screen: 'frosted', frame: 'blackSoft', metal: 'black', mac: 'silver', pot: 'pot', leather: 'leather', counter: 'counter', accent: 'accent', rug: 'rug' };
export function themeMaterials(base, theme) {
  if (!theme) return base;
  if (!themed.has(theme)) themed.set(theme, Object.assign(Object.create(base), Object.fromEntries(Object.entries(theme).filter(([k]) => SLOTS[k]).map(([k, v]) => [SLOTS[k], k === 'rug' ? rugOf(base, v) : base[v]]))));
  return themed.get(theme);
}
const rugs = {};
const rugOf = (base, name) => (rugs[name] ??= Object.assign(new THREE.MeshStandardMaterial({ map: base.carpetGrey.map, color: SWATCH[name] ?? 0x8f9294, roughness: 1 }), { name: `rug-${name}` }));

export function createMaterials() {
  const std = (name, o) => Object.assign(new THREE.MeshStandardMaterial(o), { name });
  const flat = (name, color, roughness = 0.7, extra) => std(name, { color, roughness, ...extra });
  return addFinishes({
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
    treeLight: flat('tree-light', 0x7f9a63, 1),
    treeDark: flat('tree-dark', 0x66834f, 1),
    water: std('water', { color: 0x6fb2e6, roughness: 0.1, transparent: true, opacity: 0.55 }),
    // Kitchens, fittings and brand accents; tenants override these through their theme.
    counter: flat('counter-top', 0xefede8, 0.35),
    accent: flat('accent', 0x2f6ea8, 0.8),
    lampShade: flat('lamp-shade', 0xfff3dc, 0.8, { emissive: 0xffe2b0, emissiveIntensity: 0.55 }),
    glow: new THREE.MeshBasicMaterial({ name: 'glow', color: 0xfff4de, toneMapped: false }),
    exitGreen: flat('exit-green', 0x12824c, 0.6, { emissive: 0x0f7a45, emissiveIntensity: 0.55 }),
    fireRed: flat('fire-red', 0xc22a20, 0.5),
    asphalt: flat('asphalt', 0x55585b, 0.95),
    rubber: flat('rubber', 0x1c1d1f, 0.95),
    mirror: flat('mirror', 0xdfe7ea, 0.06, { metalness: 0.85 }),
    tint: std('tinted-glass', { color: 0x9fb9c6, roughness: 0.08, transparent: true, opacity: 0.28, depthWrite: false }),
  });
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
  Code(g) {
    bar(g, 0, 0, W, H, '#1d2026'); bar(g, 0, 0, 120, H, '#16181d'); bar(g, 120, 0, W, 24, '#272b33'); const r = rng(51), cs = ['#7fb4ff', '#e3a869', '#8fd19e', '#c9cdd6', '#d48fd0'];
    for (let i = 0; i < 12; i++) bar(g, 16 + (i % 4) * 8, 40 + i * 22, 50 + r() * 34, 6, '#5d6470');
    for (let i = 0; i < 17; i++) { let x = 150 + [0, 1, 2, 2, 3, 2, 1][i % 7] * 20; bar(g, 130, 40 + i * 18, 8, 6, '#3d434d'); for (let k = 0; k < 2 + ((r() * 4) | 0); k++) { const w = 24 + r() * 76; bar(g, x, 40 + i * 18, w, 7, cs[(r() * 5) | 0]); x += w + 9; } }
  },
  Drawing(g) {
    bar(g, 0, 0, W, H, '#f6f7f5'); bar(g, 0, 0, W, 26, '#33403a'); text(g, 'Level plan 1:100', 14, 18, '#fff', 13, 600); g.strokeStyle = '#33403a'; g.lineWidth = 4; g.strokeRect(70, 60, 440, 260); g.lineWidth = 2;
    for (const [x, y, x1, y1] of [[240, 60, 240, 190], [70, 190, 340, 190], [340, 190, 340, 320], [400, 60, 400, 150], [400, 150, 510, 150]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); }
    g.strokeStyle = '#c9603f'; for (let i = 0; i < 4; i++) g.strokeRect(100 + i * 32, 90, 24, 50); g.beginPath(); g.arc(240, 190, 40, 0, 1.57); g.stroke(); for (let i = 0; i < 9; i++) bar(g, 540, 60 + i * 26, 70, 12, i % 3 ? '#d3d9d5' : '#7ba08a');
  },
  Timeline(g) {
    bar(g, 0, 0, W, H, '#24252a'); const sky = g.createLinearGradient(0, 20, 0, 190); sky.addColorStop(0, '#e58c5f'); sky.addColorStop(1, '#5b3a6e'); g.fillStyle = sky; g.fillRect(170, 20, 300, 168); g.fillStyle = '#ffd89a'; g.beginPath(); g.arc(320, 120, 26, 0, 7); g.fill(); g.fillStyle = '#2b2035'; g.beginPath(); g.moveTo(170, 188); g.lineTo(250, 110); g.lineTo(330, 170); g.lineTo(400, 120); g.lineTo(470, 188); g.fill();
    const r = rng(52); for (let y = 0; y < 5; y++) { let x = 60; while (x < W - 20) { const w = 40 + r() * 110; bar(g, x, 216 + y * 27, w - 4, 21, ['#4f8fd6', '#59a886', '#d9a62b', '#b3639a', '#59a886'][y]); x += w + (r() < 0.3 ? 24 : 0); } } bar(g, 318, 204, 2, 150, '#fff');
  },
  Markets(g) {
    bar(g, 0, 0, W, H, '#0f151c'); const r = rng(53); let p = 200; for (let i = 0; i < 44; i++) { const o = p, c = (p += (r() - 0.47) * 30), up = c < o; p = THREE.MathUtils.clamp(p, 70, 280); const k = up ? '#3fbf7f' : '#e0574f'; bar(g, 24 + i * 9.4, Math.min(o, c) - 8, 1, Math.abs(o - c) + 16, k); bar(g, 21 + i * 9.4, Math.min(o, c), 7, Math.max(2, Math.abs(o - c)), k); }
    for (let i = 0; i < 13; i++) { bar(g, 462, 30 + i * 24, 54, 8, '#6f7f90'); bar(g, 536, 30 + i * 24, 30, 8, i % 3 ? '#3fbf7f' : '#e0574f'); bar(g, 582, 30 + i * 24, 40, 8, '#c8d2dc'); } for (let i = 0; i < 44; i++) bar(g, 21 + i * 9.4, 344 - r() * 34, 7, 40, '#25405a');
  },
  Canvas(g) {
    bar(g, 0, 0, W, H, '#ececea'); bar(g, 0, 0, 96, H, '#fff'); bar(g, W - 110, 0, 110, H, '#fff'); [['#f0b8a6', 130, 50, 110, 190], ['#26364d', 256, 50, 110, 190], ['#d9a62b', 382, 50, 110, 190]].forEach(([c, x, y, w, h], i) => { bar(g, x, y, w, h, c); bar(g, x + 12, y + 16, 60, 10, i === 1 ? '#fff' : '#26364d'); g.fillStyle = i === 1 ? '#f0b8a6' : '#fff'; g.beginPath(); g.arc(x + w / 2, y + 110, 30, 0, 7); g.fill(); });
    for (let i = 0; i < 9; i++) { bar(g, 14, 24 + i * 24, 60, 7, '#b9bdc0'); bar(g, W - 96, 24 + i * 30, 76, 12, ['#dfe3e6', '#f0b8a6', '#dfe3e6'][i % 3]); } bar(g, 130, 266, 362, 60, '#fff');
  },
  Map(g) {
    bar(g, 0, 0, W, H, '#dfe9dd'); g.fillStyle = '#a9cfe2'; g.beginPath(); g.moveTo(0, 230); g.bezierCurveTo(180, 170, 300, 320, W, 220); g.lineTo(W, H); g.lineTo(0, H); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 9; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 130 - 60, 0); g.lineTo(i * 130 + 40, 240); g.stroke(); g.beginPath(); g.moveTo(0, 30 + i * 42); g.lineTo(W, 10 + i * 46); g.stroke(); }
    g.strokeStyle = '#d4553f'; g.lineWidth = 5; g.beginPath(); g.moveTo(90, 60); g.lineTo(230, 110); g.lineTo(330, 90); g.lineTo(520, 180); g.stroke(); for (const [x, y] of [[90, 60], [330, 90], [520, 180]]) { g.fillStyle = '#d4553f'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } bar(g, 18, 18, 170, 30, '#fff');
  },
  Lab(g) {
    bar(g, 0, 0, W, H, '#f4f8f9'); bar(g, 0, 0, W, 28, '#2b6c74'); text(g, 'Assay 12, plate B', 14, 19, '#fff', 13, 600); const r = rng(54); for (let y = 0; y < 8; y++) for (let x = 0; x < 12; x++) { g.fillStyle = `hsl(${170 + r() * 60} 55% ${40 + r() * 45}%)`; g.beginPath(); g.arc(48 + x * 27, 64 + y * 27, 10, 0, 7); g.fill(); }
    ['#2b6c74', '#d9772b'].forEach((c, k) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 26; i++) g.lineTo(392 + i * 9, 200 - (k ? 60 : 90) / (1 + Math.exp(-(i - 13 - k * 3) * 0.5)) + r() * 4); g.stroke(); }); for (let i = 0; i < 5; i++) bar(g, 392, 240 + i * 20, 120 + r() * 100, 8, '#b9ced1');
  },
};
export const SCREEN_MODES = Object.keys(painters);
/** Index of a named display, for furniture that asks for one. */
export const screenMode = (name) => Math.max(0, SCREEN_MODES.indexOf(name));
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
