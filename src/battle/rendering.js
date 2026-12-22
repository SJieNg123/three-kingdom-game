// Creates the WebGL 2 renderer and the sky when the battle mounts.
import { CUTE, cartoonSky, outliner } from '../render/style.js';

import { overlay, overlayChanged } from '../state/overlay.js';

import * as T from 'three';
import { $, ink, mesh, scene, wrapHorizon } from '../render/kit.js';
import { PI, abs, cos, pow, sin } from '../core/math.js';

ink('--ink', '#130d0b');
ink('--red', '#981509');
const gl = $('view').getContext('webgl2', {
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});
if (!gl) {
  Object.assign(overlay, {
    open: true,
    title: '需要 WebGL 2',
    detail: '請開啟瀏覽器硬體加速，或改用新版 Chrome 或 Edge',
  });
  overlayChanged();
  throw Error('WebGL 2');
}
const renderer = new T.WebGLRenderer({
  canvas: $('view'),
  context: gl,
  antialias: true,
  alpha: false,
});
renderer.setSize(1920, 1080, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
let st = new T.Texture($('skyimg'));
st.colorSpace = T.SRGBColorSpace;
$('skyimg').onload = () => (st.needsUpdate = true);
if ($('skyimg').complete) st.needsUpdate = true;
const sky = mesh(
  new T.PlaneGeometry(1, 112, 256, 1),
  new T.MeshBasicMaterial({ map: st, fog: false, depthWrite: false }),
  scene,
  false,
);
sky.renderOrder = -5;
for (let i = 0; i < 514; i++) {
  let q = (i % 257) / 256 - 0.5,
    t = q * 3.02 + 5 * q * q * q + Math.sign(q) * (PI - 2.135) * pow(2 * abs(q), 5);
  sky.geometry.attributes.position.setX(i, 100 * sin(t));
  sky.geometry.attributes.position.setZ(i, -100 * cos(t));
}
sky.material.onBeforeCompile = CUTE
  ? (shader) => {
      wrapHorizon(shader);
      cartoonSky(shader);
    }
  : wrapHorizon;
// The cartoon style draws outlines in a second pass; otherwise this is a plain render.
const present = CUTE ? outliner(renderer) : (scene, camera) => renderer.render(scene, camera);

export { gl, present, renderer, sky, st };
