// The 3D side of a notepad: shows your drawing on the desk and pins torn sheets nearby.
import * as THREE from 'three';

const sheetTexture = (canvas) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export function showOnPad(pad, canvas) {
  const mat = pad.page.material; mat.map?.dispose(); mat.map = canvas ? sheetTexture(canvas) : null; mat.needsUpdate = true; pad.drawing = canvas;
}
/** Pins a copy of the torn sheet on the partition or wall beside the pad. */
export function pinSheet(pad, canvas, building) {
  const { on, at, turn, wall } = pad.pin, i = pad.pinned++ % 4, col = i % 2, row = i >> 1;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.148, 0.192), new THREE.MeshStandardMaterial({ name: 'pinned-sheet', map: sheetTexture(canvas), roughness: 0.9, side: THREE.DoubleSide })), tack = new THREE.Mesh(new THREE.SphereGeometry(0.006, 12, 8), new THREE.MeshStandardMaterial({ name: 'tack', color: [0x2f6ea8, 0xa9593c, 0x3f7f7c, 0xc9973f][i], roughness: 0.4 }));
  const holder = new THREE.Group(), c = Math.cos(turn), s = Math.sin(turn), dx = col * 0.17, dy = wall ? -row * 0.22 : row * 0.03; holder.name = `pinned-sheet-${pad.pinned}`; holder.position.set(at[0] + dx * c, at[1] + dy, at[2] - dx * s + 0.002 * i * (wall ? 0 : 1)); holder.rotation.set(0, turn, [0.04, -0.03, 0.02, -0.05][i], 'YXZ');
  tack.position.set(0, 0.084, 0.003); holder.add(mesh, tack); mesh.userData.decor = tack.userData.decor = true;
  const old = on.children.find((o) => o.userData.pinSlot === `${pad.page.uuid}:${i}`); old?.removeFromParent(); holder.userData.pinSlot = `${pad.page.uuid}:${i}`; on.add(holder); if (wall) building.shell.mount(wall, holder);
}
