import * as T from 'three';
// Modules under src/core, src/combat and src/render are real ES modules. The battle
// files below still share one scope, so names imported here are visible to every
// battle file. This file also creates the WebGL renderer and the sky at mount.
import {
  PI,
  TAU,
  sin,
  cos,
  pow,
  abs,
  max,
  min,
  hypot,
  atan2,
  sqrt,
  clamp,
  lerp,
  smooth,
  dirDistance,
} from '../core/math.js';
import { rng, rand, pick, reseed } from '../core/random.js';
import { fighter, createActor, resetTechnique, resetHurt } from '../combat/fighter.js';
import { officerProfile } from '../combat/profiles.js';
import { REACH, withinHeight } from '../combat/reach.js';
import {
  $,
  fit,
  canvas,
  ink,
  scene,
  sun,
  fill,
  flare,
  tex,
  mesh,
  group,
  wrapHorizon,
  matte,
  armor,
  gilt,
  boxG,
  rgb,
  tone,
  Model,
  plane,
  brick,
  V,
  M,
  v,
  up,
  camera,
  hemi,
  ballG,
  rockG,
  cache,
  colors,
  tile,
  rim,
  red,
  wood,
  coal,
  gold,
  ivory,
  deep,
  silver,
  black,
} from '../render/kit.js';
import { game } from '../state/game.js';
import { ac, master, unlock, note, sfx, drums } from '../audio/sound.js';
import {
  TIMING,
  stateOf,
  isHurt,
  canAct,
  canUkemi,
  canGuard,
  tickTechnique,
  tickHurt,
  releaseTechnique,
  cancelTechnique,
  raiseGuard,
  openParry,
  takeParry,
  useCounter,
  clearParry,
  guardHit,
  spendGuard,
  startCharge,
  growCharge,
  beginRoll,
  takeHit,
  beginUkemi,
} from '../combat/rules.js';
ink('--ink', '#130d0b');
ink('--red', '#981509');
const gl = $('view').getContext('webgl2', {
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});
if (!gl) {
  $('overlay').hidden = false;
  if (!$('loot19').hidden) $('skip19').focus();
  $('result').textContent = '需要 WebGL 2';
  $('detail').textContent = '請開啟瀏覽器硬體加速，或改用新版 Chrome 或 Edge';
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
sky.material.onBeforeCompile = wrapHorizon;
