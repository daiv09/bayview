// Daylight through the windows, a soft ceiling wash, and image-based fill for the whole building.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BOUNDS, HEIGHT } from './floorPlan.js';

export function setupEnvironment(renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  pmrem.dispose();
}

export function buildLighting() {
  const group = new THREE.Group(); group.name = 'lighting';
  const cx = (BOUNDS.x0 + BOUNDS.x1) / 2, cz = (BOUNDS.z0 + BOUNDS.z1) / 2, w = BOUNDS.x1 - BOUNDS.x0 + 1, d = BOUNDS.z1 - BOUNDS.z0 + 1;
  group.add(new THREE.HemisphereLight(0xf3f8ff, 0xe9dfd0, 1.2));

  // Sun from the north-north-west. The ceiling and walls cast, so it only enters by the windows.
  const sun = new THREE.DirectionalLight(0xfff1da, 3.4); sun.name = 'daylight';
  sun.position.set(cx - 7.2, 14.4, cz - 21); sun.target.position.set(cx, 0, cz); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 1.8; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -13.5, right: 13.5, top: 11.5, bottom: -11.5, near: 4, far: 46 });

  // Straight-down wash from just under the ceiling. Its blurred shadows ground the furniture.
  const wash = new THREE.DirectionalLight(0xffffff, 1.15); wash.name = 'ceiling-wash';
  wash.position.set(cx, HEIGHT - 0.02, cz); wash.target.position.set(cx, 0, cz + 0.001); wash.castShadow = true;
  wash.shadow.mapSize.set(1536, 1536); wash.shadow.radius = 5; wash.shadow.bias = -0.001; wash.shadow.normalBias = 0.03;
  Object.assign(wash.shadow.camera, { left: -w / 2, right: w / 2, top: d / 2, bottom: -d / 2, near: 0.02, far: HEIGHT + 0.2 });

  group.add(sun, sun.target, wash, wash.target);
  return group;
}
