// Screen-space outline for hovered and selected objects.
// Each set is drawn flat into a mask, then the mask's edge is composited over the frame.
import * as THREE from 'three';

const HOVER = 1, SELECT = 2;

export class Outliner {
  constructor(renderer) {
    this.renderer = renderer;
    this.target = new THREE.WebGLRenderTarget(1, 1, { samples: 4, depthBuffer: false });
    const mask = (color) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true });
    this.masks = { [HOVER]: mask(0xff0000), [SELECT]: mask(0x00ff00) };
    this.current = { [HOVER]: null, [SELECT]: null };
    this.uniforms = {
      tMask: { value: this.target.texture }, texel: { value: new THREE.Vector2() }, width: { value: 2 },
      hover: { value: new THREE.Color() }, select: { value: new THREE.Color() },
    };
    this.scene = new THREE.Scene();
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: this.uniforms, transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `
        varying vec2 vUv; uniform sampler2D tMask; uniform vec2 texel; uniform float width; uniform vec3 hover, select;
        void main(){
          vec2 mid = texture2D(tMask, vUv).rg, ring = vec2(0.);
          for (int i = 0; i < 16; i++) {
            float a = float(i) * 0.3927;
            ring = max(ring, texture2D(tMask, vUv + vec2(cos(a), sin(a)) * texel * width).rg);
          }
          vec2 edge = clamp(ring - mid, 0., 1.);
          float aS = max(edge.g, mid.g * .02), aH = max(edge.r, mid.r * .05);
          gl_FragColor = aS >= aH ? vec4(select, aS) : vec4(hover, aH);
          #include <colorspace_fragment>
        }`,
    })));
    this.camera = new THREE.Camera();
  }

  setColor(hex) { this.uniforms.hover.value.set(hex); this.uniforms.select.value.set(hex); }
  setSize(w, h, ratio) {
    this.target.setSize(w * ratio, h * ratio);
    this.uniforms.texel.value.set(1 / (w * ratio), 1 / (h * ratio));
    this.uniforms.width.value = 2.4 * ratio;
  }

  #set(layer, group) {
    if (this.current[layer] === group) return false;
    const apply = (g, on) => g?.traverse((o) => { if (o.isMesh && !o.userData.decor) on ? o.layers.enable(layer) : o.layers.disable(layer); });
    apply(this.current[layer], false); apply(group, true);
    this.current[layer] = group;
    return true;
  }
  setHover(group) { return this.#set(HOVER, group); }
  setSelected(group) { return this.#set(SELECT, group); }

  render(scene, camera) {
    if (!this.current[HOVER] && !this.current[SELECT]) return;
    const r = this.renderer, clear = r.getClearColor(new THREE.Color()), alpha = r.getClearAlpha(), layers = camera.layers.mask;
    r.autoClear = false;
    r.setRenderTarget(this.target); r.setClearColor(0, 0); r.clear();
    for (const layer of [HOVER, SELECT]) {
      if (!this.current[layer]) continue;
      camera.layers.set(layer); scene.overrideMaterial = this.masks[layer];
      r.render(scene, camera);
    }
    scene.overrideMaterial = null; camera.layers.mask = layers;
    r.setRenderTarget(null); r.setClearColor(clear, alpha);
    r.render(this.scene, this.camera);
    r.autoClear = true;
  }
}
